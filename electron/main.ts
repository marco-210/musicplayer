import { app, BrowserWindow, ipcMain, shell } from 'electron';
import path from 'path';
import http from 'http';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow: BrowserWindow | null = null;
let authServer: http.Server | null = null;

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

function createAuthServer() {
  if (authServer) return;

  authServer = http.createServer((req, res) => {
    try {
      const reqUrl = new URL(req.url || '', `http://${req.headers.host}`);
      if (reqUrl.pathname === '/callback') {
        const code = reqUrl.searchParams.get('code');
        const error = reqUrl.searchParams.get('error');

        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>Spotify Login - Apple Music Glass</title>
              <style>
                body {
                  margin: 0;
                  height: 100vh;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  background: #0D0D11;
                  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif;
                  color: white;
                  text-align: center;
                }
                .card {
                  background: rgba(30, 30, 40, 0.7);
                  padding: 40px;
                  border-radius: 24px;
                  border: 1px solid rgba(255, 255, 255, 0.15);
                  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
                  max-width: 400px;
                }
                h2 { margin: 0 0 12px 0; color: #FA2D55; font-size: 24px; }
                p { color: rgba(255, 255, 255, 0.7); font-size: 14px; line-height: 1.5; }
              </style>
            </head>
            <body>
              <div class="card">
                <h2>${error ? 'Authentication Error' : 'Connected to Spotify'}</h2>
                <p>${error ? error : 'You have successfully logged in! You can now close this tab and return to Apple Music Glass.'}</p>
              </div>
              <script>
                setTimeout(() => window.close(), 1500);
              </script>
            </body>
          </html>
        `);

        if (code && mainWindow) {
          mainWindow.webContents.send('spotify-oauth-code', code);
          if (mainWindow.isMinimized()) mainWindow.restore();
          mainWindow.focus();
        }
      }
    } catch (e) {
      console.error('Error handling auth callback:', e);
    }
  });

  authServer.listen(8888, '127.0.0.1', () => {
    console.log('Spotify Auth loopback server listening on http://127.0.0.1:8888/callback');
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1240,
    height: 820,
    minWidth: 920,
    minHeight: 640,
    backgroundColor: '#00000000',
    transparent: process.platform === 'darwin',
    vibrancy: 'under-window',
    visualEffectState: 'active',
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 18, y: 18 },
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: true,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createAuthServer();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (authServer) {
    authServer.close();
    authServer = null;
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

ipcMain.handle('open-external-url', async (_, url: string) => {
  await shell.openExternal(url);
});
