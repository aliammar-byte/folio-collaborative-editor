import { spawn, spawnSync } from "node:child_process";

const migration = spawnSync(
  process.execPath,
  [
    "--import",
    "./scripts/sites-env.mjs",
    "./node_modules/wrangler/bin/wrangler.js",
    "d1",
    "execute",
    "DB",
    "--local",
    "--config",
    "dist/server/wrangler.json",
    "--persist-to",
    ".wrangler/state",
    "--file",
    "drizzle/0000_absurd_captain_stacy.sql",
  ],
  { stdio: "inherit" },
);

if (migration.status !== 0) process.exit(migration.status ?? 1);

const server = spawn("npm", ["start", "--", "--port", "8787"], {
  stdio: "inherit",
  shell: process.platform === "win32",
});

server.on("exit", (code) => process.exit(code ?? 1));
