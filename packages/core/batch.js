const { scanRepo } = require("./github");

// Accepts "owner/repo" or a full GitHub link
function parseRepo(text) {
  const clean = text.trim().replace(/^(https?:\/\/)?(www\.)?github\.com\//i, "");
  const [owner, repo] = clean.split(/[/?#]/);
  if (!owner || !repo) return null;
  return { owner, repo: repo.replace(/\.git$/, "") };
}

async function scanMany(lines, options) {
  const results = [];
  let limited = false;

  // ⭐ One at a time, so we can stop as soon as GitHub says no
  for (const line of lines) {
    const parsed = parseRepo(line);
    if (!parsed) {
      results.push({ name: line, error: "BAD_LINK" });
      continue;
    }
    const name = `${parsed.owner}/${parsed.repo}`;
    if (limited) {
      results.push({ name, error: "RATE_LIMIT" });
      continue;
    }
    try {
      results.push(await scanRepo(parsed.owner, parsed.repo, options));
    } catch (err) {
      if (err.message === "RATE_LIMIT") limited = true;
      results.push({ name, error: err.message });
    }
  }

  // Best score first, failed scans at the bottom
  return results.sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
}

module.exports = { parseRepo, scanMany };