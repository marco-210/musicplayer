import React, { useState } from 'react';
import { X, Sparkles, Key, ExternalLink, Music2, CheckCircle2, Shield } from 'lucide-react';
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

  if (!isOpen) return null;

  const handleSaveAndConnect = async () => {
    if (!clientId.trim()) {
      setError('Please enter your Spotify Client ID.');
      return;
    }
    setError(null);
    setIsLoading(true);

    try {
      SpotifyAuthService.setClientId(clientId.trim());
      await SpotifyAuthService.initiateLogin();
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
      <div className="relative w-full max-w-lg rounded-3xl glass-pill p-7 border border-white/15 shadow-2xl overflow-hidden bg-[#161622]/90">
        {/* Glow decoration */}
        <div className="absolute -top-24 -right-24 w-60 h-60 bg-[#FA233B]/25 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-60 h-60 bg-[#1DB954]/20 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-white/50 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#FC3C44] to-[#FA233B] flex items-center justify-center shadow-lg shadow-[#FA233B]/30">
            <Music2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">Spotify Setup & Login</h2>
            <p className="text-xs text-white/60">Connect your Spotify account to Apple Music Glass</p>
          </div>
        </div>

        {/* Quick Setup Guide */}
        <div className="mb-5 p-4 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-xs space-y-2.5">
          <div className="font-semibold text-white/90 flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-[#1DB954]" />
            <span>How to get your free Spotify Client ID:</span>
          </div>
          <ol className="list-decimal list-inside space-y-1.5 text-white/70 leading-relaxed">
            <li>
              Log in to the{' '}
              <a
                href="https://developer.spotify.com/dashboard"
                target="_blank"
                rel="noreferrer"
                className="text-[#FA233B] hover:underline inline-flex items-center gap-0.5"
              >
                Spotify Developer Dashboard <ExternalLink className="w-3 h-3 inline" />
              </a>
            </li>
            <li>Click <b>Create App</b>, set App Name to <i>Apple Music Glass</i>.</li>
            <li>
              Add Redirect URI:{' '}
              <code className="px-1.5 py-0.5 bg-white/10 rounded text-emerald-400 font-mono">
                http://127.0.0.1:8888/callback
              </code>
            </li>
            <li>Select <b>Web API</b> and <b>Web Playback SDK</b>, save, then copy the <b>Client ID</b>.</li>
          </ol>
        </div>

        {/* Input */}
        <div className="space-y-2 mb-6">
          <label className="text-xs font-medium text-white/70 flex items-center gap-1.5">
            <Key className="w-3.5 h-3.5 text-white/40" />
            Spotify Client ID
          </label>
          <input
            type="text"
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
            placeholder="e.g. 4d7f9a12c8e34891b0c..."
            className="w-full h-11 px-4 rounded-xl bg-white/[0.08] focus:bg-white/[0.12] border border-white/[0.12] focus:border-[#FA233B] text-sm text-white placeholder-white/30 outline-none transition-all font-mono"
          />
          {error && <p className="text-xs text-rose-400">{error}</p>}
        </div>

        {/* Action Buttons */}
        <div className="space-y-2.5">
          <button
            onClick={handleSaveAndConnect}
            disabled={isLoading}
            className="w-full h-11 rounded-xl bg-gradient-to-r from-[#1DB954] to-[#1ed760] hover:from-[#1ed760] hover:to-[#1DB954] text-black font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#1DB954]/25 hover:shadow-[#1DB954]/40 active:scale-[0.98] transition-all disabled:opacity-50"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isLoading ? 'Opening Spotify...' : 'Connect with Spotify (OAuth PKCE)'}</span>
          </button>

          <button
            onClick={handleDemoMode}
            className="w-full h-10 rounded-xl bg-white/[0.08] hover:bg-white/[0.12] text-white/80 hover:text-white font-medium text-xs flex items-center justify-center gap-2 border border-white/[0.08] transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Try in Demo / Offline Mode (Full UI & Mock Songs)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
