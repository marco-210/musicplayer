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

  // Demo playback simulation state
  private static demoInterval: any = null;
  private static demoState = {
    currentTrackIndex: 0,
    isPlaying: false,
    progressMs: 0,
    durationMs: 242000,
  };

  static subscribe(callback: PlayerStateCallback): () => void {
    this.listeners.add(callback);
    this.emitCurrentState();
    return () => {
      this.listeners.delete(callback);
    };
  }

  private static emitCurrentState() {
    const currentTrack = MOCK_TRACKS[this.demoState.currentTrackIndex] || null;
    const payload = {
      currentTrack,
      isPlaying: this.demoState.isPlaying,
      progressMs: this.demoState.progressMs,
      durationMs: currentTrack ? currentTrack.duration_ms : this.demoState.durationMs,
    };
    this.listeners.forEach((cb) => cb(payload));
  }

  static async init(): Promise<void> {
    if (this.player || this.isConnected) return;

    if (SpotifyAuthService.isDemoMode() || !SpotifyAuthService.getAccessToken()) {
      this.initDemoPlayback();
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
        getOAuthToken: (cb: (token: string) => void) => {
          const token = SpotifyAuthService.getAccessToken();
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
        if (!state) return;

        const track = state.track_window.current_track;
        const currentTrack: SpotifyTrack = {
          id: track.id,
          name: track.name,
          uri: track.uri,
          duration_ms: track.duration_ms,
          artists: track.artists.map((a: any) => ({ id: a.uri, name: a.name })),
          album: {
            id: track.album.uri,
            name: track.album.name,
            images: track.album.images.map((i: any) => ({ url: i.url })),
          },
        };

        this.demoState.isPlaying = !state.paused;
        this.demoState.progressMs = state.position;
        this.demoState.durationMs = state.duration;

        this.listeners.forEach((cb) =>
          cb({
            currentTrack,
            isPlaying: !state.paused,
            progressMs: state.position,
            durationMs: state.duration,
          })
        );
      });

      this.player.addListener('initialization_error', (e: any) => console.error(e));
      this.player.addListener('authentication_error', (e: any) => console.error(e));
      this.player.addListener('account_error', (e: any) => console.error(e));

      this.player.connect();
    } catch (e) {
      console.warn('Falling back to demo player:', e);
      this.initDemoPlayback();
    }
  }

  private static initDemoPlayback() {
    if (this.demoInterval) return;

    this.demoState.currentTrackIndex = 0;
    this.demoState.durationMs = MOCK_TRACKS[0].duration_ms;
    this.demoState.progressMs = 34000;
    this.emitCurrentState();

    this.demoInterval = setInterval(() => {
      if (this.demoState.isPlaying) {
        this.demoState.progressMs += 1000;
        if (this.demoState.progressMs >= this.demoState.durationMs) {
          this.next();
        } else {
          this.emitCurrentState();
        }
      }
    }, 1000);
  }

  static async togglePlay(): Promise<void> {
    if (this.player && this.isConnected) {
      await this.player.togglePlay();
      return;
    }
    this.demoState.isPlaying = !this.demoState.isPlaying;
    this.emitCurrentState();
  }

  static async pause(): Promise<void> {
    if (this.player && this.isConnected) {
      await this.player.pause();
      return;
    }
    this.demoState.isPlaying = false;
    this.emitCurrentState();
  }

  static async resume(): Promise<void> {
    if (this.player && this.isConnected) {
      await this.player.resume();
      return;
    }
    this.demoState.isPlaying = true;
    this.emitCurrentState();
  }

  static async seek(positionMs: number): Promise<void> {
    if (this.player && this.isConnected) {
      await this.player.seek(positionMs);
      return;
    }
    this.demoState.progressMs = Math.max(0, Math.min(positionMs, this.demoState.durationMs));
    this.emitCurrentState();
  }

  static async setVolume(volume: number): Promise<void> {
    if (this.player && this.isConnected) {
      await this.player.setVolume(volume);
    }
  }

  static async next(): Promise<void> {
    if (this.player && this.isConnected) {
      await this.player.nextTrack();
      return;
    }
    this.demoState.currentTrackIndex = (this.demoState.currentTrackIndex + 1) % MOCK_TRACKS.length;
    this.demoState.progressMs = 0;
    this.demoState.durationMs = MOCK_TRACKS[this.demoState.currentTrackIndex].duration_ms;
    this.emitCurrentState();
  }

  static async previous(): Promise<void> {
    if (this.player && this.isConnected) {
      await this.player.previousTrack();
      return;
    }
    if (this.demoState.progressMs > 3000) {
      this.demoState.progressMs = 0;
    } else {
      this.demoState.currentTrackIndex =
        (this.demoState.currentTrackIndex - 1 + MOCK_TRACKS.length) % MOCK_TRACKS.length;
      this.demoState.progressMs = 0;
      this.demoState.durationMs = MOCK_TRACKS[this.demoState.currentTrackIndex].duration_ms;
    }
    this.emitCurrentState();
  }

  static async playTrack(track: SpotifyTrack): Promise<void> {
    const token = SpotifyAuthService.getAccessToken();
    if (this.deviceId && token && !SpotifyAuthService.isDemoMode()) {
      try {
        await fetch(`https://api.spotify.com/v1/me/player/play?device_id=${this.deviceId}`, {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ uris: [track.uri] }),
        });
        return;
      } catch (e) {
        console.error('Failed to trigger play on device:', e);
      }
    }

    // Demo fallback
    const idx = MOCK_TRACKS.findIndex((t) => t.id === track.id);
    if (idx !== -1) {
      this.demoState.currentTrackIndex = idx;
    }
    this.demoState.isPlaying = true;
    this.demoState.progressMs = 0;
    this.demoState.durationMs = track.duration_ms;
    this.emitCurrentState();
  }
}
