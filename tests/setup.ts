// Lets Node run the app's own server modules: resolves "./x" to "./x.ts" and points at a throwaway database.
import { existsSync, mkdtempSync } from "node:fs";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

process.env.DATABASE_PATH = path.join(mkdtempSync(path.join(tmpdir(), "commey-test-")), "test.db");
process.env.PAYSTACK_SECRET_KEY = "sk_test_unit_tests_only";

registerHooks({
  resolve(specifier, context, next) {
    // Requests and redirects only exist inside a running site; these tests never reach them.
    if (specifier === "next/headers") return { url: "data:text/javascript,export const cookies=()=>{};export const headers=()=>{}", shortCircuit: true };
    if (specifier === "next/navigation") return { url: "data:text/javascript,export const redirect=()=>{}", shortCircuit: true };
    if (specifier.startsWith("@/")) specifier = new URL(`../src/${specifier.slice(2)}`, import.meta.url).href;
    if ((specifier.startsWith(".") || specifier.startsWith("file:")) && context.parentURL?.includes("node_modules") === false) {
      const url = new URL(specifier, context.parentURL);
      for (const end of [".ts", "/index.ts"]) if (existsSync(fileURLToPath(url) + end)) return next(url.href + end, context);
    }
    return next(specifier, context);
  },
});
