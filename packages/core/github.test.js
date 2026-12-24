const test = require("node:test");
const assert = require("node:assert");
const { scanRepo } = require("./github");

// A pretend GitHub, so tests need no internet and use no rate limit
function fakeFetch(truncated) {
  return async (url) => ({
    ok: true,
    status: 200,
    json: async () =>
      url.includes("/git/trees/")
        ? { truncated, tree: [{ type: "blob", path: "README.md" }] }
        : { default_branch: "main", pushed_at: new Date().toISOString(), homepage: "" },
  });
}

test("a cut-off file list is marked incomplete", async () => {
  const result = await scanRepo("a", "b", { fetchFn: fakeFetch(true) });
  assert.strictEqual(result.incomplete, true);
});

test("a full file list is not marked incomplete", async () => {
  const result = await scanRepo("a", "b", { fetchFn: fakeFetch(false) });
  assert.strictEqual(result.incomplete, false);
});

test("the rate limit gives a clear error", async () => {
  const limited = async () => ({ ok: false, status: 403 });
  await assert.rejects(scanRepo("a", "b", { fetchFn: limited }), /RATE_LIMIT/);
});