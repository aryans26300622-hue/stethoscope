// Turns repohealth://open?repo=owner/name into "owner/name"
function parseLink(text) {
  try {
    const url = new URL(text);
    if (url.protocol !== "repohealth:") return null;
    const repo = url.searchParams.get("repo") ?? "";
    return /^[\w-]+\/[\w.-]+$/.test(repo) ? repo : null; // ⭐ any website can send a link, so check it
  } catch {
    return null;
  }
}

module.exports = { parseLink };