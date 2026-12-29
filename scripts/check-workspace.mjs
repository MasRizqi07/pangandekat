import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { dirname, relative, resolve, sep } from "node:path";
import { execFileSync } from "node:child_process";

const packages = [
  "apps/web",
  "apps/api",
  "packages/ui",
  "packages/types",
  "packages/validation",
  "packages/api-client",
  "packages/eslint-config",
  "packages/tsconfig",
];
for (const dir of packages) {
  const manifest = JSON.parse(readFileSync(dir + "/package.json", "utf8"));
  assert.equal(manifest.private, true, dir);
  assert.equal(manifest.name, "@pangandekat/" + dir.split("/")[1]);
}

const documents = [
  "README",
  "AGENTS",
  "Context",
  "PRD",
  "Research",
  "Architecture",
  "ADRs",
  "Database",
  "API",
  "Data_Engineering",
  "Security",
  "Roadmap",
  "Backlog",
  "Testing",
  "DevOps",
  "Design",
  "Design_System",
  "Pilot",
  "MASTER_IMPLEMENTATION_PLAN",
];
const inventory = new Set(
  execFileSync(
    "git",
    ["ls-files", "--cached", "--others", "--exclude-standard", "-z"],
    { encoding: "utf8" },
  )
    .split("\0")
    .filter(Boolean),
);
for (const name of documents) assert.ok(inventory.has(name + ".md"), name);
const markdown = [...inventory].filter((path) => path.endsWith(".md"));
const images = new Set();
const sources = new Map(
  markdown.map((name) => [
    name,
    new TextDecoder("utf-8", { fatal: true })
      .decode(readFileSync(name))
      .replace(/```[^]*?```/g, ""),
  ]),
);
// Only plain headings and explicit IDs are used as local anchors in this repo.
const headings = new Map();
for (const [name, source] of sources) {
  const ids = new Set();
  for (const [, title] of source.matchAll(/^#{1,6}\s+(.+)$/gm)) {
    const slug = title
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{N}_ -]/gu, "")
      .replaceAll(" ", "-");
    let id = slug;
    for (let i = 1; ids.has(id); i++) id = slug + "-" + i;
    ids.add(id);
  }
  for (const [, id] of source.matchAll(/<\w+[^>]*\bid="([^"]+)"/g)) ids.add(id);
  headings.set(name, ids);
}
let links = 0;
let anchors = 0;
for (const [name, source] of sources) {
  for (const [, target] of source.matchAll(
    /(?:\]\(|\b(?:src|href)=")([^)"\s]+)/gi,
  )) {
    if (/^[a-z]+:/i.test(target)) continue;
    const [url, anchor] = target.split("#");
    const location = url.split("?")[0];
    const file = location
      ? resolve(dirname(name), decodeURIComponent(location))
      : resolve(name);
    const path = relative(".", file).split(sep).join("/");
    assert.ok(
      inventory.has(path) && statSync(file).isFile(),
      name + " -> " + target,
    );
    if (anchor && headings.has(path)) {
      assert.ok(
        headings.get(path).has(decodeURIComponent(anchor)),
        name + " -> " + target,
      );
      anchors++;
    }
    if (path.startsWith("docs/screenshots/") && !images.has(path)) {
      const bytes = readFileSync(file);
      assert.equal(
        bytes.subarray(0, 8).toString("hex"),
        "89504e470d0a1a0a",
        path,
      );
      assert.ok(
        bytes.readUInt32BE(16) >= 320 && bytes.readUInt32BE(20) >= 320,
        path,
      );
      images.add(path);
    }
    links++;
  }
}
for (const path of inventory)
  if (path.startsWith("docs/screenshots/") && path.endsWith(".png"))
    assert.ok(images.has(path), "Unlinked screenshot: " + path);
console.log({
  packages: packages.length,
  documents: markdown.length,
  links,
  anchors,
  screenshots: images.size,
});
