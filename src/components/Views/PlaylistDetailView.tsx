import React from 'react';
import { Play, Shuffle, ChevronLeft, Loader2, Music } from 'lucide-react';
import { SpotifyPlaylist, SpotifyTrack } from '../../types/spotify';

interface PlaylistDetailViewProps {
  playlist: SpotifyPlaylist;
  tracks: SpotifyTrack[];
  isLoading?: boolean;
  onBack: () => void;
  onPlayTrack: (track: SpotifyTrack) => void;
}

export const PlaylistDetailView: React.FC<PlaylistDetailViewProps> = React.memo(({
  playlist,
  tracks,
  isLoading = false,
  onBack,
  onPlayTrack,
}) => {
  return (
    <div className="space-y-6 pb-28">
      {/* Back button */}
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-neutral-900 dark:text-white/50 dark:hover:text-white transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
        <span>Back to Playlists</span>
      </button>

      {/* Playlist Hero */}
      <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6 p-6 rounded-3xl glass-card border border-black/10 dark:border-white/10">
        <div className="w-44 h-44 rounded-2xl overflow-hidden shadow-xl flex-shrink-0 bg-neutral-200 dark:bg-neutral-900 border border-black/10 dark:border-white/10">
          {playlist.images?.[0]?.url ? (
            <img
              src={playlist.images[0].url}
              alt={playlist.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-black/5 dark:bg-white/5">
              <Music className="w-12 h-12 text-neutral-400 dark:text-white/40" />
            </div>
          )}
        </div>

        <div className="space-y-2.5 text-center sm:text-left flex-1 min-w-0">
          <span className="text-xs uppercase tracking-wider font-semibold text-neutral-500 dark:text-white/50">Playlist</span>
          <h1 className="text-3xl md:text-4xl font-extrabold text-neutral-900 dark:text-white tracking-tight truncate">
            {playlist.name}
          </h1>
          <p className="text-xs text-neutral-500 dark:text-white/60 line-clamp-2">{playlist.description}</p>
          <div className="text-xs text-neutral-400 dark:text-white/40 font-medium">
            By <span className="text-neutral-700 dark:text-white/80">{playlist.owner?.display_name || 'Spotify'}</span> •{' '}
            {isLoading ? 'Syncing tracks...' : `${tracks.length} tracks`}
          </div>

          <div className="flex items-center justify-center sm:justify-start gap-3 pt-2">
            <button
              onClick={() => tracks[0] && onPlayTrack(tracks[0])}
              disabled={isLoading || tracks.length === 0}
              className="px-6 py-2.5 rounded-full bg-[#FA233B] hover:bg-[#fb2b55] text-white font-semibold text-xs flex items-center gap-2 shadow-lg shadow-[#FA233B]/30 hover:scale-105 active:scale-95 transition-all disabled:opacity-40"
            >
              <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
              <span>Play</span>
            </button>
            <button
              onClick={() => tracks[0] && onPlayTrack(tracks[Math.floor(Math.random() * tracks.length)])}
              disabled={isLoading || tracks.length === 0}
              className="px-5 py-2.5 rounded-full bg-black/[0.05] dark:bg-white/10 hover:bg-black/[0.08] dark:hover:bg-white/15 text-neutral-800 dark:text-white font-semibold text-xs flex items-center gap-2 border border-black/[0.08] dark:border-white/10 transition-all disabled:opacity-40"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Shuffle</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tracks Table */}
      <div className="rounded-2xl glass-card overflow-hidden">
        <div className="grid grid-cols-12 px-5 py-2.5 text-[11px] font-semibold text-neutral-400 dark:text-white/40 uppercase tracking-wider border-b border-black/[0.05] dark:border-white/[0.06]">
          <div className="col-span-1 text-center">#</div>
          <div className="col-span-6">Title</div>
          <div className="col-span-3">Album</div>
          <div className="col-span-2 text-right">Time</div>
        </div>

        {isLoading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-3 text-neutral-400 dark:text-white/40">
            <Loader2 className="w-6 h-6 animate-spin text-[#FA233B]" />
            <span className="text-xs">Fetching all playlist tracks from Spotify...</span>
          </div>
        ) : tracks.length === 0 ? (
          <div className="py-16 text-center text-neutral-400 dark:text-white/40 text-sm">
            This playlist has no tracks.
          </div>
        ) : (
          <div className="divide-y divide-black/[0.04] dark:divide-white/[0.04]">
            {tracks.map((track, idx) => (
              <div
                key={`${track.id}-${idx}`}
                onClick={() => onPlayTrack(track)}
                className="grid grid-cols-12 items-center px-5 py-3 text-sm text-neutral-700 dark:text-white/80 hover:text-neutral-900 dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.06] cursor-pointer transition-colors group"
              >
                <div className="col-span-1 text-center text-xs text-neutral-400 dark:text-white/40 group-hover:text-[#FA233B] font-mono">
                  {idx + 1}
                </div>

                <div className="col-span-6 flex items-center gap-3 min-w-0 pr-4">
                  {track.album?.images?.[0]?.url ? (
                    <img
                      src={track.album.images[0].url}
                      alt={track.name}
                      className="w-9 h-9 rounded-lg object-cover shadow-sm flex-shrink-0 bg-neutral-200 dark:bg-neutral-800"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-black/5 dark:bg-white/5 flex-shrink-0">
                      <Music className="w-4 h-4 text-neutral-400 dark:text-white/40" />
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

                <div className="col-span-3 text-xs text-neutral-500 dark:text-white/50 truncate pr-4">
                  {track.album?.name || 'Single'}
                </div>

                <div className="col-span-2 text-right text-xs text-neutral-400 dark:text-white/40 font-mono">
                  {Math.floor(track.duration_ms / 60000)}:
                  {String(Math.floor((track.duration_ms % 60000) / 1000)).padStart(2, '0')}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
});
