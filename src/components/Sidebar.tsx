import React from 'react';
import {
  Home,
  Radio,
  Clock,
  Mic2,
  Disc,
  Music,
  ListMusic,
  Sparkles,
  Settings,
  Heart,
} from 'lucide-react';
import { SpotifyUser } from '../types/spotify';

export type ActiveTab = 'home' | 'browse' | 'recent' | 'artists' | 'albums' | 'songs' | 'playlists' | 'liked';

interface SidebarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  user: SpotifyUser | null;
  onOpenSettings: () => void;
  isDemoMode: boolean;
}

export const Sidebar: React.FC<SidebarProps> = React.memo(({
  activeTab,
  onSelectTab,
  user,
  onOpenSettings,
  isDemoMode,
}) => {
  const mainNav = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'browse', label: 'Radio / Browse', icon: Radio },
  ];

  const libraryNav = [
    { id: 'liked', label: 'Liked Songs', icon: Heart, badge: 'Spotify' },
    { id: 'recent', label: 'Recently Added', icon: Clock },
    { id: 'artists', label: 'Artists', icon: Mic2 },
    { id: 'albums', label: 'Albums', icon: Disc },
    { id: 'songs', label: 'Songs', icon: Music },
  ];

  const playlistNav = [
    { id: 'playlists', label: 'All Playlists', icon: ListMusic },
  ];

  return (
    <aside className="w-64 flex-shrink-0 flex flex-col h-full bg-white/70 dark:bg-[#121218]/65 backdrop-blur-[45px] border-r border-black/[0.06] dark:border-white/[0.08] select-none z-20 transition-colors duration-300">
      {/* Top spacing for macOS traffic lights */}
      <div className="h-12 w-full titlebar-drag-region" />

      {/* Navigation Sections */}
      <div className="flex-1 overflow-y-auto px-3.5 space-y-6 pt-1">
        {/* Apple Music Section */}
        <div>
          <div className="px-3 text-[11px] font-semibold tracking-wider text-neutral-400 dark:text-white/40 uppercase mb-2">
            Apple Music
          </div>
          <div className="space-y-0.5">
            {mainNav.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectTab(item.id as ActiveTab)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-gradient-to-r from-[#FA233B] to-[#FB2B55] text-white shadow-lg shadow-[#FA233B]/25'
                      : 'text-neutral-700 hover:text-black hover:bg-black/[0.05] dark:text-white/70 dark:hover:text-white dark:hover:bg-white/[0.06]'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#FA233B]'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Library Section */}
        <div>
          <div className="px-3 text-[11px] font-semibold tracking-wider text-neutral-400 dark:text-white/40 uppercase mb-2">
            Library
          </div>
          <div className="space-y-0.5">
            {libraryNav.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectTab(item.id as ActiveTab)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13.5px] font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-gradient-to-r from-[#FA233B] to-[#FB2B55] text-white shadow-lg shadow-[#FA233B]/25'
                      : 'text-neutral-700 hover:text-black hover:bg-black/[0.05] dark:text-white/70 dark:hover:text-white dark:hover:bg-white/[0.06]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#FA233B]'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-[#1DB954]/15 dark:bg-[#1DB954]/20 text-[#1DB954] border border-[#1DB954]/30">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Playlists Section */}
        <div>
          <div className="px-3 text-[11px] font-semibold tracking-wider text-neutral-400 dark:text-white/40 uppercase mb-2">
            Playlists
          </div>
          <div className="space-y-0.5">
            {playlistNav.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectTab(item.id as ActiveTab)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-gradient-to-r from-[#FA233B] to-[#FB2B55] text-white shadow-lg shadow-[#FA233B]/25'
                      : 'text-neutral-700 hover:text-black hover:bg-black/[0.05] dark:text-white/70 dark:hover:text-white dark:hover:bg-white/[0.06]'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#FA233B]'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* User Profile Pill at Bottom */}
      <div className="p-3 border-t border-black/[0.06] dark:border-white/[0.08] bg-black/[0.02] dark:bg-[#0E0E14]/40">
        <div className="flex items-center justify-between p-2 rounded-2xl hover:bg-black/[0.05] dark:hover:bg-white/[0.06] transition-colors group">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#3A3A4C] to-[#5A5A72] flex items-center justify-center text-xs font-semibold text-white shadow-md overflow-hidden border border-black/10 dark:border-white/20">
              {user?.images?.[0]?.url ? (
                <img src={user.images[0].url} alt={user.display_name} className="w-full h-full object-cover" />
              ) : (
                'MT'
              )}
            </div>
            <div className="min-w-0">
              <div className="text-[13px] font-medium text-neutral-900 dark:text-white truncate flex items-center gap-1.5">
                <span>{user?.display_name || 'Marco Tang'}</span>
                {isDemoMode ? (
                  <span className="w-2 h-2 rounded-full bg-amber-500" title="Demo Mode" />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="Connected to Spotify" />
                )}
              </div>
              <div className="text-[11px] text-neutral-500 dark:text-white/40 truncate">
                {isDemoMode ? 'Demo / Offline' : 'Spotify Connected'}
              </div>
            </div>
          </div>

          <button
            onClick={onOpenSettings}
            title="Configure Spotify / Settings"
            className="p-1.5 rounded-xl text-neutral-400 hover:text-neutral-900 hover:bg-black/10 dark:text-white/50 dark:hover:text-white dark:hover:bg-white/10 transition-colors"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
});
