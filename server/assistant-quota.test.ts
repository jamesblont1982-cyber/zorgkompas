import { readFile } from "node:fs/promises";
import mysql, { type Pool, type PoolConnection } from "mysql2/promise";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { cleanupExpiredQuotaRows, MySqlQuotaStore, quotaScopes, reserveOnConnection, type QuotaIdentity } from "./assistant/quota";

const secret = "test-only-quota-signing-secret";
const identity = (sessionId = "session", networkHash = "hashed-network"): QuotaIdentity => ({ secret, sessionId, networkHash });
type Metadata = { count: number; expiresAt: Date };

/** Deterministic SQL adapter: isolates driver only. Production reservation SQL and
 * transaction lifecycle run unchanged; a shared mutex simulates database locks.
 * Real SQL tests below remain opt-in and can NEVER point at the managed DSN.
 */
class FakeSqlPool {
  rows = new Map<string, Metadata>();
  now = new Date("2026-12-11T10:00:00.000Z");
  calls: Array<{ sql: string; params?: unknown[] }> = [];
  private tail = Promise.resolve();
  failSelect = false;
  releases = 0;
  commits = 0;
  rollbacks = 0;
  getConnection = vi.fn(async () => {
    let unlock: (() => void) | undefined;
    let snapshot: Map<string, Metadata> | undefined;
    const finish = () => { unlock?.(); unlock = undefined; snapshot = undefined; };
    const query = async (sql: string, params?: unknown[]) => {
      this.calls.push({ sql, params });
      if (sql === "SELECT UTC_TIMESTAMP(3) AS utcNow") return [[{ utcNow: new Date(this.now) }], []];
      if (sql.startsWith("DELETE FROM zorgkompas_ai_quota")) {
        const cutoff = this.now.getTime() - 13 * 86400000;
        let deleted = 0;
        for (const [key, row] of this.rows) if (row.expiresAt.getTime() < cutoff && deleted++ < 1000) this.rows.delete(key);
        return [{ affectedRows: deleted }, []];
      }
      if (sql.startsWith("INSERT INTO zorgkompas_ai_quota")) {
        const key = params![0] as string;
        if (!this.rows.has(key)) this.rows.set(key, { count: 0, expiresAt: new Date(params![1] as Date) });
        return [{ affectedRows: 1 }, []];
      }
      if (sql.startsWith("SELECT count FROM zorgkompas_ai_quota")) {
        if (this.failSelect) throw new Error("isolated missing table");
        return [[{ count: this.rows.get(params![0] as string)?.count }], []];
      }
      if (sql.startsWith("UPDATE zorgkompas_ai_quota SET count = count + 1")) {
        this.rows.get(params![0] as string)!.count++;
        return [{ affectedRows: 1 }, []];
      }
      throw new Error(`Unexpected test SQL: ${sql}`);
    };
    return {
      beginTransaction: async () => {
        const previous = this.tail;
        this.tail = new Promise(resolve => { unlock = resolve; });
        await previous;
        snapshot = new Map([...this.rows].map(([key, row]) => [key, { ...row }]));
      },
      commit: async () => { this.commits++; finish(); },
      rollback: async () => {
        this.rollbacks++;
        if (snapshot) { this.rows.clear(); for (const [key, row] of snapshot) this.rows.set(key, row); }
        finish();
      },
      release: () => { this.releases++; finish(); },
      query, execute: query,
    } as unknown as PoolConnection;
  });
}
function fixture() { const pool = new FakeSqlPool(); return { pool, store: new MySqlQuotaStore(pool as unknown as Pick<Pool, "getConnection">) }; }

function countFor(pool: FakeSqlPool, scope: "global" | "network" | "session", value = identity()) {
  const key = quotaScopes(value, pool.now).find(item => item.scope === scope)!.key;
  return pool.rows.get(key)?.count ?? 0;
}

