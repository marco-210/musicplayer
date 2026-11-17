import React from 'react';
import { Search, ChevronLeft, ChevronRight, Mic2, Sparkles, X, ShieldCheck } from 'lucide-react';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onClearSearch: () => void;
  showLyrics: boolean;
  onToggleLyrics: () => void;
  onOpenSettings: () => void;
  isDemoMode: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  onSearchChange,
  onClearSearch,
  showLyrics,
  onToggleLyrics,
  onOpenSettings,
  isDemoMode,
}) => {
  return (
    <header className="h-14 w-full flex items-center justify-between px-6 z-10 select-none titlebar-drag-region border-b border-white/[0.04]">
      {/* Navigation history arrows */}
      <div className="flex items-center gap-2 titlebar-no-drag">
        <button
          className="w-7 h-7 rounded-lg flex items-center justify-center text-white/40 hover:text-white hover:bg-white/[0.08] transition-colors"
          onClick={() => window.history.back()}
          title="Back"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          className="w-7 h-7 rounded-lg flex items-center justify-center text-white/40 hover:text-white hover:bg-white/[0.08] transition-colors"
          onClick={() => window.history.forward()}
          title="Forward"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Apple Music Search Input */}
        <div className="relative ml-2 w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search Apple Music & Spotify..."
            className="w-full h-8 pl-9 pr-8 bg-white/[0.08] hover:bg-white/[0.12] focus:bg-white/[0.16] text-[13px] text-white placeholder-white/40 rounded-lg outline-none border border-white/[0.06] focus:border-[#FA233B]/50 transition-all duration-200"
          />
          {searchQuery && (
            <button
              onClick={onClearSearch}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Right controls: Spotify Status & Lyrics Toggle */}
      <div className="flex items-center gap-3 titlebar-no-drag">
        {/* Status Pill */}
        <button
          onClick={onOpenSettings}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-all duration-200 ${
            isDemoMode
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-300 hover:bg-amber-500/20'
              : 'bg-[#1DB954]/15 border-[#1DB954]/30 text-[#1DB954] hover:bg-[#1DB954]/25'
          }`}
          title="Click to view Spotify connection settings"
        >
          <div
            className={`w-1.5 h-1.5 rounded-full ${
              isDemoMode ? 'bg-amber-400' : 'bg-[#1DB954] animate-pulse'
            }`}
          />
          <span>{isDemoMode ? 'Demo Mode' : 'Spotify Connected'}</span>
        </button>

        {/* Live Lyrics Button */}
        <button
          onClick={onToggleLyrics}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-200 ${
            showLyrics
              ? 'bg-[#FA233B] text-white shadow-lg shadow-[#FA233B]/30'
              : 'bg-white/[0.08] text-white/70 hover:text-white hover:bg-white/[0.12] border border-white/[0.06]'
          }`}
          title="Toggle Fullscreen Apple Music Kinetic Lyrics"
        >
          <Mic2 className="w-3.5 h-3.5" />
          <span>Lyrics</span>
        </button>
      </div>
    </header>
  );
};
