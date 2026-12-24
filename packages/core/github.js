const { runFileChecks, runInfoChecks, getScore } = require("./checks");

async function getJson(url, token, fetchFn) {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const res = await fetchFn(url, { headers });
  if (res.status === 403 || res.status === 429) throw new Error("RATE_LIMIT");
  if (res.status === 404) throw new Error("NOT_FOUND");
  if (res.status === 409) throw new Error("EMPTY_REPO");
  if (!res.ok) throw new Error("HTTP_" + res.status);
  return res.json();
}

// ⭐ fetchFn can be swapped for a fake one in tests
async function scanRepo(owner, repo, { token, fetchFn = fetch } = {}) {
  const base = `https://api.github.com/repos/${owner}/${repo}`;
  const info = await getJson(base, token, fetchFn);
  const branch = encodeURIComponent(info.default_branch);
  const tree = await getJson(`${base}/git/trees/${branch}?recursive=1`, token, fetchFn);

  const paths = tree.tree.filter((t) => t.type === "blob").map((t) => t.path);
  const checks = [...runFileChecks(paths), ...runInfoChecks(info)];

  return {
    name: `${owner}/${repo}`,
    score: getScore(checks),
    checks,
    incomplete: Boolean(tree.truncated), // ⭐ GitHub cut off the file list
  };
}

module.exports = { scanRepo };