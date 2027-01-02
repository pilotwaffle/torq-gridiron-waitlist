import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

test("the build publishes every file the pages use, and no tooling", () => {
  execFileSync(process.execPath, ["build.mjs"]);
  const pages = readdirSync("dist").filter((name) => name.endsWith(".html"));
  assert.ok(pages.includes("index.html") && pages.includes("privacy.html"));
  for (const page of pages) {
    const html = readFileSync("dist/" + page, "utf8");
    const used = [...html.matchAll(/(?:src|href)="([^"#:?]+)"/g)].map((match) => match[1]);
    for (const file of used.filter((name) => !name.startsWith("/"))) {
      assert.ok(existsSync("dist/" + file), page + " uses " + file);
    }
  }
  for (const name of readdirSync(".").filter((entry) => /\.(txt|xml)$/.test(entry))) {
    assert.ok(existsSync("dist/" + name), name);
  }
  for (const name of ["package.json", "README.md", "build.mjs", "src", "lib", "api", "node_modules"]) {
    assert.ok(!existsSync("dist/" + name), name);
  }
});
