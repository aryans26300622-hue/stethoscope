const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const path = require("path");
const fs = require("fs");
const { scanMany } = require("../../packages/core/batch");
const { addToHistory } = require("../../packages/core/history");
const { parseLink } = require("../../packages/core/link");

let win = null;

function createWindow() {
  win = new BrowserWindow({
    width: 900,
    height: 650,
    webPreferences: { preload: path.join(__dirname, "preload.js") },
  });
  win.loadFile("index.html");
  win.webContents.once("did-finish-load", () => openFromArgs(process.argv));
}

// ⭐ Look for a repohealth:// link and pass the repo to the window
function openFromArgs(args) {
  const repo = args.map(parseLink).find(Boolean);
  if (repo) win.webContents.send("open-repo", repo);
}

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

// ⭐ Only one copy of the app: a second launch hands its link to the first
const isFirst = app.requestSingleInstanceLock();
if (!isFirst) app.quit();

app.on("second-instance", (event, args) => {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.focus();
  openFromArgs(args);
});

app.whenReady().then(() => {
  if (!isFirst) return;
  // Tells Windows that this app opens repohealth:// links
  app.setAsDefaultProtocolClient("repohealth", process.execPath, [__dirname]);
  createWindow();
});

app.on("window-all-closed", () => app.quit());