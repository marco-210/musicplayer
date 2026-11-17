import React from 'react';
import { Search, ChevronLeft, ChevronRight, Mic2, X, Sun, Moon } from 'lucide-react';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onClearSearch: () => void;
  showLyrics: boolean;
  onToggleLyrics: () => void;
  onOpenSettings: () => void;
  isDemoMode: boolean;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export const Header: React.FC<HeaderProps> = React.memo(({
  searchQuery,
  onSearchChange,
  onClearSearch,
  showLyrics,
  onToggleLyrics,
  onOpenSettings,
  isDemoMode,
  theme,
  onToggleTheme,
}) => {
  return (
    <header className="h-14 w-full flex items-center justify-between px-6 z-10 select-none titlebar-drag-region border-b border-black/[0.06] dark:border-white/[0.04] transition-colors duration-200">
      {/* Navigation history arrows */}
      <div className="flex items-center gap-2 titlebar-no-drag">
        <button
          className="w-7 h-7 rounded-lg flex items-center justify-center text-neutral-500 hover:text-black hover:bg-black/[0.06] dark:text-white/40 dark:hover:text-white dark:hover:bg-white/[0.08] transition-colors"
          onClick={() => window.history.back()}
          title="Back"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          className="w-7 h-7 rounded-lg flex items-center justify-center text-neutral-500 hover:text-black hover:bg-black/[0.06] dark:text-white/40 dark:hover:text-white dark:hover:bg-white/[0.08] transition-colors"
          onClick={() => window.history.forward()}
          title="Forward"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Apple Music Search Input */}
        <div className="relative ml-2 w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 dark:text-white/40 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search Apple Music & Spotify..."
            className="w-full h-8 pl-9 pr-8 bg-black/[0.05] hover:bg-black/[0.08] focus:bg-white/90 text-[13px] text-neutral-900 placeholder-neutral-400 border border-black/[0.08] focus:border-[#FA233B]/60 dark:bg-white/[0.08] dark:hover:bg-white/[0.12] dark:focus:bg-white/[0.16] dark:text-white dark:placeholder-white/40 dark:border-white/[0.06] dark:focus:border-[#FA233B]/50 rounded-lg outline-none transition-all duration-200 shadow-sm"
          />
          {searchQuery && (
            <button
              onClick={onClearSearch}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 dark:text-white/40 dark:hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Right controls: Theme Toggle, Spotify Status & Lyrics Toggle */}
      <div className="flex items-center gap-2.5 titlebar-no-drag">
        {/* Light / Dark Mode Toggle */}
        <button
          onClick={onToggleTheme}
          className="w-8 h-8 rounded-xl flex items-center justify-center bg-black/[0.05] hover:bg-black/[0.09] dark:bg-white/[0.08] dark:hover:bg-white/[0.12] border border-black/[0.06] dark:border-white/[0.06] transition-all text-neutral-700 dark:text-white/80"
          title={theme === 'dark' ? 'Switch to Apple Music Frosted Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400 transition-transform hover:rotate-45" />
          ) : (
            <Moon className="w-4 h-4 text-neutral-700 transition-transform hover:-rotate-12" />
          )}
        </button>

        {/* Status Pill */}
        <button
          onClick={onOpenSettings}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-all duration-200 ${
            isDemoMode
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-300 hover:bg-amber-500/20'
              : 'bg-[#1DB954]/15 border-[#1DB954]/30 text-[#1DB954] hover:bg-[#1DB954]/25'
          }`}
          title="Click to view Spotify connection settings"
        >
          <div
            className={`w-1.5 h-1.5 rounded-full ${
              isDemoMode ? 'bg-amber-500' : 'bg-[#1DB954] animate-pulse'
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
              : 'bg-black/[0.05] dark:bg-white/[0.08] text-neutral-700 dark:text-white/70 hover:text-black dark:hover:text-white hover:bg-black/[0.08] dark:hover:bg-white/[0.12] border border-black/[0.06] dark:border-white/[0.06]'
          }`}
          title="Toggle Fullscreen Apple Music Kinetic Lyrics"
        >
          <Mic2 className="w-3.5 h-3.5" />
          <span>Lyrics</span>
        </button>
      </div>
    </header>
  );
});
