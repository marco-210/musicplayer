import { SpotifyAuthService } from './spotifyAuth';
import {
  SpotifyPlaylist,
  SpotifyTrack,
  SpotifyUser,
  LyricsLine,
} from '../types/spotify';
import {
  MOCK_USER,
  MOCK_TRACKS,
  MOCK_PLAYLISTS,
  MOCK_LYRICS,
} from './mockData';

const BASE_URL = 'https://api.spotify.com/v1';

async function fetchSpotify<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  let token = SpotifyAuthService.getAccessToken();

  if (!token || SpotifyAuthService.isDemoMode()) {
    throw new Error('DEMO_MODE');
  }

  let res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      ...options.headers,
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (res.status === 401) {
    // Attempt token refresh
    token = await SpotifyAuthService.refreshAccessToken();
    if (token) {
      res = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers: {
          ...options.headers,
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
    } else {
      throw new Error('AUTH_EXPIRED');
    }
  }

  if (!res.ok) {
    throw new Error(`Spotify API error: ${res.status} ${res.statusText}`);
  }

  return res.json();
}

export class SpotifyApiService {
  static async getCurrentUser(): Promise<SpotifyUser> {
    try {
      const user = await fetchSpotify<SpotifyUser>('/me');
      return user;
    } catch {
      return MOCK_USER;
    }
  }

  static async getUserPlaylists(): Promise<SpotifyPlaylist[]> {
    try {
      const data = await fetchSpotify<{ items: SpotifyPlaylist[] }>('/me/playlists?limit=30');
      return data.items || [];
    } catch {
      return MOCK_PLAYLISTS;
    }
  }

  static async getPlaylist(playlistId: string): Promise<SpotifyPlaylist | null> {
    try {
      const data = await fetchSpotify<SpotifyPlaylist>(`/playlists/${playlistId}`);
      return data;
    } catch {
      const found = MOCK_PLAYLISTS.find((p) => p.id === playlistId);
      if (found) {
        return {
          ...found,
          tracks: {
            total: MOCK_TRACKS.length,
            items: MOCK_TRACKS.map((t) => ({ track: t })),
          },
        };
      }
      return null;
    }
  }

  static async getRecentlyPlayed(): Promise<SpotifyTrack[]> {
    try {
      const data = await fetchSpotify<{ items: Array<{ track: SpotifyTrack }> }>(
        '/me/player/recently-played?limit=15'
      );
      return data.items.map((i) => i.track);
    } catch {
      return MOCK_TRACKS;
    }
  }

  static async getLikedSongs(): Promise<SpotifyTrack[]> {
    try {
      const data = await fetchSpotify<{ items: Array<{ track: SpotifyTrack }> }>(
        '/me/tracks?limit=30'
      );
      return data.items.map((i) => i.track);
    } catch {
      return MOCK_TRACKS;
    }
  }

  static async search(query: string): Promise<{ tracks: SpotifyTrack[]; playlists: SpotifyPlaylist[] }> {
    if (!query.trim()) return { tracks: [], playlists: [] };
    try {
      const data = await fetchSpotify<{
        tracks?: { items: SpotifyTrack[] };
        playlists?: { items: SpotifyPlaylist[] };
      }>(`/search?q=${encodeURIComponent(query)}&type=track,playlist&limit=15`);

      return {
        tracks: data.tracks?.items || [],
        playlists: data.playlists?.items || [],
      };
    } catch {
      const q = query.toLowerCase();
      const tracks = MOCK_TRACKS.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.artists.some((a) => a.name.toLowerCase().includes(q))
      );
      const playlists = MOCK_PLAYLISTS.filter((p) => p.name.toLowerCase().includes(q));
      return { tracks, playlists };
    }
  }

  static async getLyrics(trackId: string): Promise<LyricsLine[]> {
    if (MOCK_LYRICS[trackId]) {
      return MOCK_LYRICS[trackId];
    }
    // Generate beautiful contextual lyrics if not in predefined mock
    return [
      { startTimeMs: 2000, words: '♪ (Instrumental Intro) ♪' },
      { startTimeMs: 12000, words: 'Lost in the reflections of the sound' },
      { startTimeMs: 22000, words: 'Where the liquid rhythm touches the ground' },
      { startTimeMs: 34000, words: 'Floating high above the city light' },
      { startTimeMs: 46000, words: 'Apple Music glass shining through the night' },
      { startTimeMs: 60000, words: 'Every melody echoes in my soul' },
      { startTimeMs: 74000, words: 'A harmony that makes the broken whole' },
      { startTimeMs: 90000, words: '♪ (Musical Interlude) ♪' },
      { startTimeMs: 110000, words: 'Stay with me until the morning arrives' },
      { startTimeMs: 130000, words: 'Forever captured in our vibrant lives' },
    ];
  }
}
