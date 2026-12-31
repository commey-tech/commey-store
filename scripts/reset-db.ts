/** Moves the current database aside and creates a fresh one with the starter catalogue. Stop the site first. */
import { existsSync, renameSync } from "node:fs";
import { databasePath, openDatabase } from "../src/lib/open-db.ts";

const file = databasePath();
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
for (const suffix of ["", "-wal", "-shm"]) {
  if (existsSync(file + suffix)) renameSync(file + suffix, `${file}.backup-${stamp}${suffix}`);
}
openDatabase(file).close();
console.log(`Fresh database at ${file}\nAny previous one was kept beside it as *.backup-${stamp}`);
