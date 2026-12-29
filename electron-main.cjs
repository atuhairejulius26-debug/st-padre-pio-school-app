"use strict";

const path = require("node:path");
const fs = require("node:fs");
const { app, BrowserWindow, Menu, ipcMain } = require("electron");

let mainWin = null;

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (mainWin) {
      if (mainWin.isMinimized()) mainWin.restore();
      mainWin.focus();
    }
  });
}

function getDataFilePath() {
  const portableDir = process.env.PORTABLE_EXECUTABLE_DIR;
  if (portableDir) {
    const dataDir = path.join(portableDir, "StPadrePioData");
    try {
      fs.mkdirSync(dataDir, { recursive: true });
      fs.accessSync(dataDir, fs.constants.W_OK);
      return path.join(dataDir, "st-padre-pio-db.json");
    } catch {
      // Fallback to userData if Desktop/portable folder is read-only
    }
  }
  const userDir = app.getPath("userData");
  fs.mkdirSync(userDir, { recursive: true });
  return path.join(userDir, "st-padre-pio-db.json");
}

ipcMain.handle("db:load", async () => {
  try {
    const file = getDataFilePath();
    if (fs.existsSync(file)) {
      return JSON.parse(fs.readFileSync(file, "utf8"));
    }
  } catch {
    // Return null if not yet created
  }
  return null;
});

ipcMain.handle("db:save", async (_event, data) => {
  try {
    const file = getDataFilePath();
    const tmp = `${file}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2), "utf8");
    fs.renameSync(tmp, file);
    return true;
  } catch {
    return false;
  }
});

function createWindow() {
  Menu.setApplicationMenu(null);

  const iconCandidates = [
    path.join(__dirname, "public", "school-badge.ico"),
    path.join(__dirname, "public", "icon-512.png"),
    path.join(__dirname, "dist", "school-badge.ico"),
    path.join(__dirname, "dist", "icon-512.png"),
  ];
  const iconPath = iconCandidates.find((p) => fs.existsSync(p));

  mainWin = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 380,
    minHeight: 600,
    title: "St. Padre Pio Secondary School — Management System",
    icon: iconPath,
    backgroundColor: "#0f172a",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "electron-preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      devTools: false,
    },
  });

  mainWin.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  mainWin.webContents.on("will-navigate", (event) => {
    event.preventDefault();
  });

  mainWin.loadFile(path.join(__dirname, "dist", "index.html"));

  mainWin.on("closed", () => {
    mainWin = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