describe("assistant durable quota SQL and transaction behavior", () => {
  it("uses only HMAC metadata, deterministic lock ordering and correct UTC bucket expiry", () => {
    const scopes = quotaScopes(identity(), new Date("2026-12-11T23:59:59.999Z"));
    expect(scopes.map(scope => scope.key)).toEqual([...scopes.map(scope => scope.key)].sort());
    expect(scopes.every(scope => /^[a-f0-9]{64}$/.test(scope.key))).toBe(true);
    expect(scopes.find(scope => scope.scope === "global")!.expiresAt.toISOString()).toBe("2026-12-12T00:00:00.000Z");
    expect(scopes.find(scope => scope.scope === "network")!.expiresAt.toISOString()).toBe("2026-12-12T00:00:00.000Z");
    expect(JSON.stringify(scopes)).not.toContain("hashed-network"); expect(JSON.stringify(scopes)).not.toContain(secret);
  });
  it("persists global reservations across independently constructed store instances without exceeding 100", async () => {
    const { pool, store } = fixture(); const second = new MySqlQuotaStore(pool as unknown as Pick<Pool, "getConnection">);
    const attempts = await Promise.all(Array.from({ length: 125 }, (_, index) => (index % 2 ? store : second).consume(identity(`session-${index}`, `network-${index}`))));
    expect(attempts.filter(result => result.allowed)).toHaveLength(100);
    expect(countFor(pool, "global")).toBe(100); expect(pool.commits).toBe(100);
    expect(pool.releases).toBe(125);
    expect([...pool.rows.values()].every(row => row.count <= 100)).toBe(true);
  });
  it("shares a conservative network cap across new signed conversations", async () => {
    const { pool, store } = fixture();
    const attempts = await Promise.all(Array.from({ length: 30 }, (_, index) => store.consume(identity(`session-${index}`))));
    expect(attempts.filter(result => result.allowed)).toHaveLength(20);
    expect(countFor(pool, "network")).toBe(20); expect(countFor(pool, "global")).toBe(20);
  });
  it("caps one conversation at ten and does not refund already consumed failures", async () => {
    const { pool, store } = fixture();
    const attempts = await Promise.all(Array.from({ length: 14 }, () => store.consume(identity())));
    expect(attempts.filter(result => result.allowed)).toHaveLength(10);
    expect(attempts.filter(result => result.allowed).at(-1)?.remaining).toBe(0);
    expect(countFor(pool, "session")).toBe(10); expect(countFor(pool, "global")).toBe(10);
    expect((await new MySqlQuotaStore(pool as unknown as Pick<Pool, "getConnection">).consume(identity())).allowed).toBe(false);
  });
  it("cannot reset a signed conversation at midnight, while global/hour scopes reset correctly", async () => {
    const { pool, store } = fixture(); pool.now = new Date("2026-12-11T23:59:50.000Z");
    for (let i = 0; i < 10; i++) expect((await store.consume(identity())).allowed).toBe(true);
    const firstScopes = quotaScopes(identity(), pool.now);
    pool.now = new Date("2026-12-12T00:00:10.000Z");
    const newScopes = quotaScopes(identity(), pool.now);
    expect(newScopes.find(scope => scope.scope === "session")!.key).toBe(firstScopes.find(scope => scope.scope === "session")!.key);
    expect((await store.consume(identity())).allowed).toBe(false);
    expect(countFor(pool, "session")).toBe(10); expect(countFor(pool, "global")).toBe(0);
    expect((await store.consume(identity("new-session"))).allowed).toBe(true);
    expect(countFor(pool, "global")).toBe(1);
  });
  it("uses row locks before increments and commits all three counters together", async () => {
    const { pool, store } = fixture(); expect((await store.consume(identity())).allowed).toBe(true);
    const locks = pool.calls.filter(call => call.sql.endsWith("FOR UPDATE"));
    const increments = pool.calls.filter(call => call.sql.startsWith("UPDATE"));
    expect(locks).toHaveLength(3); expect(increments).toHaveLength(3);
    expect(locks.map(call => call.params![0])).toEqual(locks.map(call => call.params![0]).sort());
    expect(pool.calls.findIndex(call => call.sql.startsWith("UPDATE"))).toBeGreaterThan(pool.calls.findLastIndex(call => call.sql.endsWith("FOR UPDATE")));
    expect(pool.calls.every(call => call.sql === "SELECT UTC_TIMESTAMP(3) AS utcNow" || call.sql.includes("zorgkompas_ai_quota"))).toBe(true);
  });
  it("rolls back all counters on storage errors and never retries", async () => {
    const { pool, store } = fixture(); pool.failSelect = true;
    await expect(store.consume(identity())).rejects.toThrow("Assistant durable quota unavailable");
    expect(pool.rows.size).toBe(0); expect(pool.getConnection).toHaveBeenCalledTimes(1); expect(pool.releases).toBe(1);
    const failing = new MySqlQuotaStore({ getConnection: vi.fn(async () => { throw new Error("offline"); }) } as never);
    await expect(failing.consume(identity())).rejects.toThrow("Assistant durable quota unavailable");
  });
  it("exports a no-commit reservation for the parent's final-rollback SQL validation", async () => {
    const { pool } = fixture(); const connection = await pool.getConnection(); await connection.beginTransaction();
    expect((await reserveOnConnection(connection, identity())).allowed).toBe(true);
    expect(pool.commits).toBe(0); expect(pool.rows.size).toBe(3);
    await connection.rollback(); connection.release(); expect(pool.rows.size).toBe(0);
  });
  it("cleans only expired assistant metadata in a bounded query and preserves active rows", async () => {
    const { pool, store } = fixture(); pool.rows.set("old-metadata", { count: 9, expiresAt: new Date(pool.now.getTime() - 14 * 86400000) });
    await store.consume(identity());
    expect(pool.rows.has("old-metadata")).toBe(false); expect(countFor(pool, "session")).toBe(1);
    const connection = await pool.getConnection(); await cleanupExpiredQuotaRows(connection); connection.release();
    expect(pool.calls.filter(call => call.sql.startsWith("DELETE")).every(call => call.sql.includes("LIMIT 1000") && call.sql.includes("INTERVAL 13 DAY"))).toBe(true);
  });
});

