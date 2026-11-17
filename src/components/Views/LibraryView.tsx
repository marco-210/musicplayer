import React from 'react';
import { Heart, Play, Music, Sparkles } from 'lucide-react';
import { SpotifyTrack } from '../../types/spotify';

interface LibraryViewProps {
  likedTracks: SpotifyTrack[];
  onPlayTrack: (track: SpotifyTrack) => void;
  title?: string;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  likedTracks,
  onPlayTrack,
  title = 'Liked Songs',
}) => {
  return (
    <div className="space-y-6 pb-28">
      {/* Header Banner */}
      <div className="flex items-end gap-6 p-6 rounded-3xl glass-card bg-gradient-to-r from-[#FA233B]/20 to-transparent border border-white/10">
        <div className="w-36 h-36 rounded-2xl bg-gradient-to-tr from-[#FC3C44] to-[#FA233B] flex items-center justify-center shadow-2xl flex-shrink-0">
          <Heart className="w-16 h-16 fill-white text-white drop-shadow-lg" />
        </div>

        <div className="space-y-2">
          <span className="text-xs uppercase tracking-wider font-semibold text-white/50">Playlist</span>
          <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">{title}</h1>
          <p className="text-xs text-white/60">
            {likedTracks.length} tracks • Synced directly with your Spotify Library
          </p>

          <button
            onClick={() => likedTracks[0] && onPlayTrack(likedTracks[0])}
            className="mt-2 px-5 py-2 rounded-full bg-[#FA233B] hover:bg-[#fb2b55] text-white font-semibold text-xs flex items-center gap-2 shadow-lg shadow-[#FA233B]/30 hover:scale-105 active:scale-95 transition-all"
          >
            <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
            <span>Play All</span>
          </button>
        </div>
      </div>

      {/* Tracks Table */}
      <div className="rounded-2xl glass-card overflow-hidden">
        <div className="grid grid-cols-12 px-5 py-2.5 text-[11px] font-semibold text-white/40 uppercase tracking-wider border-b border-white/[0.06]">
          <div className="col-span-1 text-center">#</div>
          <div className="col-span-6">Title</div>
          <div className="col-span-3">Album</div>
          <div className="col-span-2 text-right">Time</div>
        </div>

        <div className="divide-y divide-white/[0.04]">
          {likedTracks.map((track, idx) => (
            <div
              key={track.id}
              onClick={() => onPlayTrack(track)}
              className="grid grid-cols-12 items-center px-5 py-3 text-sm text-white/80 hover:text-white hover:bg-white/[0.06] cursor-pointer transition-colors group"
            >
              <div className="col-span-1 text-center text-xs text-white/40 group-hover:text-[#FA233B] font-mono">
                {idx + 1}
              </div>

              <div className="col-span-6 flex items-center gap-3 min-w-0 pr-4">
                <img
                  src={track.album.images[0]?.url}
                  alt={track.name}
                  className="w-9 h-9 rounded-lg object-cover shadow-sm flex-shrink-0"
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

              <div className="col-span-3 text-xs text-white/50 truncate pr-4">
                {track.album.name}
              </div>

              <div className="col-span-2 text-right text-xs text-white/40 font-mono">
                {Math.floor(track.duration_ms / 60000)}:
                {String(Math.floor((track.duration_ms % 60000) / 1000)).padStart(2, '0')}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
