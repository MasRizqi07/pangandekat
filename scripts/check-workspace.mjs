import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";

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
let links = 0;
for (const name of documents) {
  const source = new TextDecoder("utf-8", { fatal: true }).decode(
    readFileSync(name + ".md"),
  );
  for (const [, target] of source.matchAll(
    /\]\(([^)\s#]+\.md)(?:#[^)]*)?\)/gi,
  )) {
    if (/^[a-z]+:/i.test(target)) continue;
    assert.ok(
      statSync(resolve(decodeURIComponent(target))).isFile(),
      name + " -> " + target,
    );
    links++;
  }
}
console.log({ packages: packages.length, documents: documents.length, links });
