import { SpotifyAuthService } from './spotifyAuth';
import { SpotifyTrack } from '../types/spotify';
import { MOCK_TRACKS } from './mockData';

export type PlayerStateCallback = (state: {
  currentTrack: SpotifyTrack | null;
  isPlaying: boolean;
  progressMs: number;
  durationMs: number;
}) => void;

export class SpotifyPlayerService {
  private static player: any = null;
  private static deviceId: string | null = null;
  private static isConnected = false;
  private static listeners: Set<PlayerStateCallback> = new Set();
  private static lastTrack: SpotifyTrack | null = null;

  // Unified playback state
  private static currentTrack: SpotifyTrack | null = MOCK_TRACKS[0];
  private static isPlaying = false;
  private static progressMs = 34000;
  private static durationMs = MOCK_TRACKS[0].duration_ms;
  private static currentQueue: SpotifyTrack[] = [...MOCK_TRACKS];

  // Simulation interval for fallback / demo playback
  private static demoInterval: any = null;

  static subscribe(callback: PlayerStateCallback): () => void {
    this.listeners.add(callback);
    this.emitCurrentState();
    return () => {
      this.listeners.delete(callback);
    };
  }

  private static emitCurrentState() {
    const payload = {
      currentTrack: this.currentTrack,
      isPlaying: this.isPlaying,
      progressMs: this.progressMs,
      durationMs: this.currentTrack ? this.currentTrack.duration_ms : this.durationMs,
    };
    this.listeners.forEach((cb) => cb(payload));
  }

  static async init(): Promise<void> {
    if (this.player || this.isConnected) return;

    if (SpotifyAuthService.isDemoMode() || !SpotifyAuthService.isAuthenticated()) {
      this.initPlaybackTicker();
      return;
    }

    if (!window.Spotify) {
      window.onSpotifyWebPlaybackSDKReady = () => {
        this.setupRealPlayer();
      };
      return;
    }

    this.setupRealPlayer();
  }

  private static setupRealPlayer() {
    try {
      this.player = new window.Spotify.Player({
        name: 'Apple Music Glass',
        getOAuthToken: async (cb: (token: string) => void) => {
          const token = await SpotifyAuthService.getOrRefreshAccessToken();
          if (token) cb(token);
        },
        volume: 0.8,
      });

      this.player.addListener('ready', ({ device_id }: { device_id: string }) => {
        this.deviceId = device_id;
        this.isConnected = true;
        console.log('Spotify Web Playback SDK ready with device:', device_id);
      });

      this.player.addListener('not_ready', ({ device_id }: { device_id: string }) => {
        console.warn('Spotify device offline:', device_id);
        this.isConnected = false;
      });

      this.player.addListener('player_state_changed', (state: any) => {
        if (!state || !state.track_window?.current_track) return;

        const track = state.track_window.current_track;
        if (!this.lastTrack || this.lastTrack.id !== track.id) {
          this.lastTrack = {
            id: track.id,
            name: track.name,
            uri: track.uri,
            duration_ms: track.duration_ms,
            artists: track.artists ? track.artists.map((a: any) => ({ id: a.uri, name: a.name })) : [],
            album: {
              id: track.album?.uri || '',
              name: track.album?.name || '',
              images: track.album?.images ? track.album.images.map((i: any) => ({ url: i.url })) : [],
            },
          };
        }

        this.currentTrack = this.lastTrack;
        this.isPlaying = !state.paused;
        this.progressMs = state.position;
        this.durationMs = state.duration;
        this.emitCurrentState();
      });

      this.player.addListener('initialization_error', (e: any) => console.error('Init error:', e));
      this.player.addListener('authentication_error', (e: any) => console.error('Auth error:', e));
      this.player.addListener('account_error', (e: any) => console.error('Account error:', e));

      this.player.connect();
    } catch (e) {
      console.warn('Falling back to simulated playback:', e);
    }

    this.initPlaybackTicker();
  }

