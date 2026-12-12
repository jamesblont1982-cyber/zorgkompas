import mysql, { type Pool, type PoolConnection, type RowDataPacket } from "mysql2/promise";
import { AI_LIMITS } from "../../shared/assistant-ai";
import { pseudonym } from "./session";

export type QuotaIdentity = { networkHash: string; sessionId: string; secret: string };
export type QuotaResult = { allowed: boolean; remaining: number };
export interface QuotaStore { consume(identity: QuotaIdentity): Promise<QuotaResult> }
export type QuotaScope = { key: string; limit: number; expiresAt: Date; scope: "global" | "network" | "session" };

export function quotaScopes(identity: QuotaIdentity, now: Date): QuotaScope[] {
  const day = now.toISOString().slice(0, 10);
  const hour = now.toISOString().slice(0, 13);
  const dayEnd = new Date(`${day}T00:00:00.000Z`); dayEnd.setUTCDate(dayEnd.getUTCDate() + 1);
  const hourEnd = new Date(`${hour}:00:00.000Z`); hourEnd.setUTCHours(hourEnd.getUTCHours() + 1);
  return [
    { scope: "global" as const, key: pseudonym(identity.secret, "quota-global", day), limit: AI_LIMITS.perProjectDay, expiresAt: dayEnd },
    { scope: "network" as const, key: pseudonym(identity.secret, "quota-network", `${hour}:${identity.networkHash}`), limit: AI_LIMITS.perNetworkHour, expiresAt: hourEnd },
    // First insertion fixes expiry; duplicate inserts do not extend it. A signed token
    // lasts only 24h, and midnight must never reset its ten-call conversation cap.
    { scope: "session" as const, key: pseudonym(identity.secret, "quota-session", identity.sessionId), limit: AI_LIMITS.perConversation, expiresAt: new Date(now.getTime() + 86400000) },
  ].sort((a, b) => a.key.localeCompare(b.key));
}

/** Caller MUST own an open transaction. This function never begins, commits or rolls back.
 * Exported for isolated SQL tests / the parent's outer-transaction, final-ROLLBACK check.
 */
export async function reserveOnConnection(connection: PoolConnection, identity: QuotaIdentity): Promise<QuotaResult> {
  const [clockRows] = await connection.query<RowDataPacket[]>("SELECT UTC_TIMESTAMP(3) AS utcNow");
  const raw = clockRows[0]?.utcNow;
  const now = raw instanceof Date ? raw : new Date(`${String(raw).replace(" ", "T")}Z`);
  if (Number.isNaN(now.getTime())) throw new Error("Quota clock unavailable");
  const scopes = quotaScopes(identity, now);
  const counts = new Map<string, number>();
  // Every worker obtains locks in the SAME total order, avoiding inversion/deadlocks.
  for (const scope of scopes) {
    await connection.execute(
      "INSERT INTO zorgkompas_ai_quota (quotaKey, count, expiresAt) VALUES (?, 0, ?) ON DUPLICATE KEY UPDATE quotaKey = quotaKey",
      [scope.key, scope.expiresAt],
    );
    const [rows] = await connection.execute<RowDataPacket[]>(
      "SELECT count FROM zorgkompas_ai_quota WHERE quotaKey = ? FOR UPDATE", [scope.key],
    );
    const count = Number(rows[0]?.count);
    if (!Number.isSafeInteger(count) || count < 0) throw new Error("Quota state unavailable");
    counts.set(scope.key, count);
  }
  if (scopes.some(scope => counts.get(scope.key)! >= scope.limit)) return { allowed: false, remaining: 0 };
  for (const scope of scopes) await connection.execute(
    "UPDATE zorgkompas_ai_quota SET count = count + 1 WHERE quotaKey = ?", [scope.key],
  );
  return { allowed: true, remaining: Math.min(...scopes.map(scope => scope.limit - counts.get(scope.key)! - 1)) };
}

/** Safe bounded cleanup ONLY of expired assistant metadata. Bucket-end + 13 days
 * means a row is at most 14 days old when due for removal. Schedule this daily as
 * well if strict wall-clock retention is required even when there is no traffic.
 */
export async function cleanupExpiredQuotaRows(connection: Pick<PoolConnection, "query">): Promise<void> {
  await connection.query("DELETE FROM zorgkompas_ai_quota WHERE expiresAt < DATE_SUB(UTC_TIMESTAMP(3), INTERVAL 13 DAY) LIMIT 1000");
}

/** No connection is made until consume. No auto-DDL, retries, refunds, or portal queries. */
export class MySqlQuotaStore implements QuotaStore {
  constructor(private readonly pool: Pick<Pool, "getConnection">) {}
  async consume(identity: QuotaIdentity): Promise<QuotaResult> {
    let connection: PoolConnection | undefined;
    try {
      connection = await this.pool.getConnection();
      await connection.beginTransaction();
      const result = await reserveOnConnection(connection, identity);
      if (result.allowed) await connection.commit();
      else await connection.rollback();
      // Separate metadata-only autocommit, never inside the quota transaction.
      await cleanupExpiredQuotaRows(connection);
      return result;
    } catch {
      try { await connection?.rollback(); } catch { /* Never log database errors or credentials. */ }
      throw new Error("Assistant durable quota unavailable");
    } finally { connection?.release(); }
  }
}

let pool: Pool | undefined;
let store: MySqlQuotaStore | undefined;
export function getQuotaStore(): QuotaStore {
  if (store) return store;
  const uri = process.env.DATABASE_URL;
  if (!uri) throw new Error("Assistant durable quota unavailable");
  pool = mysql.createPool({ uri, connectionLimit: 4, maxIdle: 2, idleTimeout: 240000,
    waitForConnections: true, queueLimit: 8, connectTimeout: 5000, timezone: "Z" });
  store = new MySqlQuotaStore(pool);
  return store;
}
