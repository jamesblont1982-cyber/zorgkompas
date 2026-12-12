import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import mysql, { type PoolConnection, type RowDataPacket } from "mysql2/promise";
import { MySqlQuotaStore, quotaScopes } from "../server/assistant/quota";

async function main() {
  if (process.argv[2] !== "--rollback-only" || process.argv.length !== 3) {
    throw new Error("Pass --rollback-only; this check never commits test counters.");
  }
  if (!process.env.DATABASE_URL) throw new Error("Database unavailable");
  const connection = await mysql.createConnection({ uri: process.env.DATABASE_URL, timezone: "Z", connectTimeout: 5000 });
  const secret = randomBytes(32).toString("hex");
  const identities = ["a", "b", "c"].map(id => ({ secret, sessionId: `sql-check-${id}`, networkHash: `sql-check-network-${id}` }));
  const keys = new Set<string>();
  const wrapped = new Proxy(connection, {
    get(target, key) {
      if (["beginTransaction", "commit", "rollback"].includes(String(key))) return async () => {};
      if (key === "release") return () => {};
      const value = Reflect.get(target, key);
      return typeof value === "function" ? value.bind(target) : value;
    },
  }) as unknown as PoolConnection;
  const pool = { getConnection: async () => wrapped };
  try {
    await connection.beginTransaction();
    const [clock] = await connection.query<RowDataPacket[]>("SELECT UTC_TIMESTAMP(3) AS utcNow");
    const now = clock[0].utcNow as Date;
    identities.forEach(identity => quotaScopes(identity, now).forEach(scope => keys.add(scope.key)));
    const firstWorker = new MySqlQuotaStore(pool);
    for (let i = 0; i < 10; i++) {
      const reply = await firstWorker.consume(identities[0]);
      assert.equal(reply.allowed, true);
      assert.equal(reply.remaining, 9 - i);
    }
    assert.equal((await new MySqlQuotaStore(pool).consume(identities[0])).allowed, false);
    const global = quotaScopes(identities[0], now).find(scope => scope.scope === "global")!;
    await connection.execute("UPDATE zorgkompas_ai_quota SET count = 99 WHERE quotaKey = ?", [global.key]);
    assert.equal((await new MySqlQuotaStore(pool).consume(identities[1])).allowed, true);
    assert.equal((await new MySqlQuotaStore(pool).consume(identities[2])).allowed, false);
    const [rows] = await connection.execute<RowDataPacket[]>("SELECT count FROM zorgkompas_ai_quota WHERE quotaKey = ?", [global.key]);
    assert.equal(Number(rows[0].count), 100);
  } finally {
    await connection.rollback();
    try {
      const [rows] = await connection.query<RowDataPacket[]>("SELECT COUNT(*) AS remaining FROM zorgkompas_ai_quota WHERE quotaKey IN (?)", [[...keys]]);
      assert.equal(Number(rows[0].remaining), 0, "All test counters must be rolled back");
    } finally {
      await connection.end();
    }
  }
  console.log("Real MySQL SQL passed: conversation 10, new-worker enforcement, project 100, all test counters rolled back.");
}
main().catch(() => {
  console.error("Rollback-only quota SQL check failed; no test counters were committed.");
  process.exitCode = 1;
});
