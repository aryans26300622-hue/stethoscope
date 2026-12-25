const fs = require("fs");

function loadHistory(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (err) {
    if (err.code === "ENOENT") return {}; // first ever scan
    throw err; // ⭐ never overwrite a file we could not read
  }
}

// Saves each good score and adds "change" since the last scan
function addToHistory(file, results, now = new Date()) {
  const history = loadHistory(file);

  const updated = results.map((result) => {
    if (result.error || result.incomplete) return result;
    const key = result.name.toLowerCase();
    const past = history[key] ?? [];
    const last = past[past.length - 1];
    history[key] = [...past, { date: now.toISOString(), score: result.score }];
    return { ...result, change: last ? result.score - last.score : null };
  });

  fs.writeFileSync(file, JSON.stringify(history, null, 2));
  return updated;
}

module.exports = { loadHistory, addToHistory };