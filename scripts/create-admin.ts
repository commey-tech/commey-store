/** Creates an administrator, or resets the password of an existing one.  Usage: npm run create-admin */
import { randomUUID } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { databasePath, openDatabase } from "../src/lib/open-db.ts";
import { hashPassword } from "../src/lib/password.ts";

let muted = false;
const output = new Writable({ write(chunk, _enc, done) { if (!muted) process.stdout.write(chunk); done(); } });
const rl = createInterface({ input: process.stdin, output, terminal: process.stdin.isTTY });
async function secret(question: string) {
  process.stdout.write(question);
  muted = true;
  const answer = await rl.question("");
  muted = false;
  process.stdout.write("\n");
  return answer;
}

const email = (process.env.ADMIN_EMAIL ?? (await rl.question("Admin email: "))).trim().toLowerCase();
const name = process.env.ADMIN_NAME ?? (process.env.ADMIN_EMAIL ? "Administrator" : (await rl.question("Your name: ")).trim());
const password = process.env.ADMIN_PASSWORD ?? (await secret("Password (at least 12 characters, hidden as you type): "));
if (!process.env.ADMIN_PASSWORD && (await secret("Repeat password: ")) !== password) fail("The passwords do not match.");
rl.close();
if (!/^\S+@\S+\.\S+$/.test(email)) fail("That is not a valid email address.");
if (password.length < 12) fail("Use at least 12 characters.");

const db = openDatabase();
db.prepare(`INSERT INTO users (id, email, name, password_hash, role, created_at) VALUES (?, ?, ?, ?, 'admin', ?)
  ON CONFLICT(email) DO UPDATE SET password_hash = excluded.password_hash, role = 'admin'`)
  .run(randomUUID(), email, name || "Administrator", hashPassword(password), new Date().toISOString());
// Changing the password signs out every existing session for that account.
db.prepare("DELETE FROM sessions WHERE user_id = (SELECT id FROM users WHERE email = ?)").run(email);
db.close();
console.log(`Done. Sign in at /account to open the dashboard.\nDatabase: ${databasePath()}`);

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}
