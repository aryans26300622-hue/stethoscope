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
// Builds a full set of checks where only the named one fails
function checksFailing(name) {
  const all = [
    ...runFileChecks(["README.md", "LICENSE", ".gitignore"]),
    ...runInfoChecks({ pushed_at: new Date().toISOString(), homepage: "https://example.com" }),
  ];
  return all.map((c) => (c.check === name ? { ...c, pass: false } : c));
}

test("a missing website link costs only 5 points", () => {
  assert.strictEqual(getScore(checksFailing("Live demo / website link set")), 95);
});

test("leaked sensitive files cap the score at 50", () => {
  assert.strictEqual(getScore(checksFailing("No sensitive files committed")), 50);
});