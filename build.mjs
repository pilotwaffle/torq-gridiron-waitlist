// Copies the static site into dist/ and bundles the page script with Vercel's bot check.
import { cp, mkdir, readdir, rm } from "node:fs/promises";
import { build } from "esbuild";

// Everything at the top level is published, except what only the build or GitHub needs.
const NOT_PUBLISHED = new Set([
  "api", "lib", "src", "test", "dist", "node_modules",
  "build.mjs", "package.json", "package-lock.json", "vercel.json", "README.md"
]);

await rm("dist", { recursive: true, force: true });
await mkdir("dist");
for (const name of await readdir(".")) {
  if (name.startsWith(".") || NOT_PUBLISHED.has(name)) continue;
  await cp(name, "dist/" + name, { recursive: true });
}

await build({
  entryPoints: ["src/waitlist.js"],
  outfile: "dist/waitlist.js",
  bundle: true,
  minify: true,
  format: "iife",
  target: ["es2022"],
  define: { "process.env.NODE_ENV": '"production"' }
});
