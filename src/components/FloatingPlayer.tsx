import React, { useState, useRef, useEffect } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Volume2,
  VolumeX,
  Volume1,
  Mic2,
  ListMusic,
  Tv,
  Heart,
} from 'lucide-react';
import { SpotifyTrack } from '../types/spotify';
import { SpotifyPlayerService } from '../services/spotifyPlayer';

interface FloatingPlayerProps {
  currentTrack: SpotifyTrack | null;
  isPlaying: boolean;
  progressMs: number;
  durationMs: number;
  showLyrics: boolean;
  onToggleLyrics: () => void;
  accentColor?: string;
}

function formatTime(ms: number): string {
  if (isNaN(ms) || ms < 0) return '0:00';
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
}

export const FloatingPlayer: React.FC<FloatingPlayerProps> = ({
  currentTrack,
  isPlaying,
  progressMs,
  durationMs,
  showLyrics,
  onToggleLyrics,
  accentColor = '#FA233B',
}) => {
  const [isLiked, setIsLiked] = useState(true);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragProgress, setDragProgress] = useState(0);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<'off' | 'all' | 'one'>('off');

  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const displayProgress = isDragging ? dragProgress : progressMs;
  const progressPercent = durationMs > 0 ? Math.min(100, (displayProgress / durationMs) * 100) : 0;

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressBarRef.current || durationMs <= 0) return;
    const rect = progressBarRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const ratio = Math.max(0, Math.min(1, clickX / rect.width));
    const targetMs = ratio * durationMs;
    SpotifyPlayerService.seek(targetMs);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (val === 0) {
      setIsMuted(true);
    } else {
      setIsMuted(false);
    }
    SpotifyPlayerService.setVolume(val);
  };

  const toggleMute = () => {
    if (isMuted) {
      setIsMuted(false);
      SpotifyPlayerService.setVolume(volume || 0.5);
    } else {
      setIsMuted(true);
      SpotifyPlayerService.setVolume(0);
    }
  };

  return (
    <div className="fixed bottom-5 left-0 right-0 z-40 px-6 flex justify-center pointer-events-none select-none">
      <div className="w-full max-w-4xl h-20 rounded-[28px] glass-pill flex items-center justify-between px-5 pointer-events-auto transition-all duration-300">
        {/* Left: Track Information */}
        <div className="flex items-center gap-3.5 w-1/4 min-w-[200px]">
          <div className="relative group w-12 h-12 rounded-xl overflow-hidden shadow-lg border border-black/10 dark:border-white/10 flex-shrink-0 bg-neutral-200 dark:bg-neutral-900">
            {currentTrack?.album?.images?.[0]?.url ? (
              <img
                src={currentTrack.album.images[0].url}
                alt={currentTrack.name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-black/5 dark:bg-white/5">
                <Heart className="w-5 h-5 text-neutral-400 dark:text-white/30" />
              </div>
            )}
            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="text-[14px] font-semibold text-neutral-900 dark:text-white truncate hover:underline cursor-pointer">
              {currentTrack?.name || 'No Track Selected'}
            </div>
            <div className="text-[12px] text-neutral-500 hover:text-neutral-800 dark:text-white/50 dark:hover:text-white/80 truncate cursor-pointer">
              {currentTrack?.artists?.map((a) => a.name).join(', ') || 'Apple Music Glass'}
            </div>
          </div>

          <button
            onClick={() => setIsLiked(!isLiked)}
            className="p-1.5 rounded-full hover:bg-black/10 dark:hover:bg-white/10 text-neutral-400 hover:text-neutral-700 dark:text-white/40 dark:hover:text-white transition-colors"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                isLiked ? 'fill-[#FA233B] text-[#FA233B]' : 'text-neutral-400 dark:text-white/40'
              }`}
            />
          </button>
        </div>

        {/* Center: Controls & Scrubber */}
        <div className="flex flex-col items-center justify-center flex-1 max-w-md px-4">
          {/* Action Buttons */}
          <div className="flex items-center gap-5 mb-1.5">
            <button
              onClick={() => setIsShuffle(!isShuffle)}
              className={`p-1.5 rounded-full transition-colors ${
                isShuffle ? 'text-[#FA233B]' : 'text-neutral-400 hover:text-neutral-800 dark:text-white/40 dark:hover:text-white'
              }`}
              title="Shuffle"
            >
              <Shuffle className="w-4 h-4" />
            </button>

            <button
              onClick={() => SpotifyPlayerService.previous()}
              className="p-1.5 rounded-full text-neutral-700 hover:text-black dark:text-white/80 dark:hover:text-white hover:scale-110 active:scale-95 transition-all"
              title="Previous Track"
            >
              <SkipBack className="w-5 h-5 fill-current" />
            </button>

            <button
              onClick={() => SpotifyPlayerService.togglePlay()}
              className="w-10 h-10 rounded-full bg-neutral-900 text-white dark:bg-white dark:text-black flex items-center justify-center hover:scale-108 active:scale-95 shadow-xl transition-all duration-150"
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 fill-current" />
              ) : (
                <Play className="w-5 h-5 fill-current ml-0.5" />
              )}
            </button>

            <button
              onClick={() => SpotifyPlayerService.next()}
              className="p-1.5 rounded-full text-neutral-700 hover:text-black dark:text-white/80 dark:hover:text-white hover:scale-110 active:scale-95 transition-all"
              title="Next Track"
            >
              <SkipForward className="w-5 h-5 fill-current" />
            </button>

            <button
              onClick={() =>
                setRepeatMode(repeatMode === 'off' ? 'all' : repeatMode === 'all' ? 'one' : 'off')
              }
              className={`p-1.5 rounded-full transition-colors ${
                repeatMode !== 'off' ? 'text-[#FA233B]' : 'text-neutral-400 hover:text-neutral-800 dark:text-white/40 dark:hover:text-white'
              }`}
              title="Repeat"
            >
              <Repeat className="w-4 h-4" />
            </button>
          </div>

          {/* Scrubber Bar */}
          <div className="w-full flex items-center gap-2.5 text-[11px] font-medium text-neutral-400 dark:text-white/40">
            <span className="w-8 text-right tabular-nums">{formatTime(displayProgress)}</span>
            <div
              ref={progressBarRef}
              onClick={handleSeek}
              className="flex-1 h-1.5 bg-black/10 dark:bg-white/10 hover:h-2 rounded-full cursor-pointer relative overflow-hidden transition-all group"
            >
              <div
                className={`absolute left-0 top-0 bottom-0 bg-neutral-800 dark:bg-white group-hover:bg-[#FA233B] rounded-full ${
                  isPlaying ? 'transition-[width] duration-1000 ease-linear' : 'transition-[width] duration-150'
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="w-8 tabular-nums">{formatTime(durationMs)}</span>
          </div>
        </div>

        {/* Right: Volume & Extra Controls */}
        <div className="flex items-center justify-end gap-3 w-1/4 min-w-[200px]">
          <button
            onClick={onToggleLyrics}
            className={`p-2 rounded-xl transition-colors ${
              showLyrics
                ? 'bg-[#FA233B] text-white shadow-md shadow-[#FA233B]/30'
                : 'text-neutral-500 hover:text-neutral-800 hover:bg-black/10 dark:text-white/50 dark:hover:text-white dark:hover:bg-white/10'
            }`}
            title="Lyrics"
          >
            <Mic2 className="w-4 h-4" />
          </button>

          <button
            className="p-2 rounded-xl text-neutral-500 hover:text-neutral-800 hover:bg-black/10 dark:text-white/50 dark:hover:text-white dark:hover:bg-white/10 transition-colors"
            title="Devices"
          >
            <Tv className="w-4 h-4" />
          </button>

          {/* Volume Control */}
          <div className="flex items-center gap-2 group">
            <button
              onClick={toggleMute}
              className="text-neutral-500 hover:text-neutral-800 dark:text-white/50 dark:hover:text-white transition-colors"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-4 h-4 text-neutral-400 dark:text-white/40" />
              ) : volume < 0.5 ? (
                <Volume1 className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              className="w-20 h-1 bg-black/15 dark:bg-white/15 rounded-lg appearance-none cursor-pointer accent-[#FA233B] group-hover:bg-black/30 dark:group-hover:bg-white/30 transition-colors"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
