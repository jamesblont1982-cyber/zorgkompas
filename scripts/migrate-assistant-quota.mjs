import { readFile } from "node:fs/promises";
import mysql from "mysql2/promise";

// Deliberately does not import project db.ts, Drizzle, seed data or existing migrations.
// Run only after explicit authorization: node scripts/migrate-assistant-quota.mjs --prepare-assistant-only
if (process.argv.length !== 3 || process.argv[2] !== "--prepare-assistant-only") {
  console.error("No changes made. Pass --prepare-assistant-only to create only zorgkompas_ai_quota.");
  process.exitCode = 1;
} else if (!process.env.DATABASE_URL) {
  console.error("No changes made. DATABASE_URL is required.");
  process.exitCode = 1;
} else {
  let connection;
  try {
    const sql = await readFile(new URL("../server/assistant/quota.sql", import.meta.url), "utf8");
    connection = await mysql.createConnection({ uri: process.env.DATABASE_URL, timezone: "Z", connectTimeout: 5000 });
    await connection.query(sql);
    console.log("Only zorgkompas_ai_quota is prepared. No existing migrations or data were changed.");
  } catch {
    // Driver errors can expose the DSN. Never print the error object.
    console.error("Assistant quota preparation failed. No existing migrations were executed.");
    process.exitCode = 1;
  } finally {
    await connection?.end();
  }
}
