import React from 'react';
import { Radio, Flame, Sparkles, Compass, Music, Disc } from 'lucide-react';
import { SpotifyTrack } from '../../types/spotify';

interface BrowseViewProps {
  onPlayTrack: (track: SpotifyTrack) => void;
  tracks: SpotifyTrack[];
}

export const BrowseView: React.FC<BrowseViewProps> = ({ onPlayTrack, tracks }) => {
  const categories = [
    { title: 'Cantopop & HK Hits', color: 'from-[#FA233B] to-[#FF6B6B]', count: '2.4M Listeners' },
    { title: 'Mandopop Classics', color: 'from-[#8E2DE2] to-[#4A00E0]', count: '3.1M Listeners' },
    { title: 'City Pop & 80s Anime', color: 'from-[#00C6FF] to-[#0072FF]', count: '1.8M Listeners' },
    { title: 'Phonk & Night Drive', color: 'from-[#F857A6] to-[#FF5858]', count: '940K Listeners' },
    { title: 'Lo-Fi Study Beats', color: 'from-[#11998E] to-[#38EF7D]', count: '1.2M Listeners' },
    { title: 'Classical & Film Scores', color: 'from-[#F2994A] to-[#F2C94C]', count: '820K Listeners' },
  ];

  return (
    <div className="space-y-10 pb-28">
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight mb-2">Browse & Radio</h1>
        <p className="text-sm text-white/50">Explore global music, trending genres, and live stations.</p>
      </div>

      {/* Genre Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
        {categories.map((cat, idx) => (
          <div
            key={cat.title}
            onClick={() => tracks[idx % tracks.length] && onPlayTrack(tracks[idx % tracks.length])}
            className={`relative h-36 rounded-2xl p-5 overflow-hidden cursor-pointer bg-gradient-to-br ${cat.color} shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.99] transition-all duration-200 flex flex-col justify-between group`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-white/70">
                Radio Station
              </span>
              <Radio className="w-5 h-5 text-white/80 group-hover:animate-pulse" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-white tracking-tight leading-snug">
                {cat.title}
              </h3>
              <span className="text-[11px] text-white/80 font-medium">{cat.count}</span>
            </div>

            {/* Subtle glow circle */}
            <div className="absolute -bottom-8 -right-8 w-28 h-28 bg-white/20 rounded-full blur-xl pointer-events-none" />
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight mb-4 flex items-center gap-2">
          <Flame className="w-5 h-5 text-[#FA233B]" />
          <span>Top Hong Kong & Global Charts</span>
        </h2>

        <div className="rounded-2xl glass-card divide-y divide-white/[0.06] overflow-hidden">
          {tracks.slice(0, 5).map((track, i) => (
            <div
              key={track.id}
              onClick={() => onPlayTrack(track)}
              className="flex items-center justify-between px-5 py-3 hover:bg-white/[0.06] cursor-pointer transition-colors group"
            >
              <div className="flex items-center gap-4 min-w-0">
                <span className="text-sm font-bold text-white/40 w-4 text-center group-hover:text-[#FA233B]">
                  {i + 1}
                </span>
                <img
                  src={track.album.images[0]?.url}
                  alt={track.name}
                  className="w-10 h-10 rounded-lg object-cover shadow-sm"
                />
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-white truncate group-hover:text-[#FA233B] transition-colors">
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
    </div>
  );
};