  private static initPlaybackTicker() {
    if (this.demoInterval) return;

    this.emitCurrentState();

    this.demoInterval = setInterval(() => {
      // If playing in simulated mode (no live SDK active playback)
      if (this.isPlaying && (!this.player || !this.isConnected)) {
        this.progressMs += 1000;
        if (this.progressMs >= this.durationMs) {
          this.next();
        } else {
          this.emitCurrentState();
        }
      }
    }, 1000);
  }

  static async togglePlay(): Promise<void> {
    if (this.player && this.isConnected) {
      try {
        await this.player.togglePlay();
        return;
      } catch {}
    }
    this.isPlaying = !this.isPlaying;
    this.emitCurrentState();
  }

  static async pause(): Promise<void> {
    if (this.player && this.isConnected) {
      try {
        await this.player.pause();
        return;
      } catch {}
    }
    this.isPlaying = false;
    this.emitCurrentState();
  }

  static async resume(): Promise<void> {
    if (this.player && this.isConnected) {
      try {
        await this.player.resume();
        return;
      } catch {}
    }
    this.isPlaying = true;
    this.emitCurrentState();
  }

  static async seek(positionMs: number): Promise<void> {
    if (this.player && this.isConnected) {
      try {
        await this.player.seek(positionMs);
        return;
      } catch {}
    }
    this.progressMs = Math.max(0, Math.min(positionMs, this.durationMs));
    this.emitCurrentState();
  }

  static async setVolume(volume: number): Promise<void> {
    if (this.player && this.isConnected) {
      try {
        await this.player.setVolume(volume);
      } catch {}
    }
  }

  static setQueue(tracks: SpotifyTrack[]): void {
    if (tracks && tracks.length > 0) {
      this.currentQueue = tracks;
    }
  }

  static async next(queue?: SpotifyTrack[]): Promise<void> {
    if (this.player && this.isConnected) {
      try {
        await this.player.nextTrack();
        return;
      } catch {}
    }
    const pool = queue && queue.length > 0 ? queue : this.currentQueue.length > 0 ? this.currentQueue : MOCK_TRACKS;
    const currentIdx = pool.findIndex((t) => t.id === this.currentTrack?.id);
    const nextIdx = currentIdx === -1 ? 0 : (currentIdx + 1) % pool.length;
    this.currentTrack = pool[nextIdx];
    this.progressMs = 0;
    this.durationMs = this.currentTrack.duration_ms;
    this.emitCurrentState();
  }

  static async previous(queue?: SpotifyTrack[]): Promise<void> {
    if (this.player && this.isConnected) {
      try {
        await this.player.previousTrack();
        return;
      } catch {}
    }
    if (this.progressMs > 3000) {
      this.progressMs = 0;
    } else {
      const pool = queue && queue.length > 0 ? queue : this.currentQueue.length > 0 ? this.currentQueue : MOCK_TRACKS;
      const currentIdx = pool.findIndex((t) => t.id === this.currentTrack?.id);
      const prevIdx = currentIdx === -1 ? 0 : (currentIdx - 1 + pool.length) % pool.length;
      this.currentTrack = pool[prevIdx];
      this.progressMs = 0;
      this.durationMs = this.currentTrack.duration_ms;
    }
    this.emitCurrentState();
  }

  static async playTrack(track: SpotifyTrack, queueContext?: SpotifyTrack[]): Promise<void> {
    this.currentTrack = track;
    this.durationMs = track.duration_ms;
    this.progressMs = 0;
    this.isPlaying = true;

    if (queueContext && queueContext.length > 0) {
      this.currentQueue = queueContext;
    }

    const token = await SpotifyAuthService.getOrRefreshAccessToken();
    if (this.deviceId && token && !SpotifyAuthService.isDemoMode()) {
      try {
        const res = await fetch(`https://api.spotify.com/v1/me/player/play?device_id=${this.deviceId}`, {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ uris: [track.uri] }),
        });
        if (res.ok || res.status === 204) {
          this.emitCurrentState();
          return;
        }
      } catch (e) {
        console.warn('Real Spotify play request failed, falling back to simulated playback:', e);
      }
    }

    // Simulated / fallback playback
    this.emitCurrentState();
  }
}
