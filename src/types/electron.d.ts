export interface ElectronAPI {
  platform: string;
  openExternal: (url: string) => Promise<void>;
  openAuthWindow: (url: string) => Promise<void>;
  onSpotifyAuthCode: (callback: (code: string) => void) => () => void;
  onSpotifyAuthError?: (callback: (error: string) => void) => () => void;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
    onSpotifyWebPlaybackSDKReady?: () => void;
    Spotify?: any;
  }
}
