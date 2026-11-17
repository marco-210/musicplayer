import React, { useState } from 'react';
import { X, Sparkles, Key, ExternalLink, Music2, CheckCircle2, Shield, Copy, Check, AppWindow } from 'lucide-react';
import { SpotifyAuthService } from '../services/spotifyAuth';

interface SetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const SetupModal: React.FC<SetupModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [clientId, setClientId] = useState(SpotifyAuthService.getClientId());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  React.useEffect(() => {
    if (window.electronAPI?.onSpotifyAuthError) {
      const unsub = window.electronAPI.onSpotifyAuthError((err) => {
        setError(err);
        setIsLoading(false);
      });
      return () => unsub();
    }
  }, []);

  if (!isOpen) return null;

  const currentRedirectUri = SpotifyAuthService.getRedirectUri();
  const isElectron = Boolean(window.electronAPI);

  const handleCopyUri = () => {
    navigator.clipboard.writeText(currentRedirectUri);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveAndConnect = async (inAppWindow = false) => {
    if (!clientId.trim()) {
      setError('Please enter your Spotify Client ID.');
      return;
    }
    setError(null);
    setIsLoading(true);

    try {
      SpotifyAuthService.setClientId(clientId.trim());
      await SpotifyAuthService.initiateLogin(inAppWindow);
      // Release loading lock after 3s so the buttons re-enable if user refocuses
      setTimeout(() => setIsLoading(false), 3000);
    } catch (e: any) {
      setError(e.message || 'Failed to initiate Spotify login.');
      setIsLoading(false);
    }
  };

  const handleDemoMode = () => {
    SpotifyAuthService.setDemoMode(true);
    onSuccess();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-lg rounded-3xl p-7 border border-black/10 dark:border-white/15 shadow-2xl overflow-hidden bg-white/95 dark:bg-[#161622]/95 text-neutral-900 dark:text-white transition-colors duration-200">
        {/* Glow decoration */}
        <div className="absolute -top-24 -right-24 w-60 h-60 bg-[#FA233B]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-60 h-60 bg-[#1DB954]/15 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-neutral-400 hover:text-neutral-800 dark:text-white/50 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#FC3C44] to-[#FA233B] flex items-center justify-center shadow-lg shadow-[#FA233B]/30">
            <Music2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight">Spotify Setup & Login</h2>
            <p className="text-xs text-neutral-500 dark:text-white/60">Connect your Spotify account to Apple Music Glass</p>
          </div>
        </div>

        {/* Quick Setup Guide */}
        <div className="mb-5 p-4 rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.06] dark:border-white/[0.08] text-xs space-y-2.5">
          <div className="font-semibold text-neutral-900 dark:text-white/90 flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-[#1DB954]" />
            <span>How to get your free Spotify Client ID:</span>
          </div>
          <ol className="list-decimal list-inside space-y-1.5 text-neutral-600 dark:text-white/70 leading-relaxed">
            <li>
              Log in to the{' '}
              <a
                href="https://developer.spotify.com/dashboard"
                target="_blank"
                rel="noreferrer"
                className="text-[#FA233B] font-medium hover:underline inline-flex items-center gap-0.5"
              >
                Spotify Developer Dashboard <ExternalLink className="w-3 h-3 inline" />
              </a>
            </li>
            <li>Click <b>Create App</b>, set App Name to <i>Apple Music Glass</i>.</li>
            <li>
              <div className="flex items-center justify-between mt-1">
                <span>Add Redirect URI:</span>
                <button
                  type="button"
                  onClick={handleCopyUri}
                  className="flex items-center gap-1 px-2 py-0.5 rounded bg-[#1DB954]/15 hover:bg-[#1DB954]/25 text-[#1DB954] font-medium text-[11px] transition-colors"
                  title="Copy Redirect URI to Clipboard"
                >
                  {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? 'Copied' : 'Copy URI'}</span>
                </button>
              </div>
              <code className="block mt-1 px-2 py-1 bg-black/[0.06] dark:bg-white/10 rounded text-emerald-600 dark:text-emerald-400 font-mono text-[11px] break-all select-all">
                {currentRedirectUri}
              </code>
            </li>
            <li>Select <b>Web API</b> and <b>Web Playback SDK</b>, save, then copy the <b>Client ID</b>.</li>
          </ol>
        </div>

        {/* Input */}
        <div className="space-y-2 mb-6">
          <label className="text-xs font-medium text-neutral-700 dark:text-white/70 flex items-center gap-1.5">
            <Key className="w-3.5 h-3.5 text-neutral-400 dark:text-white/40" />
            Spotify Client ID
          </label>
          <input
            type="text"
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
            placeholder="e.g. 4d7f9a12c8e34891b0c..."
            className="w-full h-11 px-4 rounded-xl bg-black/[0.04] dark:bg-white/[0.08] focus:bg-black/[0.07] dark:focus:bg-white/[0.12] border border-black/10 dark:border-white/[0.12] focus:border-[#FA233B] dark:focus:border-[#FA233B] text-sm text-neutral-900 dark:text-white placeholder-neutral-400 dark:placeholder-white/30 outline-none transition-all font-mono"
          />
          {error && <p className="text-xs text-rose-500 dark:text-rose-400">{error}</p>}
        </div>

        {/* Action Buttons */}
        <div className="space-y-2.5">
          <button
            onClick={() => handleSaveAndConnect(false)}
            disabled={isLoading}
            className="w-full h-11 rounded-xl bg-gradient-to-r from-[#1DB954] to-[#1ed760] hover:from-[#1ed760] hover:to-[#1DB954] text-black font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#1DB954]/25 hover:shadow-[#1DB954]/40 active:scale-[0.98] transition-all disabled:opacity-50"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isLoading ? 'Opening Spotify...' : isElectron ? 'Connect with Spotify (Browser)' : 'Connect with Spotify (OAuth PKCE)'}</span>
          </button>

          {isElectron && (
            <button
              onClick={() => handleSaveAndConnect(true)}
              disabled={isLoading}
              className="w-full h-10 rounded-xl bg-black/[0.05] dark:bg-white/[0.08] hover:bg-black/[0.08] dark:hover:bg-white/[0.12] text-neutral-800 dark:text-white font-medium text-xs flex items-center justify-center gap-2 border border-black/[0.08] dark:border-white/[0.08] transition-all disabled:opacity-50"
            >
              <AppWindow className="w-3.5 h-3.5 text-[#1DB954]" />
              <span>Connect with Spotify (In-App Window)</span>
            </button>
          )}

          <button
            onClick={handleDemoMode}
            className="w-full h-10 rounded-xl bg-black/[0.04] dark:bg-white/[0.06] hover:bg-black/[0.08] dark:hover:bg-white/[0.10] text-neutral-600 hover:text-neutral-900 dark:text-white/70 dark:hover:text-white font-medium text-xs flex items-center justify-center gap-2 border border-black/[0.06] dark:border-white/[0.06] transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Try in Demo / Offline Mode (Full UI & Mock Songs)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
