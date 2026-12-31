import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { closeSync, existsSync, openSync } from "node:fs";
import { test } from "node:test";
import { get, run } from "../src/lib/db.ts";
import { databasePath, openDatabase } from "../src/lib/open-db.ts";

test("running create-admin beside a live store loses nothing", () => {
  run("INSERT INTO subscribers (email, created_at) VALUES ('before@example.test', '')");
  // Opening and closing the files drops this process's locks on them, as a file watcher or backup would.
  for (const suffix of ["", "-shm", "-wal"]) if (existsSync(databasePath() + suffix)) closeSync(openSync(databasePath() + suffix, "r"));
  execFileSync(process.execPath, ["scripts/create-admin.ts"], { env: { ...process.env, ADMIN_EMAIL: "a@example.test", ADMIN_PASSWORD: "a-long-test-password" } });
  run("INSERT INTO subscribers (email, created_at) VALUES ('after@example.test', '')");
  assert.ok(get("SELECT 1 FROM users WHERE email = 'a@example.test'"));
  const fresh = openDatabase();
  assert.equal(fresh.prepare("SELECT COUNT(*) AS n FROM subscribers").get()!.n, 2);
  fresh.close();
});
