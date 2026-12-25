const { contextBridge, ipcRenderer } = require("electron");

// ⭐ The only thing the page is allowed to call
contextBridge.exposeInMainWorld("stethoscope", {
  scan: (lines, token) => ipcRenderer.invoke("scan", lines, token),
});