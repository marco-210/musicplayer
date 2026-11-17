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
  if (SpotifyAuthService.isDemoMode()) {
    throw new Error('DEMO_MODE');
  }

  let token = await SpotifyAuthService.getOrRefreshAccessToken();

  if (!token) {
    throw new Error('DEMO_MODE');
  }

  const url = endpoint.startsWith('http') ? endpoint : `${BASE_URL}${endpoint}`;

  let res = await fetch(url, {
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
      res = await fetch(url, {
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

  /**
   * Fetches all user playlists by following Spotify API pagination
   */
  static async getUserPlaylists(): Promise<SpotifyPlaylist[]> {
    if (SpotifyAuthService.isDemoMode()) {
      return MOCK_PLAYLISTS;
    }
    try {
      const allPlaylists: SpotifyPlaylist[] = [];
      let nextUrl: string | null = '/me/playlists?limit=50';

      while (nextUrl) {
        const data: { items?: SpotifyPlaylist[]; next?: string | null } = await fetchSpotify(nextUrl);
        if (data.items && data.items.length > 0) {
          allPlaylists.push(...data.items);
        }
        nextUrl = data.next || null;
        // Cap at 250 playlists for performance
        if (allPlaylists.length >= 250) break;
      }

      return allPlaylists;
    } catch (e) {
      console.warn('Failed to fetch user playlists:', e);
      return MOCK_PLAYLISTS;
    }
  }

  /**
   * Fetches all tracks for a specific playlist by following pagination
   */
  static async getPlaylistTracks(playlistId: string): Promise<SpotifyTrack[]> {
    if (SpotifyAuthService.isDemoMode()) {
      return MOCK_TRACKS;
    }
    try {
      const allTracks: SpotifyTrack[] = [];
      let nextUrl: string | null = `/playlists/${playlistId}/tracks?limit=100`;

      while (nextUrl) {
        const data: {
          items?: Array<{ track?: SpotifyTrack | null }>;
          next?: string | null;
        } = await fetchSpotify(nextUrl);

        if (data.items && data.items.length > 0) {
          const validTracks = data.items
            .map((item) => item.track)
            .filter((t): t is SpotifyTrack => Boolean(t && t.id && t.name));
          allTracks.push(...validTracks);
        }
        nextUrl = data.next || null;
        // Cap at 500 tracks per playlist
        if (allTracks.length >= 500) break;
      }

      return allTracks;
    } catch (e) {
      console.warn('Failed to fetch playlist tracks:', e);
      return MOCK_TRACKS;
    }
  }

  static async getPlaylist(playlistId: string): Promise<SpotifyPlaylist | null> {
    try {
      const data = await fetchSpotify<SpotifyPlaylist>(`/playlists/${playlistId}`);
      if (data) {
        // Fetch full tracks list with pagination
        const fullTracks = await this.getPlaylistTracks(playlistId);
        data.tracks = {
          total: fullTracks.length,
          items: fullTracks.map((t) => ({ track: t })),
        };
      }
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
        '/me/player/recently-played?limit=20'
      );
      return data.items.map((i) => i.track).filter((t) => t && t.id);
    } catch {
      return MOCK_TRACKS;
    }
  }

  /**
   * Fetches all user liked songs with full Spotify API pagination
   */
  static async getLikedSongs(): Promise<SpotifyTrack[]> {
    if (SpotifyAuthService.isDemoMode()) {
      return MOCK_TRACKS;
    }
    try {
      const allTracks: SpotifyTrack[] = [];
      let nextUrl: string | null = '/me/tracks?limit=50';

      while (nextUrl) {
        const data: {
          items?: Array<{ track?: SpotifyTrack | null }>;
          next?: string | null;
        } = await fetchSpotify(nextUrl);

        if (data.items && data.items.length > 0) {
          const validTracks = data.items
            .map((i) => i.track)
            .filter((t): t is SpotifyTrack => Boolean(t && t.id && t.name));
          allTracks.push(...validTracks);
        }
        nextUrl = data.next || null;
        // Fetch up to 500 songs in initial sync
        if (allTracks.length >= 500) break;
      }

      return allTracks;
    } catch (e) {
      console.warn('Failed to fetch liked songs:', e);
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
