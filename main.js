const { app, BrowserWindow } = require('electron');
function create() {
  const win = new BrowserWindow({
    width: 1600, height: 900, minWidth: 960, minHeight: 540,
    title: 'Hollowbrook', backgroundColor: '#0c0c0f', autoHideMenuBar: true,
    icon: __dirname + '/icon.ico',
    webPreferences: { contextIsolation: true, backgroundThrottling: false }
  });
  win.removeMenu();
  win.loadFile('index.html');
  // F11 toggles fullscreen
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
  });
}
app.whenReady().then(create);
app.on('window-all-closed', () => app.quit());
