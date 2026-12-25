const { contextBridge, ipcRenderer } = require("electron");

// ⭐ The only thing the page is allowed to call
contextBridge.exposeInMainWorld("stethoscope", {
  exportPdf: () => ipcRenderer.invoke("export-pdf"),
  scan: (lines, token) => ipcRenderer.invoke("scan", lines, token),
  onOpenRepo: (callback) => ipcRenderer.on("open-repo", (event, repo) => callback(repo)),
});