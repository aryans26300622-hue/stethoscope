const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const { scanMany } = require("../../packages/core/batch");

function createWindow() {
  const win = new BrowserWindow({
    width: 900,
    height: 650,
    webPreferences: { preload: path.join(__dirname, "preload.js") },
  });
  win.loadFile("index.html");
}

// ⭐ The window asks, the main process does the scanning
ipcMain.handle("scan", (event, lines, token) => scanMany(lines, { token }));

app.whenReady().then(createWindow);
app.on("window-all-closed", () => app.quit());