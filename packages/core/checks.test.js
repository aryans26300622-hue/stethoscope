const test = require("node:test");
const assert = require("node:assert");
const { runFileChecks, runInfoChecks, getScore } = require("./checks");

test("a clean repo scores 100", () => {
  const files = runFileChecks(["README.md", "LICENSE", ".gitignore"]);
  const info = runInfoChecks({ pushed_at: new Date().toISOString(), homepage: "https://example.com" });
  assert.strictEqual(getScore([...files, ...info]), 100);
});

test("a committed .env file fails", () => {
  const sensitive = runFileChecks([".env"]).find((c) => c.check === "No sensitive files committed");
  assert.strictEqual(sensitive.pass, false);
});

test("a .env inside test fixtures is ignored", () => {
  const sensitive = runFileChecks(["fixtures/.env"]).find((c) => c.check === "No sensitive files committed");
  assert.strictEqual(sensitive.pass, true);
});