// Use ONLY within an explicitly isolated DB process:
// ASSISTANT_ISOLATED_SQL=1 ASSISTANT_TEST_DATABASE_URL=<isolated localhost DSN> pnpm vitest run server/assistant-quota.test.ts
// Never copies DATABASE_URL implicitly, and refuses public/managed database hosts.
describe.skipIf(process.env.ASSISTANT_ISOLATED_SQL !== "1")("assistant real isolated MySQL concurrency", () => {
  let pool: Pool;
  beforeAll(async () => {
    const uri = process.env.ASSISTANT_TEST_DATABASE_URL;
    if (!uri) throw new Error("Explicit isolated test DSN is required");
    if (!["127.0.0.1", "localhost", "[::1]"].includes(new URL(uri).hostname)) throw new Error("Only a local isolated database is allowed");
    pool = mysql.createPool({ uri, connectionLimit: 6, maxIdle: 2, idleTimeout: 240000, timezone: "Z" });
    await pool.query(await readFile(new URL("./assistant/quota.sql", import.meta.url), "utf8"));
  });
  afterAll(async () => { await pool?.end(); });
  it("never overshoots across concurrent workers on a real SQL engine", async () => {
    const testSecret = `isolated-${Date.now()}`;
    const stores = [new MySqlQuotaStore(pool), new MySqlQuotaStore(pool)];
    const attempts = await Promise.all(Array.from({ length: 120 }, (_, index) => stores[index % 2].consume({ secret: testSecret, sessionId: `s-${index}`, networkHash: `n-${index}` })));
    expect(attempts.filter(result => result.allowed)).toHaveLength(100);
    const [rows] = await pool.query("SELECT MAX(count) AS maximum FROM zorgkompas_ai_quota");
    expect(Number((rows as Array<{ maximum: number }>)[0].maximum)).toBe(100);
  }, 30000);
});
