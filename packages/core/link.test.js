const test = require("node:test");
const assert = require("node:assert");
const { parseLink } = require("./link");

test("a good link gives the repo name", () => {
  assert.strictEqual(parseLink("repohealth://open?repo=a%2Fb"), "a/b");
});

test("bad links are ignored", () => {
  assert.strictEqual(parseLink("https://example.com/?repo=a/b"), null);
  assert.strictEqual(parseLink("repohealth://open?repo=hello%20world"), null);
  assert.strictEqual(parseLink("not a link"), null);
});