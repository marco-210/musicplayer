import React, { useEffect, useRef } from 'react';
import { X, Music } from 'lucide-react';
import { LyricsLine, SpotifyTrack } from '../../types/spotify';
import { SpotifyPlayerService } from '../../services/spotifyPlayer';

interface LyricsViewProps {
  currentTrack: SpotifyTrack | null;
  lyrics: LyricsLine[];
  progressMs: number;
  onClose: () => void;
}

export const LyricsView: React.FC<LyricsViewProps> = React.memo(({
  currentTrack,
  lyrics,
  progressMs,
  onClose,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeLineRef = useRef<HTMLParagraphElement | null>(null);

  // Find active lyric index
  let activeIndex = -1;
  for (let i = 0; i < lyrics.length; i++) {
    if (progressMs >= lyrics[i].startTimeMs) {
      activeIndex = i;
    } else {
      break;
    }
  }

  // Auto-scroll active line into view smoothly
  useEffect(() => {
    if (activeLineRef.current && containerRef.current) {
      activeLineRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [activeIndex]);

  const handleLineClick = (startTimeMs: number) => {
    SpotifyPlayerService.seek(startTimeMs);
  };

  return (
    <div className="fixed inset-0 z-30 flex flex-col md:flex-row items-center justify-between p-8 md:p-16 select-none animate-fadeIn bg-white/85 dark:bg-black/40 backdrop-blur-2xl transition-colors duration-200">
      {/* Close Button */}
      <button
        onClick={onClose}
        className="absolute top-6 right-6 p-3 rounded-full bg-black/5 hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/20 text-neutral-700 dark:text-white/70 hover:text-black dark:hover:text-white transition-all shadow-xl"
        title="Exit Lyrics View"
      >
        <X className="w-5 h-5" />
      </button>

      {/* Left: Album Artwork & Track Info */}
      <div className="w-full md:w-5/12 flex flex-col items-center md:items-start text-center md:text-left mb-8 md:mb-0 max-w-md">
        <div className="relative aspect-square w-64 md:w-80 rounded-3xl overflow-hidden shadow-2xl border border-black/10 dark:border-white/15 mb-6 group bg-neutral-200 dark:bg-neutral-900">
          {currentTrack?.album?.images?.[0]?.url ? (
            <img
              src={currentTrack.album.images[0].url}
              alt={currentTrack?.name}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-black/5 dark:bg-white/5">
              <Music className="w-16 h-16 text-neutral-400 dark:text-white/40" />
            </div>
          )}
        </div>

        <h1 className="text-2xl md:text-3xl font-extrabold text-neutral-900 dark:text-white tracking-tight line-clamp-1">
          {currentTrack?.name}
        </h1>
        <p className="text-sm md:text-base text-neutral-600 dark:text-white/60 font-medium line-clamp-1 mt-1">
          {currentTrack?.artists?.map((a) => a.name).join(', ')}
        </p>
        <span className="text-xs text-neutral-400 dark:text-white/30 uppercase tracking-widest mt-2">
          {currentTrack?.album?.name}
        </span>
      </div>

      {/* Right: Kinetic Syllable / Line Lyrics */}
      <div
        ref={containerRef}
        className="w-full md:w-6/12 h-[65vh] overflow-y-auto px-4 py-32 space-y-8 scroll-smooth"
      >
        {lyrics.map((line, idx) => {
          const isActive = idx === activeIndex;
          const isPast = idx < activeIndex;

          return (
            <p
              key={idx}
              ref={isActive ? activeLineRef : null}
              onClick={() => handleLineClick(line.startTimeMs)}
              className={`text-2xl md:text-3xl lg:text-4xl font-extrabold tracking-tight cursor-pointer transition-all duration-300 transform origin-left ${
                isActive
                  ? 'text-neutral-900 dark:text-white scale-105 drop-shadow-[0_0_20px_rgba(0,0,0,0.2)] dark:drop-shadow-[0_0_25px_rgba(255,255,255,0.7)]'
                  : isPast
                  ? 'text-neutral-400 dark:text-white/30 hover:text-neutral-700 dark:hover:text-white/60 scale-100'
                  : 'text-neutral-300 dark:text-white/20 hover:text-neutral-600 dark:hover:text-white/50 scale-100'
              }`}
            >
              {line.words}
            </p>
          );
        })}
      </div>
    </div>
  );
});
