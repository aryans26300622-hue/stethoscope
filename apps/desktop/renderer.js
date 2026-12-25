const button = document.getElementById("scan");
const statusText = document.getElementById("status");
const rows = document.getElementById("rows");

const MESSAGES = {
  BAD_LINK: "This is not a repo link",
  NOT_FOUND: "Repo not found or private",
  EMPTY_REPO: "Repo is empty",
  RATE_LIMIT: "GitHub limit reached. Add a token or try again later",
  HTTP_401: "Token is wrong or expired",
};
// The failed checks, so every score comes with its reasons
function notes(result) {
  if (result.error) return MESSAGES[result.error] ?? result.error;
  const failed = result.checks.filter((c) => !c.pass).map((c) => c.check);
  const text = failed.length ? "Failed: " + failed.join(", ") : "All checks passed";
  return result.incomplete ? text + " (incomplete scan)" : text;
}
function changeText(change) {
  if (change === undefined) return "-";
  if (change === null) return "New";
  return change > 0 ? "+" + change : String(change);
}

button.addEventListener("click", async () => {
  const lines = document.getElementById("links").value.split("\n").filter((l) => l.trim());
  if (!lines.length) return;

  button.disabled = true;
  statusText.textContent = "Scanning...";
  rows.replaceChildren();

  try {
    const results = await window.stethoscope.scan(lines, document.getElementById("token").value.trim());
    for (const result of results) {
      const row = rows.insertRow();
          for (const value of [result.name, result.score ?? "-", changeText(result.change), notes(result)]) {
        row.insertCell().textContent = value;
      }
    }
    statusText.textContent = "Done";
  } catch (err) {
    statusText.textContent = "Scan failed: " + err.message;
  } finally {
    button.disabled = false;
  }
});
const exportButton = document.getElementById("export");

// Only allow export when there is a ranking on screen
button.addEventListener("click", () => (exportButton.disabled = true));
new MutationObserver(() => (exportButton.disabled = !rows.children.length))
  .observe(rows, { childList: true });

exportButton.addEventListener("click", async () => {
  document.getElementById("report-info").textContent =
    "Exported " + new Date().toLocaleString() +
    ". Scores measure repository health, not a person's skill.";
  try {
    const saved = await window.stethoscope.exportPdf();
    statusText.textContent = saved ? "PDF saved" : "Export cancelled";
  } catch (err) {
    statusText.textContent = "Export failed: " + err.message;
  }
});
// A repo sent by the extension is added to the box, not scanned automatically
window.stethoscope.onOpenRepo((repo) => {
  const box = document.getElementById("links");
  const lines = box.value.split("\n").filter((l) => l.trim());
  if (!lines.includes(repo)) lines.push(repo);
  box.value = lines.join("\n");
});