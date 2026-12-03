const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
function files(dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) =>
      e.isDirectory()
        ? files(path.join(dir, e.name))
        : [path.join(dir, e.name)],
    );
}

test("domain rules have no DOM, storage or feature dependencies; repositories do not import UI", () => {
  for (const file of files("frontend/domain")) {
    const source = fs.readFileSync(file, "utf8");
    assert.doesNotMatch(source, /\b(?:document|window|localStorage)\b/, file);
    assert.doesNotMatch(
      source,
      /from\s+["'][^"']*(?:features|app|styles|data)\//,
      file,
    );
  }
  for (const file of files("frontend/data"))
    assert.doesNotMatch(
      fs.readFileSync(file, "utf8"),
      /from\s+["'][^"']*(?:features|app|styles)\//,
      file,
    );
});

test("all native module imports resolve and page templates contain no inline application scripts/styles", () => {
  for (const file of files("frontend").filter((p) => p.endsWith(".js"))) {
    const text = fs.readFileSync(file, "utf8");
    for (const [, specifier] of text.matchAll(/from\s+["'](\.[^"']+)["']/g))
      assert.ok(
        fs.existsSync(path.resolve(path.dirname(file), specifier)),
        `${file}: ${specifier}`,
      );
  }
  for (const name of ["home", "catalog", "exam"]) {
    const html = fs.readFileSync(`frontend/${name}.html`, "utf8");
    assert.doesNotMatch(html, /<style\b|<script\s*>/);
    assert.match(html, /__APP_SCRIPT__/);
    assert.match(html, /__APP_STYLES__/);
  }
});
