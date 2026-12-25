const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { loadHistory, addToHistory } = require("./history");

// A fresh temporary file for each test
function tempFile() {
  return path.join(fs.mkdtempSync(path.join(os.tmpdir(), "steth-")), "history.json");
}

test("the second scan shows how the score changed", () => {
  const file = tempFile();
  const first = addToHistory(file, [{ name: "a/b", score: 80 }]);
  const second = addToHistory(file, [{ name: "a/b", score: 95 }]);
  assert.strictEqual(first[0].change, null);
  assert.strictEqual(second[0].change, 15);
});

test("failed scans are not saved", () => {
  const file = tempFile();
  addToHistory(file, [{ name: "a/gone", error: "NOT_FOUND" }]);
  assert.deepStrictEqual(loadHistory(file), {});
});