// ⭐ Folders that hold test data, not real project secrets
const SAFE_DIRS = ["fixtures", "__fixtures__", "test", "tests", "__tests__", "example", "examples", "sample", "samples"];

function inSafeDir(path) {
  const folders = path.toLowerCase().split("/").slice(0, -1);
  return folders.some((d) => SAFE_DIRS.includes(d));
}

function runFileChecks(paths) {
  const rootFiles = paths.filter((p) => !p.includes("/")).map((p) => p.toLowerCase());
  const fileName = (p) => p.split("/").pop().toLowerCase();

  const sensitive = paths.filter((p) => {
    if (inSafeDir(p)) return false;
    const f = fileName(p);
    const isEnv = f === ".env" || (f.startsWith(".env.") && !/\.(example|sample|template)$/.test(f));
    return isEnv || /\.(pem|p12|pfx)$/.test(f) || f === "id_rsa";
  });

  const junk = paths.filter((p) => {
    const parts = p.split("/");
    return parts.includes("node_modules") || fileName(p) === ".ds_store" || fileName(p) === "thumbs.db";
  });

  return [
    { check: "README exists", pass: rootFiles.some((f) => f.startsWith("readme")) },
    { check: "LICENSE exists", pass: rootFiles.some((f) => /^(license|licence|copying)/.test(f)) },
    { check: ".gitignore exists", pass: rootFiles.includes(".gitignore") },
    { check: "No sensitive files committed", pass: sensitive.length === 0, found: sensitive.slice(0, 5).join(", ") },
    { check: "No junk files committed", pass: junk.length === 0, found: junk.slice(0, 5).join(", ") },
  ];
}

// ⭐ "now" can be passed in, so tests can use a fixed date
function runInfoChecks(data, now = Date.now()) {
  const daysSincePush = (now - new Date(data.pushed_at).getTime()) / (1000 * 60 * 60 * 24);
  return [
    { check: "Active in the last 90 days", pass: daysSincePush <= 90 },
    { check: "Live demo / website link set", pass: Boolean(data.homepage && data.homepage.trim()) },
  ];
}

function getScore(checks) {
  const passed = checks.filter((c) => c.pass).length;
  return Math.round((passed / checks.length) * 100);
}

module.exports = { runFileChecks, runInfoChecks, getScore };