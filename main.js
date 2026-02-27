const { app, BrowserWindow } = require("electron");

function createWindow() {
    const win = new BrowserWindow({
        width: 1000,        // largeur initiale
        height: 700,        // hauteur initiale
        resizable: true,    // tu peux redimensionner
        webPreferences: {
          nodeIntegration: true,
          contextIsolation: false
        }
      });

  win.loadFile("index.html");
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});