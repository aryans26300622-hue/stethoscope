const button = document.getElementById("scan");
const statusText = document.getElementById("status");
const rows = document.getElementById("rows");

// The failed checks, so every score comes with its reasons
function notes(result) {
  if (result.error) return result.error;
  const failed = result.checks.filter((c) => !c.pass).map((c) => c.check);
  const text = failed.length ? "Failed: " + failed.join(", ") : "All checks passed";
  return result.incomplete ? text + " (incomplete scan)" : text;
}

button.addEventListener("click", async () => {
  const lines = document.getElementById("links").value.split("\n").filter((l) => l.trim());
  if (!lines.length) return;

  button.disabled = true;
  statusText.textContent = "Scanning...";
  rows.replaceChildren();

  try {
    const results = await window.stethoscope.scan(lines);
    for (const result of results) {
      const row = rows.insertRow();
      for (const value of [result.name, result.score ?? "-", notes(result)]) {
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