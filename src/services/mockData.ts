import { SpotifyPlaylist, SpotifyTrack, SpotifyUser, LyricsLine } from '../types/spotify';

export const MOCK_USER: SpotifyUser = {
  id: 'marco_tang',
  display_name: 'Marco Tang',
  email: 'marcoattck@gmail.com',
  product: 'premium',
  images: [
    {
      url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    },
  ],
};

export const MOCK_TRACKS: SpotifyTrack[] = [
  {
    id: 'track-1',
    name: '抽 (Smoker)',
    uri: 'spotify:track:mock1',
    duration_ms: 242000,
    artists: [{ id: 'artist-1', name: 'MC 張天賦' }],
    album: {
      id: 'album-1',
      name: 'This is MC',
      images: [
        {
          url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80',
        },
      ],
    },
  },
  {
    id: 'track-2',
    name: 'Stay With Me (English Version)',
    uri: 'spotify:track:mock2',
    duration_ms: 228000,
    artists: [{ id: 'artist-2', name: 'Miki Matsubara' }],
    album: {
      id: 'album-2',
      name: 'Pocket Park',
      images: [
        {
          url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80',
        },
      ],
    },
  },
  {
    id: 'track-3',
    name: '懷念 past life',
    uri: 'spotify:track:mock3',
    duration_ms: 215000,
    artists: [{ id: 'artist-3', name: 'Gareth.T' }],
    album: {
      id: 'album-3',
      name: 'to be honest',
      images: [
        {
          url: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600&auto=format&fit=crop&q=80',
        },
      ],
    },
  },
  {
    id: 'track-4',
    name: '新海誠電影主題曲 - Sparkle',
    uri: 'spotify:track:mock4',
    duration_ms: 380000,
    artists: [{ id: 'artist-4', name: 'RADWIMPS' }],
    album: {
      id: 'album-4',
      name: 'Your Name OST',
      images: [
        {
          url: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=600&auto=format&fit=crop&q=80',
        },
      ],
    },
  },
  {
    id: 'track-5',
    name: '苦瓜 (Bitter Melon)',
    uri: 'spotify:track:mock5',
    duration_ms: 260000,
    artists: [{ id: 'artist-5', name: '陳奕迅 Eason Chan' }],
    album: {
      id: 'album-5',
      name: 'Stranger Under My Skin',
      images: [
        {
          url: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&auto=format&fit=crop&q=80',
        },
      ],
    },
  },
  {
    id: 'track-6',
    name: 'Midnight City (Neon Chill)',
    uri: 'spotify:track:mock6',
    duration_ms: 243000,
    artists: [{ id: 'artist-6', name: 'M83' }],
    album: {
      id: 'album-6',
      name: 'Hurry Up, We\'re Dreaming',
      images: [
        {
          url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80',
        },
      ],
    },
  },
];

export const MOCK_PLAYLISTS: SpotifyPlaylist[] = [
  {
    id: 'pl-liked',
    name: 'Liked Songs (讚好過嘅歌曲)',
    description: 'Your favorite tracks in one seamless Apple Music collection.',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80',
      },
    ],
    owner: { id: 'marco_tang', display_name: 'marco' },
    tracks: { total: 128 },
  },
  {
    id: 'pl-cantopop',
    name: '廣東歌合輯 (Cantopop Mix)',
    description: 'MC 張天賦, Gareth.T, 陳奕迅, 洪嘉豪, 林家謙 及更多藝人',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600&auto=format&fit=crop&q=80',
      },
    ],
    owner: { id: 'spotify', display_name: 'Spotify' },
    tracks: { total: 64 },
  },
  {
    id: 'pl-chill',
    name: 'New Japanese City Pop & Anime',
    description: 'Stay With Me, 新海誠電影主題曲, 80s City Pop Classics',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80',
      },
    ],
    owner: { id: 'marco_tang', display_name: 'marco' },
    tracks: { total: 42 },
  },
  {
    id: 'pl-phonk',
    name: 'Phonk & Drift Night Drive',
    description: 'High octane phonk beats for late night cruising.',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=600&auto=format&fit=crop&q=80',
      },
    ],
    owner: { id: 'marco_tang', display_name: 'marco' },
    tracks: { total: 95 },
  },
];

export const MOCK_LYRICS: Record<string, LyricsLine[]> = {
  'track-1': [
    { startTimeMs: 4000, words: '點一根香煙 試著看淡從前' },
    { startTimeMs: 14000, words: '裊裊白煙 飄散在漆黑房間' },
    { startTimeMs: 25000, words: '回憶如同尼古丁般戒不掉的甜' },
    { startTimeMs: 38000, words: '每當深呼吸 都是你曾留下的碎片' },
    { startTimeMs: 52000, words: '愛若是場火災 我便甘願自燃' },
    { startTimeMs: 68000, words: '抽一口寂寞 吞下了這無奈' },
    { startTimeMs: 82000, words: '明明不想放開 卻任由眼淚摔成灰白' },
    { startTimeMs: 98000, words: '街角霓虹閃爍 像你嘲弄的冷眼' },
    { startTimeMs: 115000, words: '這場散場電影 終究剩我一人走遠' },
    { startTimeMs: 132000, words: '抽乾最後的思念 直到夜色漸淡' },
  ],
  'track-2': [
    { startTimeMs: 2000, words: 'To you, yes, my love, to you' },
    { startTimeMs: 8000, words: 'Yes, my love, to you, you' },
    { startTimeMs: 15000, words: 'Watashi wa watashi, anata wa anata to' },
    { startTimeMs: 22000, words: 'Yuube itta sonna ki mo suru wa' },
    { startTimeMs: 30000, words: 'Guree no jaketto ni' },
    { startTimeMs: 38000, words: 'Mioboe ga aru koohii no shimi' },
    { startTimeMs: 46000, words: 'Aitsu no nioi ga suru' },
    { startTimeMs: 54000, words: 'Stay with me...' },
    { startTimeMs: 62000, words: 'Mayonaka no doa o tataki' },
    { startTimeMs: 70000, words: 'Kaeranaide to naita' },
    { startTimeMs: 78000, words: 'Ano kisetsu ga ima me no mae' },
  ],
};
