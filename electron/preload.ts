import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
  openExternal: (url: string) => ipcRenderer.invoke('open-external-url', url),
  onSpotifyAuthCode: (callback: (code: string) => void) => {
    const handler = (_: any, code: string) => callback(code);
    ipcRenderer.on('spotify-oauth-code', handler);
    return () => ipcRenderer.removeListener('spotify-oauth-code', handler);
  },
});
