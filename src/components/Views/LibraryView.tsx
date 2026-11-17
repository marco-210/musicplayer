import React from 'react';
import { Heart, Play, Music, Disc, Mic2 } from 'lucide-react';
import { SpotifyTrack, SpotifyPlaylist } from '../../types/spotify';

interface LibraryViewProps {
  likedTracks: SpotifyTrack[];
  playlists?: SpotifyPlaylist[];
  onPlayTrack: (track: SpotifyTrack) => void;
  onSelectPlaylist?: (playlist: SpotifyPlaylist) => void;
  title?: string;
  activeTab?: string;
}

export const LibraryView: React.FC<LibraryViewProps> = React.memo(({
  likedTracks,
  playlists = [],
  onPlayTrack,
  onSelectPlaylist,
  title = 'Liked Songs',
  activeTab = 'liked',
}) => {
  if (activeTab === 'playlists') {
    return (
      <div className="space-y-6 pb-28">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold text-neutral-900 dark:text-white tracking-tight">Your Playlists</h1>
            <p className="text-xs text-neutral-500 dark:text-white/60 mt-1">
              {playlists.length} playlists synced from your Spotify account
            </p>
          </div>
        </div>

        {playlists.length === 0 ? (
          <div className="py-20 text-center text-neutral-400 dark:text-white/40 text-sm glass-card rounded-2xl">
            No playlists found in your Spotify account.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {playlists.map((playlist) => (
              <div
                key={playlist.id}
                onClick={() => onSelectPlaylist && onSelectPlaylist(playlist)}
                className="group rounded-2xl glass-card glass-card-interactive p-4 cursor-pointer flex flex-col justify-between"
              >
                <div className="relative aspect-square rounded-xl overflow-hidden mb-3.5 bg-neutral-200 dark:bg-neutral-900 shadow-md">
                  {playlist.images?.[0]?.url ? (
                    <img
                      src={playlist.images[0].url}
                      alt={playlist.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-black/5 dark:bg-white/5">
                      <Music className="w-8 h-8 text-neutral-400 dark:text-white/40" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-3">
                    <span className="text-[11px] font-medium text-white/90">
                      {playlist.tracks?.total || 0} songs
                    </span>
                  </div>
                </div>

                <div>
                  <div className="text-sm font-bold text-neutral-900 dark:text-white truncate group-hover:text-[#FA233B] transition-colors">
                    {playlist.name}
                  </div>
                  <div className="text-xs text-neutral-500 dark:text-white/50 line-clamp-2 mt-1">
                    {playlist.description || `By ${playlist.owner?.display_name || 'Spotify'}`}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  const iconForTab = () => {
    switch (activeTab) {
      case 'artists':
        return <Mic2 className="w-16 h-16 fill-white text-white drop-shadow-lg" />;
      case 'albums':
        return <Disc className="w-16 h-16 text-white drop-shadow-lg" />;
      case 'songs':
        return <Music className="w-16 h-16 text-white drop-shadow-lg" />;
      default:
        return <Heart className="w-16 h-16 fill-white text-white drop-shadow-lg" />;
    }
  };

  return (
    <div className="space-y-6 pb-28">
      {/* Header Banner */}
      <div className="flex items-end gap-6 p-6 rounded-3xl glass-card bg-gradient-to-r from-[#FA233B]/15 to-transparent border border-black/10 dark:border-white/10">
        <div className="w-36 h-36 rounded-2xl bg-gradient-to-tr from-[#FC3C44] to-[#FA233B] flex items-center justify-center shadow-xl flex-shrink-0">
          {iconForTab()}
        </div>

        <div className="space-y-2 min-w-0">
          <span className="text-xs uppercase tracking-wider font-semibold text-neutral-500 dark:text-white/50">Library</span>
          <h1 className="text-3xl md:text-4xl font-extrabold text-neutral-900 dark:text-white tracking-tight truncate">{title}</h1>
          <p className="text-xs text-neutral-500 dark:text-white/60">
            {likedTracks.length} tracks • Synced directly with your Spotify Library
          </p>

          <button
            onClick={() => likedTracks[0] && onPlayTrack(likedTracks[0])}
            disabled={likedTracks.length === 0}
            className="mt-2 px-5 py-2 rounded-full bg-[#FA233B] hover:bg-[#fb2b55] text-white font-semibold text-xs flex items-center gap-2 shadow-lg shadow-[#FA233B]/30 hover:scale-105 active:scale-95 transition-all disabled:opacity-40"
          >
            <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
            <span>Play All</span>
          </button>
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

        {likedTracks.length === 0 ? (
          <div className="py-20 text-center text-neutral-400 dark:text-white/40 text-sm">
            No tracks found in this category.
          </div>
        ) : (
          <div className="divide-y divide-black/[0.04] dark:divide-white/[0.04]">
            {likedTracks.map((track, idx) => (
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
