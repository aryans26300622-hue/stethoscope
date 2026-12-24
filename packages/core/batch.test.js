const test = require("node:test");
const assert = require("node:assert");
const { parseRepo, scanMany } = require("./batch");

test("links and short names are both understood", () => {
  const expected = { owner: "a", repo: "b" };
  assert.deepStrictEqual(parseRepo("a/b"), expected);
  assert.deepStrictEqual(parseRepo("https://github.com/a/b.git"), expected);
  assert.strictEqual(parseRepo("hello"), null);
});

test("one missing repo does not stop the batch", async () => {
  const fetchFn = async (url) => {
    if (url.includes("/gone")) return { ok: false, status: 404 };
    return {
      ok: true,
      status: 200,
      json: async () =>
        url.includes("/git/trees/")
          ? { tree: [] }
          : { default_branch: "main", pushed_at: new Date().toISOString() },
    };
  };
  const results = await scanMany(["a/gone", "a/here"], { fetchFn });
  assert.strictEqual(results[0].name, "a/here");
  assert.strictEqual(results[1].error, "NOT_FOUND");
});