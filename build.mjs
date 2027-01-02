// Copies the static site into dist/ and bundles the page script with Vercel's bot check.
import { cp, mkdir, readdir, rm } from "node:fs/promises";
import { build } from "esbuild";

const ASSETS = /\.(html|css|svg|png|jpg|webp|avif)$/;

await rm("dist", { recursive: true, force: true });
await mkdir("dist");
for (const name of await readdir(".")) {
  if (ASSETS.test(name)) await cp(name, "dist/" + name);
}
await cp("fonts", "dist/fonts", { recursive: true });

await build({
  entryPoints: ["src/waitlist.js", "src/fake.js"],
  outdir: "dist",
  bundle: true,
  minify: true,
  format: "iife",
  target: ["es2022"],
  define: { "process.env.NODE_ENV": '"production"' }
});
