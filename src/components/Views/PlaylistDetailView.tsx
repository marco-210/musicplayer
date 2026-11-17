import React from 'react';
import { Play, Shuffle, Clock, ChevronLeft } from 'lucide-react';
import { SpotifyPlaylist, SpotifyTrack } from '../../types/spotify';

interface PlaylistDetailViewProps {
  playlist: SpotifyPlaylist;
  tracks: SpotifyTrack[];
  onBack: () => void;
  onPlayTrack: (track: SpotifyTrack) => void;
}

export const PlaylistDetailView: React.FC<PlaylistDetailViewProps> = ({
  playlist,
  tracks,
  onBack,
  onPlayTrack,
}) => {
  return (
    <div className="space-y-6 pb-28">
      {/* Back button */}
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-xs font-semibold text-white/50 hover:text-white transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
        <span>Back to Playlists</span>
      </button>

      {/* Playlist Hero */}
      <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6 p-6 rounded-3xl glass-card border border-white/10">
        <div className="w-44 h-44 rounded-2xl overflow-hidden shadow-2xl flex-shrink-0 bg-neutral-900 border border-white/10">
          <img
            src={playlist.images[0]?.url}
            alt={playlist.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="space-y-2.5 text-center sm:text-left flex-1 min-w-0">
          <span className="text-xs uppercase tracking-wider font-semibold text-white/50">Playlist</span>
          <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight truncate">
            {playlist.name}
          </h1>
          <p className="text-xs text-white/60 line-clamp-2">{playlist.description}</p>
          <div className="text-xs text-white/40 font-medium">
            By <span className="text-white/80">{playlist.owner.display_name}</span> • {tracks.length} tracks
          </div>

          <div className="flex items-center justify-center sm:justify-start gap-3 pt-2">
            <button
              onClick={() => tracks[0] && onPlayTrack(tracks[0])}
              className="px-6 py-2.5 rounded-full bg-[#FA233B] hover:bg-[#fb2b55] text-white font-semibold text-xs flex items-center gap-2 shadow-lg shadow-[#FA233B]/30 hover:scale-105 active:scale-95 transition-all"
            >
              <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
              <span>Play</span>
            </button>
            <button
              onClick={() => tracks[0] && onPlayTrack(tracks[Math.floor(Math.random() * tracks.length)])}
              className="px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/15 text-white font-semibold text-xs flex items-center gap-2 border border-white/10 transition-all"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Shuffle</span>
            </button>
          </div>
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
          {tracks.map((track, idx) => (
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
