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
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [user, setUser] = useState<SpotifyUser | null>(MOCK_USER);
  const [currentTrack, setCurrentTrack] = useState<SpotifyTrack | null>(MOCK_TRACKS[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progressMs, setProgressMs] = useState(34000);
  const [durationMs, setDurationMs] = useState(MOCK_TRACKS[0].duration_ms);

  const [palette, setPalette] = useState<ColorPalette>(PRESET_PALETTES.red);
  const [playlists, setPlaylists] = useState<SpotifyPlaylist[]>(MOCK_PLAYLISTS);
  const [selectedPlaylist, setSelectedPlaylist] = useState<SpotifyPlaylist | null>(null);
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

  // Listen for Electron OAuth redirect code
  useEffect(() => {
    if (window.electronAPI) {
      const unsubscribe = window.electronAPI.onSpotifyAuthCode(async (code) => {
        const success = await SpotifyAuthService.handleAuthCode(code);
        if (success) {
          setIsDemoMode(false);
          setIsSetupOpen(false);
          loadUserData();
        }
      });
      return () => unsubscribe();
    }
  }, []);

  // Initialize player and subscribe
  useEffect(() => {
    SpotifyPlayerService.init();

    const unsubscribe = SpotifyPlayerService.subscribe((state) => {
      if (state.currentTrack) {
        setCurrentTrack(state.currentTrack);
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

  // Extract dynamic liquid palette when track changes
  useEffect(() => {
    if (!currentTrack) return;
    const imgUrl = currentTrack.album?.images?.[0]?.url;
    extractPaletteFromImage(imgUrl).then((p) => {
      setPalette(p);
    });

    // Fetch lyrics
    SpotifyApiService.getLyrics(currentTrack.id).then((l) => {
      setLyrics(l);
    });
  }, [currentTrack]);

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

  const handlePlayTrack = (track: SpotifyTrack) => {
    SpotifyPlayerService.playTrack(track);
  };

  return (
    <div className="relative w-full h-full flex overflow-hidden font-sans select-none text-white bg-[#0D0D11]">
      {/* 60fps GPU Liquid Canvas Background */}
      <LiquidCanvas palette={palette} intensity={isPlaying ? 1.2 : 0.6} />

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
        />

        {/* Content Container */}
        <main className="flex-1 overflow-y-auto px-8 pt-6 pb-28 relative">
          {searchQuery ? (
            /* Search Results */
            <div className="space-y-8">
              <h1 className="text-2xl font-bold text-white">Results for "{searchQuery}"</h1>

              {searchResults.tracks.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold text-white/80 mb-3">Songs</h2>
                  <div className="rounded-2xl glass-card divide-y divide-white/[0.04]">
                    {searchResults.tracks.map((track) => (
                      <div
                        key={track.id}
                        onClick={() => handlePlayTrack(track)}
                        className="flex items-center justify-between p-3.5 hover:bg-white/[0.06] cursor-pointer transition-colors group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={track.album.images[0]?.url}
                            alt={track.name}
                            className="w-10 h-10 rounded-lg object-cover"
                          />
                          <div className="min-w-0">
                            <div className="font-semibold text-white truncate group-hover:text-[#FA233B] transition-colors">
                              {track.name}
                            </div>
                            <div className="text-xs text-white/50 truncate">
                              {track.artists.map((a) => a.name).join(', ')}
                            </div>
                          </div>
                        </div>
                        <span className="text-xs text-white/40 font-mono">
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
                  <h2 className="text-lg font-semibold text-white/80 mb-3">Playlists</h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {searchResults.playlists.map((p) => (
                      <div
                        key={p.id}
                        onClick={() => {
                          setSelectedPlaylist(p);
                          setSearchQuery('');
                        }}
                        className="rounded-2xl glass-card p-3 cursor-pointer group"
                      >
                        <img
                          src={p.images[0]?.url}
                          alt={p.name}
                          className="w-full aspect-square rounded-xl object-cover mb-2"
                        />
                        <div className="text-sm font-semibold text-white truncate">{p.name}</div>
                        <div className="text-xs text-white/40 truncate">{p.owner.display_name}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {searchResults.tracks.length === 0 && searchResults.playlists.length === 0 && (
                <div className="text-center py-20 text-white/40">No results found for "{searchQuery}".</div>
              )}
            </div>
          ) : selectedPlaylist ? (
            /* Selected Playlist View */
            <PlaylistDetailView
              playlist={selectedPlaylist}
              tracks={likedTracks}
              onBack={() => setSelectedPlaylist(null)}
              onPlayTrack={handlePlayTrack}
            />
          ) : activeTab === 'home' ? (
            /* Home / Listen Now View */
            <HomeView
              recentlyPlayed={likedTracks}
              playlists={playlists}
              onSelectPlaylist={(pl) => setSelectedPlaylist(pl)}
              onPlayTrack={handlePlayTrack}
            />
          ) : activeTab === 'browse' ? (
            /* Browse / Radio View */
            <BrowseView onPlayTrack={handlePlayTrack} tracks={likedTracks} />
          ) : (
            /* Library / Liked Songs / Playlists View */
            <LibraryView
              likedTracks={likedTracks}
              onPlayTrack={handlePlayTrack}
              title={
                activeTab === 'liked'
                  ? 'Liked Songs'
                  : activeTab === 'recent'
                  ? 'Recently Added'
                  : activeTab === 'artists'
                  ? 'Artists'
                  : activeTab === 'albums'
                  ? 'Albums'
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
