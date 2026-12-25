const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const { scanMany } = require("../../packages/core/batch");
const { addToHistory } = require("../../packages/core/history");

function createWindow() {
  const win = new BrowserWindow({
    width: 900,
    height: 650,
    webPreferences: { preload: path.join(__dirname, "preload.js") },
  });
  win.loadFile("index.html");
}

// ⭐ The window asks, the main process does the scanning
ipcMain.handle("scan", async (event, lines, token) => {
  const results = await scanMany(lines, { token });
  const file = path.join(app.getPath("userData"), "history.json");
  return addToHistory(file, results);
});

app.whenReady().then(createWindow);
app.on("window-all-closed", () => app.quit());