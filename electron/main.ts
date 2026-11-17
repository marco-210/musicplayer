import { app, BrowserWindow, ipcMain, shell } from 'electron';
import path from 'path';
import http from 'http';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow: BrowserWindow | null = null;
let authServer: http.Server | null = null;
let lastHandledCode = '';
let lastHandledTime = 0;

function sendAuthCode(code: string) {
  const now = Date.now();
  if (code === lastHandledCode && now - lastHandledTime < 10000) {
    return;
  }
  lastHandledCode = code;
  lastHandledTime = now;
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('spotify-oauth-code', code);
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
}

function sendAuthError(error: string) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('spotify-oauth-error', error);
  }
}

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

function createAuthServer() {
  if (authServer) return;

  authServer = http.createServer((req, res) => {
    try {
      const reqUrl = new URL(req.url || '', 'http://127.0.0.1:8888');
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
                  background: rgba(30, 30, 42, 0.85);
                  padding: 40px;
                  border-radius: 24px;
                  border: 1px solid rgba(255, 255, 255, 0.15);
                  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
                  max-width: 420px;
                }
                h2 { margin: 0 0 12px 0; color: #FA2D55; font-size: 24px; }
                p { color: rgba(255, 255, 255, 0.7); font-size: 14px; line-height: 1.5; }
                .success-badge {
                  display: inline-block;
                  margin-bottom: 16px;
                  padding: 6px 14px;
                  border-radius: 20px;
                  background: rgba(29, 185, 84, 0.2);
                  color: #1DB954;
                  font-weight: 600;
                  font-size: 13px;
                  border: 1px solid rgba(29, 185, 84, 0.4);
                }
              </style>
            </head>
            <body>
              <div class="card">
                <div class="success-badge">${error ? 'Notice' : 'Authorization Approved'}</div>
                <h2>${error ? 'Authentication Notice' : 'Connected to Spotify'}</h2>
                <p>${error ? error : 'Spotify permissions granted successfully! Returning to Apple Music Glass...'}</p>
              </div>
              <script>
                setTimeout(() => window.close(), 1200);
              </script>
            </body>
          </html>
        `);

        if (code) {
          sendAuthCode(code);
        } else if (error) {
          sendAuthError(error);
        }
      } else {
        res.writeHead(404);
        res.end('Not Found');
      }
    } catch (e) {
      console.error('Error handling auth callback:', e);
    }
  });

  authServer.on('error', (err: any) => {
    console.warn('Spotify Auth loopback server notice:', err.message);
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

ipcMain.handle('open-spotify-auth-window', async (_, authUrl: string) => {
  let authCompleted = false;

  const authWin = new BrowserWindow({
    width: 580,
    height: 740,
    parent: mainWindow || undefined,
    modal: true,
    title: 'Spotify Authorization',
    backgroundColor: '#121218',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  // Use a modern browser User Agent so Spotify permits authentication
  authWin.webContents.setUserAgent(
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
  );

  authWin.webContents.setWindowOpenHandler(() => ({ action: 'allow' }));

  const checkRedirect = (targetUrl: string) => {
    try {
      const parsed = new URL(targetUrl);
      if (parsed.pathname === '/callback') {
        const code = parsed.searchParams.get('code');
        const error = parsed.searchParams.get('error');

        if (code) {
          authCompleted = true;
          sendAuthCode(code);
        } else if (error) {
          authCompleted = true;
          sendAuthError(error);
        }

        setTimeout(() => {
          if (!authWin.isDestroyed()) authWin.close();
        }, 600);
      }
    } catch {}
  };

  authWin.webContents.on('will-redirect', (_, url) => checkRedirect(url));
  authWin.webContents.on('will-navigate', (_, url) => checkRedirect(url));

  authWin.on('closed', () => {
    if (!authCompleted) {
      sendAuthError('Spotify login window was closed.');
    }
  });

  await authWin.loadURL(authUrl);
});
