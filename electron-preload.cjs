"use strict";

const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("stPadrePioDesktop", {
  isDesktopApp: true,
  platform: process.platform,
  loadDatabase: () => ipcRenderer.invoke("db:load"),
  saveDatabase: (data) => ipcRenderer.invoke("db:save", data),
});
