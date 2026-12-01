import { spawn, spawnSync } from "node:child_process";

const migration = spawnSync(
  process.execPath,
  [
    "./node_modules/wrangler/bin/wrangler.js",
    "d1",
    "migrations",
    "apply",
    "folio-db",
    "--local",
    "--config",
    "wrangler.jsonc",
    "--persist-to",
    ".wrangler/state",
  ],
  { stdio: "inherit" },
);

if (migration.status !== 0) process.exit(migration.status ?? 1);

const server = spawn("npm", ["start"], {
  stdio: "inherit",
  shell: process.platform === "win32",
});

server.on("exit", (code) => process.exit(code ?? 1));
