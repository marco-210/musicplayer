import React from 'react';
import { Play, Sparkles, ChevronRight } from 'lucide-react';
import { SpotifyPlaylist, SpotifyTrack } from '../../types/spotify';
import { SpotifyPlayerService } from '../../services/spotifyPlayer';

interface HomeViewProps {
  recentlyPlayed: SpotifyTrack[];
  playlists: SpotifyPlaylist[];
  onSelectPlaylist: (playlist: SpotifyPlaylist) => void;
  onPlayTrack: (track: SpotifyTrack) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  recentlyPlayed,
  playlists,
  onSelectPlaylist,
  onPlayTrack,
}) => {
  return (
    <div className="space-y-10 pb-28">
      {/* Apple Music Hero Billboard (Matching the user's Apple Music screenshot) */}
      <div className="relative rounded-3xl overflow-hidden glass-card p-10 border border-white/10 shadow-2xl bg-gradient-to-r from-black/80 via-[#181824]/60 to-black/80 min-h-[260px] flex flex-col justify-between group">
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#FA233B]/20 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-[#5856D6]/20 rounded-full blur-[90px] pointer-events-none" />

        <div className="relative z-10 space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-white/50">
            Featured Experience
          </span>
          <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight flex items-center gap-3">
            <span>Apple Music Glass</span>
          </h1>
          <p className="text-sm md:text-base text-white/70 max-w-xl font-light leading-relaxed">
            All your Spotify music, playlists, and favorites reimagined with Apple Music’s liquid glassmorphic design and real-time kinetic audio mesh.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-4 pt-4">
          <button
            onClick={() => recentlyPlayed[0] && onPlayTrack(recentlyPlayed[0])}
            className="px-6 py-3 rounded-full bg-white text-black font-semibold text-sm flex items-center gap-2 hover:scale-105 active:scale-95 shadow-xl transition-all"
          >
            <Play className="w-4 h-4 fill-current ml-0.5" />
            <span>Listen Now</span>
          </button>
          <span className="text-xs text-white/40">Powered by Spotify Web Playback SDK</span>
        </div>
      </div>

      {/* Recently Played / Daily Mix Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white tracking-tight">Recently Played</h2>
          <span className="text-xs font-medium text-[#FA233B] hover:underline cursor-pointer flex items-center">
            See All <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {recentlyPlayed.map((track) => (
            <div
              key={track.id}
              onClick={() => onPlayTrack(track)}
              className="group relative rounded-2xl glass-card p-3 cursor-pointer transition-all duration-200"
            >
              <div className="relative aspect-square rounded-xl overflow-hidden mb-3 bg-neutral-900 shadow-md">
                <img
                  src={track.album.images[0]?.url}
                  alt={track.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                {/* Hover Play Button */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <div className="w-10 h-10 rounded-full bg-[#FA233B] text-white flex items-center justify-center shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-transform">
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  </div>
                </div>
              </div>
              <div className="text-[13px] font-semibold text-white truncate">{track.name}</div>
              <div className="text-[11px] text-white/50 truncate">
                {track.artists.map((a) => a.name).join(', ')}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Featured Playlists Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white tracking-tight">Your Playlists & Mixes</h2>
          <span className="text-xs font-medium text-[#FA233B] hover:underline cursor-pointer flex items-center">
            See All <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {playlists.map((playlist) => (
            <div
              key={playlist.id}
              onClick={() => onSelectPlaylist(playlist)}
              className="group rounded-2xl glass-card p-4 cursor-pointer transition-all duration-200 flex flex-col justify-between"
            >
              <div className="relative aspect-video rounded-xl overflow-hidden mb-3.5 bg-neutral-900 shadow-md">
                <img
                  src={playlist.images[0]?.url}
                  alt={playlist.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-3">
                  <span className="text-[11px] font-medium text-white/80">
                    {playlist.tracks?.total || 0} songs
                  </span>
                </div>
              </div>

              <div>
                <div className="text-sm font-bold text-white truncate group-hover:text-[#FA233B] transition-colors">
                  {playlist.name}
                </div>
                <div className="text-xs text-white/50 line-clamp-2 mt-1">
                  {playlist.description}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
