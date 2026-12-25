const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const path = require("path");
const fs = require("fs");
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
ipcMain.handle("export-pdf", async (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  const { canceled, filePath } = await dialog.showSaveDialog(win, {
    defaultPath: "stethoscope-report.pdf",
    filters: [{ name: "PDF", extensions: ["pdf"] }],
  });
  if (canceled) return false;
  const pdf = await win.webContents.printToPDF({ pageSize: "A4" });
  fs.writeFileSync(filePath, pdf);
  return true;
});

app.whenReady().then(createWindow);
app.on("window-all-closed", () => app.quit());