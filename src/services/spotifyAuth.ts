const STORAGE_KEYS = {
  CLIENT_ID: 'apple_glass_spotify_client_id',
  ACCESS_TOKEN: 'apple_glass_spotify_access_token',
  REFRESH_TOKEN: 'apple_glass_spotify_refresh_token',
  EXPIRES_AT: 'apple_glass_spotify_expires_at',
  CODE_VERIFIER: 'apple_glass_spotify_code_verifier',
  DEMO_MODE: 'apple_glass_demo_mode',
};

const SPOTIFY_SCOPES = [
  'streaming',
  'user-read-email',
  'user-read-private',
  'user-read-playback-state',
  'user-modify-playback-state',
  'user-read-currently-playing',
  'user-read-recently-played',
  'user-top-read',
  'playlist-read-private',
  'playlist-read-collaborative',
  'user-library-read',
  'user-library-modify',
].join(' ');

// Generate PKCE code verifier and challenge
function generateRandomString(length: number): string {
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
  const values = crypto.getRandomValues(new Uint8Array(length));
  return values.reduce((acc, x) => acc + possible[x % possible.length], '');
}

async function sha256(plain: string): Promise<ArrayBuffer> {
  const encoder = new TextEncoder();
  const data = encoder.encode(plain);
  return crypto.subtle.digest('SHA-256', data);
}

function base64encode(input: ArrayBuffer): string {
  return btoa(String.fromCharCode(...new Uint8Array(input)))
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

export class SpotifyAuthService {
  private static getRedirectUri(): string {
    // If running in Electron, use local loopback server or origin
    if (window.electronAPI) {
      return 'http://127.0.0.1:8888/callback';
    }
    // Web or Capacitor
    return `${window.location.origin}/callback`;
  }

  static getClientId(): string {
    return localStorage.getItem(STORAGE_KEYS.CLIENT_ID) || import.meta.env.VITE_SPOTIFY_CLIENT_ID || '';
  }

  static setClientId(clientId: string): void {
    localStorage.setItem(STORAGE_KEYS.CLIENT_ID, clientId.trim());
  }

  static isDemoMode(): boolean {
    return localStorage.getItem(STORAGE_KEYS.DEMO_MODE) === 'true';
  }

  static setDemoMode(isDemo: boolean): void {
    localStorage.setItem(STORAGE_KEYS.DEMO_MODE, isDemo ? 'true' : 'false');
  }

  static getAccessToken(): string | null {
    if (this.isDemoMode()) return 'mock_token';
    const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    const expiresAt = Number(localStorage.getItem(STORAGE_KEYS.EXPIRES_AT) || 0);

    if (token && Date.now() < expiresAt) {
      return token;
    }
    return null;
  }

  static isAuthenticated(): boolean {
    if (this.isDemoMode()) return true;
    return !!this.getAccessToken();
  }

  static async initiateLogin(): Promise<void> {
    const clientId = this.getClientId();
    if (!clientId) {
      throw new Error('Spotify Client ID is not configured. Please open settings.');
    }

    const codeVerifier = generateRandomString(64);
    localStorage.setItem(STORAGE_KEYS.CODE_VERIFIER, codeVerifier);

    const hashed = await sha256(codeVerifier);
    const codeChallenge = base64encode(hashed);

    const redirectUri = this.getRedirectUri();
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: clientId,
      scope: SPOTIFY_SCOPES,
      code_challenge_method: 'S256',
      code_challenge: codeChallenge,
      redirect_uri: redirectUri,
    });

    const authUrl = `https://accounts.spotify.com/authorize?${params.toString()}`;

    if (window.electronAPI) {
      await window.electronAPI.openExternal(authUrl);
    } else {
      window.location.href = authUrl;
    }
  }

  static async handleAuthCode(code: string): Promise<boolean> {
    const clientId = this.getClientId();
    const codeVerifier = localStorage.getItem(STORAGE_KEYS.CODE_VERIFIER);
    const redirectUri = this.getRedirectUri();

    if (!clientId || !codeVerifier) {
      console.error('Missing clientId or codeVerifier');
      return false;
    }

    try {
      const response = await fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          client_id: clientId,
          grant_type: 'authorization_code',
          code,
          redirect_uri: redirectUri,
          code_verifier: codeVerifier,
        }),
      });

      const data = await response.json();
      if (data.access_token) {
        localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, data.access_token);
        if (data.refresh_token) {
          localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, data.refresh_token);
        }
        localStorage.setItem(
          STORAGE_KEYS.EXPIRES_AT,
          String(Date.now() + (data.expires_in - 60) * 1000)
        );
        localStorage.removeItem(STORAGE_KEYS.CODE_VERIFIER);
        this.setDemoMode(false);
        return true;
      }
      return false;
    } catch (err) {
      console.error('Failed to exchange auth code:', err);
      return false;
    }
  }

  static async refreshAccessToken(): Promise<string | null> {
    const clientId = this.getClientId();
    const refreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);

    if (!clientId || !refreshToken) return null;

    try {
      const response = await fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          client_id: clientId,
          grant_type: 'refresh_token',
          refresh_token: refreshToken,
        }),
      });

      const data = await response.json();
      if (data.access_token) {
        localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, data.access_token);
        if (data.refresh_token) {
          localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, data.refresh_token);
        }
        localStorage.setItem(
          STORAGE_KEYS.EXPIRES_AT,
          String(Date.now() + (data.expires_in - 60) * 1000)
        );
        return data.access_token;
      }
      return null;
    } catch (err) {
      console.error('Failed to refresh token:', err);
      return null;
    }
  }

  static logout(): void {
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.EXPIRES_AT);
    this.setDemoMode(false);
  }
}
