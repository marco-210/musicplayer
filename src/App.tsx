import React, { useState, useEffect } from 'react';
import { LiquidCanvas } from './components/LiquidCanvas';
import { Sidebar, ActiveTab } from './components/Sidebar';
import { Header } from './components/Header';
import { FloatingPlayer } from './components/FloatingPlayer';
import { SetupModal } from './components/SetupModal';
import { HomeView } from './components/Views/HomeView';
import { BrowseView } from './components/Views/BrowseView';
import { LibraryView } from './components/Views/LibraryView';
import { PlaylistDetailView } from './components/Views/PlaylistDetailView';
import { LyricsView } from './components/Views/LyricsView';

import { SpotifyTrack, SpotifyPlaylist, SpotifyUser, LyricsLine } from './types/spotify';
import { SpotifyAuthService } from './services/spotifyAuth';
import { SpotifyApiService } from './services/spotifyApi';
import { SpotifyPlayerService } from './services/spotifyPlayer';
import { extractPaletteFromImage, PRESET_PALETTES, ColorPalette } from './services/colorExtractor';
import { MOCK_USER, MOCK_TRACKS, MOCK_PLAYLISTS } from './services/mockData';

export const App: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('apple_glass_theme');
    return saved === 'light' || saved === 'dark' ? saved : 'dark';
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [user, setUser] = useState<SpotifyUser | null>(MOCK_USER);
  const [currentTrack, setCurrentTrack] = useState<SpotifyTrack | null>(MOCK_TRACKS[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progressMs, setProgressMs] = useState(34000);
  const [durationMs, setDurationMs] = useState(MOCK_TRACKS[0].duration_ms);

  const [palette, setPalette] = useState<ColorPalette>(PRESET_PALETTES.red);
  const [playlists, setPlaylists] = useState<SpotifyPlaylist[]>(MOCK_PLAYLISTS);
  const [selectedPlaylist, setSelectedPlaylist] = useState<SpotifyPlaylist | null>(null);
  const [selectedPlaylistTracks, setSelectedPlaylistTracks] = useState<SpotifyTrack[]>([]);
  const [isLoadingPlaylist, setIsLoadingPlaylist] = useState(false);
  const [likedTracks, setLikedTracks] = useState<SpotifyTrack[]>(MOCK_TRACKS);
  const [lyrics, setLyrics] = useState<LyricsLine[]>([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{ tracks: SpotifyTrack[]; playlists: SpotifyPlaylist[] }>({
    tracks: [],
    playlists: [],
  });

  const [showLyrics, setShowLyrics] = useState(false);
  const [isSetupOpen, setIsSetupOpen] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(SpotifyAuthService.isDemoMode());

  // Apply theme to document element
  useEffect(() => {
    localStorage.setItem('apple_glass_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
      document.body.classList.add('dark');
      document.body.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
      document.body.classList.remove('dark');
      document.body.classList.add('light');
    }
  }, [theme]);

  // Handle standard browser OAuth redirect (e.g. http://localhost:5173/callback?code=...)
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const code = searchParams.get('code');
    const error = searchParams.get('error');

    if (error) {
      console.error('Spotify OAuth error from redirect:', error);
      window.history.replaceState({}, document.title, window.location.pathname.replace(/\/callback$/, '/'));
    } else if (code) {
      window.history.replaceState({}, document.title, window.location.pathname.replace(/\/callback$/, '/'));
      SpotifyAuthService.handleAuthCode(code).then((success) => {
        if (success) {
          setIsDemoMode(false);
          setIsSetupOpen(false);
          loadUserData();
        }
      });
    }
  }, []);

  // Listen for Electron OAuth redirect code
  useEffect(() => {
    if (window.electronAPI) {
      const unsubscribeCode = window.electronAPI.onSpotifyAuthCode(async (code) => {
        const success = await SpotifyAuthService.handleAuthCode(code);
        if (success) {
          setIsDemoMode(false);
          setIsSetupOpen(false);
          loadUserData();
        }
      });
      const unsubscribeError = window.electronAPI.onSpotifyAuthError?.((err) => {
        console.warn('Electron OAuth status notice:', err);
      });
      return () => {
        unsubscribeCode();
        unsubscribeError?.();
      };
    }
  }, []);

  // Initialize player and subscribe
  useEffect(() => {
    SpotifyPlayerService.init();

    const unsubscribe = SpotifyPlayerService.subscribe((state) => {
      if (state.currentTrack) {
        setCurrentTrack((prev) =>
          prev?.id === state.currentTrack?.id ? prev : state.currentTrack
        );
      }
      setIsPlaying(state.isPlaying);
      setProgressMs(state.progressMs);
      setDurationMs(state.durationMs);
    });

    return () => unsubscribe();
  }, []);

  // Load user data on startup
  const loadUserData = async () => {
    try {
      const currentUser = await SpotifyApiService.getCurrentUser();
      setUser(currentUser);
      const userPlaylists = await SpotifyApiService.getUserPlaylists();
      setPlaylists(userPlaylists);
      const userLiked = await SpotifyApiService.getLikedSongs();
      setLikedTracks(userLiked);
    } catch {
      setUser(MOCK_USER);
      setPlaylists(MOCK_PLAYLISTS);
      setLikedTracks(MOCK_TRACKS);
    }
  };

  useEffect(() => {
    loadUserData();
  }, [isDemoMode]);

  // Extract dynamic liquid palette when track image actually changes
  const trackId = currentTrack?.id;
  const trackImg = currentTrack?.album?.images?.[0]?.url;

  useEffect(() => {
    if (!trackImg) return;
    extractPaletteFromImage(trackImg).then((p) => {
      setPalette(p);
    });
  }, [trackImg]);

  // Fetch lyrics when track ID changes
  useEffect(() => {
    if (!trackId) return;
    SpotifyApiService.getLyrics(trackId).then((l) => {
      setLyrics(l);
    });
  }, [trackId]);

  // Search effect
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults({ tracks: [], playlists: [] });
      return;
    }
    const timer = setTimeout(async () => {
      const res = await SpotifyApiService.search(searchQuery);
      setSearchResults(res);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handlePlayTrack = (track: SpotifyTrack, queueContext?: SpotifyTrack[]) => {
    SpotifyPlayerService.playTrack(track, queueContext);
  };

  const handleSelectPlaylist = async (playlist: SpotifyPlaylist) => {
    setSelectedPlaylist(playlist);
    setIsLoadingPlaylist(true);
    try {
      const tracks = await SpotifyApiService.getPlaylistTracks(playlist.id);
      setSelectedPlaylistTracks(tracks);
    } catch {
      setSelectedPlaylistTracks(MOCK_TRACKS);
    } finally {
      setIsLoadingPlaylist(false);
    }
  };

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <div
      className={`relative w-full h-full flex overflow-hidden font-sans select-none transition-colors duration-300 ${
        theme === 'dark'
          ? 'dark text-white bg-[#0D0D11]'
          : 'light text-neutral-900 bg-[#F5F5F7]'
      }`}
    >
      {/* 60fps GPU Liquid Canvas Background */}
      <LiquidCanvas palette={palette} intensity={isPlaying ? 1.2 : 0.6} theme={theme} />

      {/* Apple Music Translucent Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setSelectedPlaylist(null);
          setSearchQuery('');
          setActiveTab(tab);
        }}
        user={user}
        onOpenSettings={() => setIsSetupOpen(true)}
        isDemoMode={isDemoMode}
      />

      {/* Main View Area */}
      <div className="flex-1 flex flex-col h-full min-w-0 overflow-hidden relative">
        {/* Header Bar */}
        <Header
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onClearSearch={() => setSearchQuery('')}
          showLyrics={showLyrics}
          onToggleLyrics={() => setShowLyrics(!showLyrics)}
          onOpenSettings={() => setIsSetupOpen(true)}
          isDemoMode={isDemoMode}
          theme={theme}
          onToggleTheme={handleToggleTheme}
        />

        {/* Content Container */}
        <main className="flex-1 overflow-y-auto px-8 pt-6 pb-28 relative">
          {searchQuery ? (
            /* Search Results */
            <div className="space-y-8">
              <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
                Results for "{searchQuery}"
              </h1>

              {searchResults.tracks.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold text-neutral-700 dark:text-white/80 mb-3">
                    Songs
                  </h2>
                  <div className="rounded-2xl glass-card divide-y divide-black/[0.04] dark:divide-white/[0.04]">
                    {searchResults.tracks.map((track) => (
                      <div
                        key={track.id}
                        onClick={() => handlePlayTrack(track, searchResults.tracks)}
                        className="flex items-center justify-between p-3.5 hover:bg-black/[0.04] dark:hover:bg-white/[0.06] cursor-pointer transition-colors group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {track.album?.images?.[0]?.url ? (
                            <img
                              src={track.album.images[0].url}
                              alt={track.name}
                              className="w-10 h-10 rounded-lg object-cover bg-neutral-200 dark:bg-neutral-800"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-black/5 dark:bg-white/5 text-neutral-400">
                              ♪
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="font-semibold text-neutral-900 dark:text-white truncate group-hover:text-[#FA233B] transition-colors">
                              {track.name}
                            </div>
                            <div className="text-xs text-neutral-500 dark:text-white/50 truncate">
                              {track.artists?.map((a) => a.name).join(', ') || 'Unknown Artist'}
                            </div>
                          </div>
                        </div>
                        <span className="text-xs text-neutral-400 dark:text-white/40 font-mono">
                          {Math.floor(track.duration_ms / 60000)}:
                          {String(Math.floor((track.duration_ms % 60000) / 1000)).padStart(2, '0')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {searchResults.playlists.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold text-neutral-700 dark:text-white/80 mb-3">
                    Playlists
                  </h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {searchResults.playlists.map((p) => (
                      <div
                        key={p.id}
                        onClick={() => {
                          handleSelectPlaylist(p);
                          setSearchQuery('');
                        }}
                        className="rounded-2xl glass-card glass-card-interactive p-3 cursor-pointer group"
                      >
                        {p.images?.[0]?.url ? (
                          <img
                            src={p.images[0].url}
                            alt={p.name}
                            className="w-full aspect-square rounded-xl object-cover mb-2 bg-neutral-200 dark:bg-neutral-800"
                          />
                        ) : (
                          <div className="w-full aspect-square rounded-xl mb-2 bg-black/5 dark:bg-white/5 flex items-center justify-center text-neutral-400">
                            ♫
                          </div>
                        )}
                        <div className="text-sm font-semibold text-neutral-900 dark:text-white truncate">
                          {p.name}
                        </div>
                        <div className="text-xs text-neutral-500 dark:text-white/40 truncate">
                          {p.owner?.display_name || 'Spotify'}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {searchResults.tracks.length === 0 && searchResults.playlists.length === 0 && (
                <div className="text-center py-20 text-neutral-400 dark:text-white/40">
                  No results found for "{searchQuery}".
                </div>
              )}
            </div>
          ) : selectedPlaylist ? (
            /* Selected Playlist View */
            <PlaylistDetailView
              playlist={selectedPlaylist}
              tracks={selectedPlaylistTracks}
              isLoading={isLoadingPlaylist}
              onBack={() => setSelectedPlaylist(null)}
              onPlayTrack={(t) => handlePlayTrack(t, selectedPlaylistTracks)}
            />
          ) : activeTab === 'home' ? (
            /* Home / Listen Now View */
            <HomeView
              recentlyPlayed={likedTracks}
              playlists={playlists}
              onSelectPlaylist={handleSelectPlaylist}
              onPlayTrack={(t) => handlePlayTrack(t, likedTracks)}
            />
          ) : activeTab === 'browse' ? (
            /* Browse / Radio View */
            <BrowseView onPlayTrack={(t) => handlePlayTrack(t, likedTracks)} tracks={likedTracks} />
          ) : (
            /* Library / Liked Songs / Playlists View */
            <LibraryView
              likedTracks={likedTracks}
              playlists={playlists}
              onPlayTrack={(t) => handlePlayTrack(t, likedTracks)}
              onSelectPlaylist={handleSelectPlaylist}
              activeTab={activeTab}
              title={
                activeTab === 'liked'
                  ? 'Liked Songs'
                  : activeTab === 'recent'
                  ? 'Recently Added'
                  : activeTab === 'artists'
                  ? 'Artists'
                  : activeTab === 'albums'
                  ? 'Albums'
                  : activeTab === 'playlists'
                  ? 'All Playlists'
                  : 'Library Songs'
              }
            />
          )}
        </main>
      </div>

      {/* Floating Glass Capsule Playback Bar */}
      <FloatingPlayer
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        progressMs={progressMs}
        durationMs={durationMs}
        showLyrics={showLyrics}
        onToggleLyrics={() => setShowLyrics(!showLyrics)}
        accentColor={palette.primary}
      />

      {/* Apple Music Fullscreen Kinetic Lyrics */}
      {showLyrics && (
        <LyricsView
          currentTrack={currentTrack}
          lyrics={lyrics}
          progressMs={progressMs}
          onClose={() => setShowLyrics(false)}
        />
      )}

      {/* Spotify Setup & Client ID Modal */}
      <SetupModal
        isOpen={isSetupOpen}
        onClose={() => setIsSetupOpen(false)}
        onSuccess={() => {
          setIsDemoMode(SpotifyAuthService.isDemoMode());
          loadUserData();
        }}
      />
    </div>
  );
};
export default App;
