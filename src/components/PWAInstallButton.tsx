import React, { useState } from 'react';
import { MonitorDown, X, Share } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // If already running as an installed native-like PWA, hide the install button
  if (isInstalled) {
    return null;
  }

  // Chromium / Chrome / Edge / Android native install prompt
  if (isInstallable) {
    return (
      <button
        onClick={install}
        title="Installer LiveCode Studio comme application native"
        className="px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] border border-[var(--border-strong)] rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
      >
        <MonitorDown className="w-3.5 h-3.5 text-[var(--accent-text)]" />
        <span className="hidden sm:inline">Installer</span>
      </button>
    );
  }

  // iOS Safari guided installation
  if (isIOS) {
    return (
      <>
        <button
          onClick={() => setShowIOSGuide(true)}
          title="Installer sur iPhone / iPad"
          className="px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] border border-[var(--border-strong)] rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
        >
          <MonitorDown className="w-3.5 h-3.5 text-[var(--accent-text)]" />
          <span className="hidden sm:inline">Installer</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-2xl bg-[var(--bg-modal)] border border-[var(--border-color)] p-6 shadow-2xl text-[var(--text-primary)]">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold">Installer sur iPhone / iPad</h3>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-lg"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                <p className="flex items-center gap-2">
                  <span>1. Touchez le bouton</span>
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--text-primary)] font-medium">
                    <Share className="w-3 h-3" /> Partager
                  </span>
                  <span>dans Safari.</span>
                </p>
                <p>
                  2. Faites défiler et choisissez{' '}
                  <strong className="text-[var(--text-primary)]">Sur l'écran d'accueil</strong>.
                </p>
              </div>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] py-2 text-xs font-semibold text-white transition"
              >
                Compris
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
