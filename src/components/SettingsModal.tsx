import React from 'react';
import { AppThemeSettings, AccentColor, ThemeMode } from '../types';
import { usePWAInstall, useOnlineStatus } from '../hooks/usePWAInstall';
import {
  X,
  Settings,
  Sun,
  Moon,
  Snowflake,
  Sparkles,
  Check,
  Trees,
  RotateCcw,
  MonitorDown,
  Wifi,
  WifiOff,
  CheckCircle2,
} from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppThemeSettings;
  onUpdateSettings: (updater: (prev: AppThemeSettings) => AppThemeSettings) => void;
}

const ACCENT_OPTIONS: {
  id: AccentColor;
  label: string;
  swatch: string;
}[] = [
  { id: 'red', label: 'Rouge', swatch: '#dc2626' },
  { id: 'blue', label: 'Bleu', swatch: '#2563eb' },
  { id: 'purple', label: 'Violet', swatch: '#7c3aed' },
  { id: 'green', label: 'Vert', swatch: '#16a34a' },
  { id: 'indigo', label: 'Indigo', swatch: '#4f46e5' },
  { id: 'amber', label: 'Or', swatch: '#d97706' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const isOnline = useOnlineStatus();

  if (!isOpen) return null;

  const setMode = (mode: ThemeMode) => {
    onUpdateSettings((prev) => ({ ...prev, mode }));
  };

  const setAccent = (accent: AccentColor) => {
    onUpdateSettings((prev) => ({ ...prev, accent }));
  };

  const toggleChristmas = () => {
    onUpdateSettings((prev) => ({ ...prev, christmasMode: !prev.christmasMode }));
  };

  const setSnowIntensity = (snowIntensity: 'gentle' | 'festive') => {
    onUpdateSettings((prev) => ({ ...prev, snowIntensity }));
  };

  const applyChristmasPreset = (mode: ThemeMode, accent: AccentColor) => {
    onUpdateSettings(() => ({
      mode,
      accent,
      christmasMode: true,
      snowIntensity: 'gentle',
    }));
  };

  const resetDefaults = () => {
    onUpdateSettings(() => ({
      mode: 'dark',
      accent: 'red',
      christmasMode: true,
      snowIntensity: 'gentle',
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-[var(--bg-modal)] border border-[var(--border-color)] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[88vh] text-[var(--text-primary)]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-color)]">
          <div>
            <h2 className="text-base font-semibold flex items-center gap-2">
              <Settings className="w-4 h-4 text-[var(--accent-text)]" />
              <span>Paramètres & Apparence</span>
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Personnalisez le thème, les couleurs et l'ambiance saisonnière de l'éditeur.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs">
          {/* 1. Theme Mode (Sombre vs Blanc) */}
          <div className="space-y-2.5">
            <h3 className="font-semibold text-[var(--text-secondary)] text-xs tracking-wide uppercase">
              Thème de l'interface
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setMode('dark')}
                className={`p-3.5 rounded-xl border text-left transition flex items-center justify-between ${
                  settings.mode === 'dark'
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-color)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#0b0f19] border border-slate-700 flex items-center justify-center text-slate-200 shrink-0">
                    <Moon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-semibold text-xs text-[var(--text-primary)]">
                      Thème Sombre
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      Confort nocturne
                    </div>
                  </div>
                </div>
                {settings.mode === 'dark' && (
                  <Check className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
                )}
              </button>

              <button
                onClick={() => setMode('light')}
                className={`p-3.5 rounded-xl border text-left transition flex items-center justify-between ${
                  settings.mode === 'light'
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-color)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-800 shrink-0 shadow-sm">
                    <Sun className="w-4 h-4 text-amber-500" />
                  </div>
                  <div>
                    <div className="font-semibold text-xs text-[var(--text-primary)]">
                      Thème Blanc
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      Clair & lumineux
                    </div>
                  </div>
                </div>
                {settings.mode === 'light' && (
                  <Check className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
                )}
              </button>
            </div>
          </div>

          {/* 2. Accent Color Picker */}
          <div className="space-y-2.5">
            <h3 className="font-semibold text-[var(--text-secondary)] text-xs tracking-wide uppercase">
              Couleur du thème
            </h3>

            <div className="grid grid-cols-3 gap-2.5">
              {ACCENT_OPTIONS.map((opt) => {
                const isActive = settings.accent === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => setAccent(opt.id)}
                    className={`px-3 py-2.5 rounded-xl border transition flex items-center justify-between ${
                      isActive
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-semibold'
                        : 'border-[var(--border-color)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3.5 h-3.5 rounded-full shrink-0 shadow-sm"
                        style={{ backgroundColor: opt.swatch }}
                      />
                      <span className="text-xs text-[var(--text-primary)]">{opt.label}</span>
                    </div>
                    {isActive && <Check className="w-3.5 h-3.5 text-[var(--accent-text)]" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Christmas & Snow Atmosphere */}
          <div className="space-y-3 pt-2 border-t border-[var(--border-color)]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-border)] flex items-center justify-center text-[var(--accent-text)]">
                  <Snowflake className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-semibold text-xs text-[var(--text-primary)] flex items-center gap-1.5">
                    <span>Ambiance de Noël</span>
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)]">
                    Flocons de neige, guirlande lumineuse et détails hivernaux
                  </div>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={settings.christmasMode}
                onClick={toggleChristmas}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                  settings.christmasMode ? 'bg-[var(--accent)]' : 'bg-[var(--border-strong)]'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
                    settings.christmasMode ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {settings.christmasMode && (
              <div className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-[var(--text-secondary)] font-medium">
                    Intensité de la neige
                  </span>
                  <div className="flex items-center bg-[var(--bg-app)] border border-[var(--border-color)] p-0.5 rounded-lg">
                    <button
                      onClick={() => setSnowIntensity('gentle')}
                      className={`px-2.5 py-1 rounded text-[11px] transition ${
                        settings.snowIntensity === 'gentle'
                          ? 'bg-[var(--accent)] text-white font-medium'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      Douce
                    </button>
                    <button
                      onClick={() => setSnowIntensity('festive')}
                      className={`px-2.5 py-1 rounded text-[11px] transition ${
                        settings.snowIntensity === 'festive'
                          ? 'bg-[var(--accent)] text-white font-medium'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      Festive
                    </button>
                  </div>
                </div>

                {/* Quick Christmas Presets */}
                <div className="pt-2 border-t border-[var(--border-color)] flex flex-wrap gap-2">
                  <button
                    onClick={() => applyChristmasPreset('dark', 'red')}
                    className="px-2.5 py-1.5 rounded-lg bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] text-[11px] font-medium text-[var(--text-primary)] transition flex items-center gap-1.5 border border-[var(--border-color)]"
                  >
                    <Trees className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Noël Classique (Sombre + Rouge)</span>
                  </button>
                  <button
                    onClick={() => applyChristmasPreset('light', 'green')}
                    className="px-2.5 py-1.5 rounded-lg bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] text-[11px] font-medium text-[var(--text-primary)] transition flex items-center gap-1.5 border border-[var(--border-color)]"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-sky-500" />
                    <span>Matin d'Hiver (Blanc + Vert)</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 4. Native Installation & Offline Readiness */}
          <div className="space-y-3 pt-2 border-t border-[var(--border-color)]">
            <h3 className="font-semibold text-[var(--text-secondary)] text-xs tracking-wide uppercase">
              Application Native & Mode Hors Ligne
            </h3>

            <div className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-color)] flex items-center justify-center text-[var(--accent-text)] shrink-0">
                    {isOnline ? (
                      <Wifi className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <WifiOff className="w-4 h-4 text-amber-500" />
                    )}
                  </div>
                  <div>
                    <div className="font-semibold text-xs text-[var(--text-primary)]">
                      {isInstalled
                        ? 'Application installée sur cet appareil'
                        : 'Utilisable sans connexion internet'}
                    </div>
                    <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                      {isOnline
                        ? 'Service Worker actif · Ressources mises en cache pour le hors-ligne'
                        : 'Mode hors ligne actif · Vos projets locaux restent disponibles'}
                    </div>
                  </div>
                </div>

                {isInstalled ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-500 shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Installée</span>
                  </span>
                ) : isInstallable ? (
                  <button
                    onClick={install}
                    className="px-3 py-1.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-lg font-medium text-xs transition flex items-center gap-1.5 shrink-0 shadow-sm"
                  >
                    <MonitorDown className="w-3.5 h-3.5" />
                    <span>Installer l'app</span>
                  </button>
                ) : null}
              </div>

              {!isInstalled && !isInstallable && (
                <div className="pt-2 border-t border-[var(--border-color)] text-[11px] text-[var(--text-secondary)] leading-relaxed">
                  {isIOS ? (
                    <span>
                      Sur Safari iOS : touchez <strong className="text-[var(--text-primary)]">Partager</strong> puis{' '}
                      <strong className="text-[var(--text-primary)]">Sur l'écran d'accueil</strong> pour installer l'application.
                    </span>
                  ) : (
                    <span>
                      Dans Chrome ou Edge : cliquez sur l'icône d'installation dans la barre d'adresse (ou ouvrez le menu <strong className="text-[var(--text-primary)]">⋮ → Installer LiveCode Studio</strong>). Si l'app est ouverte dans un aperçu intégré, ouvrez-la d'abord dans un onglet dédié.
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-[var(--bg-surface)] border-t border-[var(--border-color)] flex items-center justify-between">
          <button
            onClick={resetDefaults}
            className="px-3 py-1.5 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded-lg transition flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Réinitialiser</span>
          </button>

          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-lg transition font-medium text-xs"
          >
            Terminer
          </button>
        </div>
      </div>
    </div>
  );
};
