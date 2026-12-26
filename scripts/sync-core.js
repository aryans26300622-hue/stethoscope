const fs = require("fs");
const path = require("path");

// ⭐ Chrome can only load files inside the extension folder, so copy the shared checks in
const from = path.join(__dirname, "..", "packages", "core", "checks.js");
const to = path.join(__dirname, "..", "apps", "extension", "checks.js");
fs.copyFileSync(from, to);
console.log("Copied checks.js into the extension");