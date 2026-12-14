import React from 'react';
import {
  FolderGit2,
  LayoutTemplate,
  Boxes,
  Keyboard,
  Download,
  Settings,
  Snowflake,
} from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  onOpenProjects: () => void;
  onOpenTemplates: () => void;
  onOpenLibraries: () => void;
  onOpenShortcuts: () => void;
  onOpenSettings: () => void;
  onOpenExport: () => void;
  christmasMode: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenProjects,
  onOpenTemplates,
  onOpenLibraries,
  onOpenShortcuts,
  onOpenSettings,
  onOpenExport,
  christmasMode,
}) => {
  return (
    <header className="flex items-center justify-between gap-8 px-6 py-3 border-b border-[var(--border-color)] bg-[var(--bg-surface)] shrink-0 select-none relative z-30">
      {/* Zone 1: Brand title, one line text element */}
      <div className="flex items-center gap-2.5 shrink-0 relative">
        <div
          className="w-7 h-7 rounded-lg bg-[var(--accent)] flex items-center justify-center shadow-md relative"
          style={{ boxShadow: '0 4px 12px var(--accent-glow)' }}
        >
          {christmasMode ? (
            <Snowflake className="w-4 h-4 text-white" />
          ) : (
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.5"
                d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
              />
            </svg>
          )}
        </div>
        <span className="text-base font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap">
          LiveCode Studio
        </span>
      </div>

      {/* Zone 2: 5 single-line clean navigation links */}
      <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-[var(--text-secondary)]">
        <button
          onClick={onOpenProjects}
          className="hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
        >
          <FolderGit2 className="w-3.5 h-3.5" />
          <span>Mes Projets</span>
        </button>

        <button
          onClick={onOpenTemplates}
          className="hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
        >
          <LayoutTemplate className="w-3.5 h-3.5" />
          <span>Modèles</span>
        </button>

        <button
          onClick={onOpenLibraries}
          className="hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
        >
          <Boxes className="w-3.5 h-3.5" />
          <span>Bibliothèques CDN</span>
        </button>

        <button
          onClick={onOpenShortcuts}
          className="hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
        >
          <Keyboard className="w-3.5 h-3.5" />
          <span>Raccourcis</span>
        </button>

        <button
          onClick={onOpenSettings}
          className="hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
        >
          <Settings className="w-3.5 h-3.5 text-[var(--accent-text)]" />
          <span>Paramètres</span>
        </button>
      </nav>

      {/* Zone 3: Primary action + PWA Install button when available */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={onOpenSettings}
          title="Paramètres & Thèmes"
          className="md:hidden p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded-lg transition-colors"
        >
          <Settings className="w-4 h-4" />
        </button>
        <PWAInstallButton />
        <button
          onClick={onOpenExport}
          className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[var(--accent)] rounded-lg hover:bg-[var(--accent-hover)] transition-colors shadow-sm whitespace-nowrap shrink-0 flex items-center gap-1.5"
          style={{ boxShadow: '0 2px 10px var(--accent-glow)' }}
        >
          <Download className="w-3.5 h-3.5" />
          <span>Exporter</span>
        </button>
      </div>
    </header>
  );
};
