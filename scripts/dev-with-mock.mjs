#!/usr/bin/env node

import { spawn } from "node:child_process";

const env = {
  ...process.env,
  NODE_ENV: "development",
  RESEND_MOCK: "true",
  RESEND_API_BASE_URL: process.env.RESEND_API_BASE_URL || "http://127.0.0.1:8787",
  RESEND_API_KEY: process.env.RESEND_API_KEY || "local-mock-key",
};

const mock = spawn(process.execPath, ["scripts/mock-resend-server.mjs"], {
  env,
  stdio: "inherit",
});

const app = spawn("pnpm", ["dev"], {
  env,
  stdio: "inherit",
});

let shuttingDown = false;
function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  mock.kill("SIGTERM");
  app.kill("SIGTERM");
  setTimeout(() => process.exit(code), 250);
}

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));

app.on("exit", (code, signal) => {
  if (!shuttingDown) shutdown(typeof code === "number" ? code : signal ? 1 : 0);
});

mock.on("error", () => shutdown(1));
mock.on("exit", (code, signal) => {
  if (!shuttingDown && (code !== 0 || signal)) shutdown(1);
});
