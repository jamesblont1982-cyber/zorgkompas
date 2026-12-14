#!/usr/bin/env node

import { createServer } from "node:http";
import { mkdir, appendFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { randomBytes } from "node:crypto";

const host = "127.0.0.1";
const port = Number(process.env.MOCK_RESEND_PORT || 8787);
const outputFile = resolve(process.env.MOCK_RESEND_FILE || ".local/mock-emails.jsonl");

function json(res, status, payload) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

async function readBody(req) {
  let body = "";
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 2_000_000) throw new Error("request too large");
  }
  return JSON.parse(body || "{}");
}

const server = createServer(async (req, res) => {
  try {
    if (req.method === "GET" && req.url === "/domains") {
      return json(res, 200, { data: [] });
    }

    if (req.method === "POST" && req.url === "/emails") {
      const body = await readBody(req);
      if (!Array.isArray(body.to) || body.to.length === 0 || !body.subject || !body.html) {
        return json(res, 422, { message: "mock email payload is incomplete" });
      }
      const record = {
        id: `mock_${randomBytes(8).toString("hex")}`,
        receivedAt: new Date().toISOString(),
        from: body.from ?? null,
        to: body.to,
        subject: body.subject,
        html: body.html,
      };
      await mkdir(dirname(outputFile), { recursive: true });
      await appendFile(outputFile, `${JSON.stringify(record)}\n`, "utf8");
      console.log(`Mockmail opgeslagen voor ${body.to.length} ontvanger(s): ${outputFile}`);
      return json(res, 200, { id: record.id });
    }

    return json(res, 404, { message: "mock route not found" });
  } catch {
    return json(res, 400, { message: "mock request could not be processed" });
  }
});

server.listen(port, host, () => {
  console.log(`Lokale Resend-stub luistert op http://${host}:${port}`);
  console.log(`Mockmails worden opgeslagen in ${outputFile}`);
});

function shutdown() {
  server.close(() => process.exit(0));
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
