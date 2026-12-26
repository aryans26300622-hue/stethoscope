const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");

// Fails if you change the scoring and forget to copy it
test("the extension has the latest checks.js", () => {
  const read = (file) => fs.readFileSync(path.join(__dirname, file), "utf8");
  assert.strictEqual(read("../../apps/extension/checks.js"), read("checks.js"), "Run: node scripts/sync-core.js");
});