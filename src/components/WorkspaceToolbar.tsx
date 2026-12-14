import React, { useState } from 'react';
import { EditorTab, LayoutMode } from '../types';
import {
  Columns,
  Rows,
  Code2,
  Eye,
  Terminal,
  Wand2,
  Check,
  Pencil,
  Trees,
} from 'lucide-react';

interface WorkspaceToolbarProps {
  title: string;
  onUpdateTitle: (title: string) => void;
  activeTab: EditorTab;
  onSelectTab: (tab: EditorTab) => void;
  layoutMode: LayoutMode;
  onSelectLayout: (mode: LayoutMode) => void;
  onFormatAll: () => void;
  errorCount: number;
  lastSavedAt: number;
  christmasMode: boolean;
}

export const WorkspaceToolbar: React.FC<WorkspaceToolbarProps> = ({
  title,
  onUpdateTitle,
  activeTab,
  onSelectTab,
  layoutMode,
  onSelectLayout,
  onFormatAll,
  errorCount,
  christmasMode,
}) => {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [tempTitle, setTempTitle] = useState(title);

  const saveTitle = () => {
    if (tempTitle.trim()) {
      onUpdateTitle(tempTitle.trim());
    } else {
      setTempTitle(title);
    }
    setIsEditingTitle(false);
  };

  return (
    <div className="flex flex-wrap items-center justify-between px-4 py-2 bg-[var(--bg-surface)] border-b border-[var(--border-color)] text-xs gap-3 shrink-0 select-none relative z-20">
      {/* Left: Project title & auto-save state */}
      <div className="flex items-center gap-3">
        {christmasMode && (
          <Trees className="w-3.5 h-3.5 text-emerald-500 shrink-0" aria-hidden="true" />
        )}
        {isEditingTitle ? (
          <div className="flex items-center gap-1 bg-[var(--bg-input)] border border-[var(--accent)] rounded px-2 py-0.5">
            <input
              type="text"
              value={tempTitle}
              onChange={(e) => setTempTitle(e.target.value)}
              onBlur={saveTitle}
              onKeyDown={(e) => e.key === 'Enter' && saveTitle()}
              autoFocus
              className="bg-transparent text-[var(--text-primary)] text-xs font-semibold focus:outline-none w-48"
            />
            <button onClick={saveTitle} className="text-emerald-500">
              <Check className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => {
              setTempTitle(title);
              setIsEditingTitle(true);
            }}
            className="group flex items-center gap-1.5 text-[var(--text-primary)] font-medium transition"
          >
            <span className="font-semibold text-xs tracking-tight">{title}</span>
            <Pencil className="w-3 h-3 text-[var(--text-muted)] group-hover:text-[var(--text-primary)] opacity-60 group-hover:opacity-100" />
          </button>
        )}

        <span className="hidden sm:inline text-[var(--text-muted)]">·</span>
        <span className="hidden sm:inline text-[11px] text-[var(--text-muted)]">
          Enregistré en direct
        </span>
      </div>

      {/* Center: Language Tabs (HTML / CSS / JS / Console) */}
      <div className="flex items-center bg-[var(--bg-app)] border border-[var(--border-color)] p-0.5 rounded-lg">
        <button
          onClick={() => onSelectTab('html')}
          className={`px-3 py-1 rounded text-xs transition flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'html'
              ? 'bg-[var(--accent-soft)] text-[var(--accent-text)] font-semibold border border-[var(--accent-border)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-rose-500 inline-block"></span>
          <span>HTML</span>
        </button>

        <button
          onClick={() => onSelectTab('css')}
          className={`px-3 py-1 rounded text-xs transition flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'css'
              ? 'bg-[var(--accent-soft)] text-[var(--accent-text)] font-semibold border border-[var(--accent-border)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-sky-500 inline-block"></span>
          <span>CSS</span>
        </button>

        <button
          onClick={() => onSelectTab('js')}
          className={`px-3 py-1 rounded text-xs transition flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'js'
              ? 'bg-[var(--accent-soft)] text-[var(--accent-text)] font-semibold border border-[var(--accent-border)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-amber-500 inline-block"></span>
          <span>JS</span>
        </button>

        <button
          onClick={() => onSelectTab('console')}
          className={`px-3 py-1 rounded text-xs transition flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'console'
              ? 'bg-[var(--accent-soft)] text-[var(--accent-text)] font-semibold border border-[var(--accent-border)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent'
          }`}
        >
          <Terminal className="w-3.5 h-3.5" />
          <span>Console</span>
          {errorCount > 0 && (
            <span className="ml-0.5 px-1.5 py-0.2 bg-rose-600 text-white text-[10px] rounded-full font-mono font-bold">
              {errorCount}
            </span>
          )}
        </button>
      </div>

      {/* Right: Format All & Layout Switcher */}
      <div className="flex items-center gap-2">
        <button
          onClick={onFormatAll}
          title="Tout formater proprement (js-beautify)"
          className="px-2.5 py-1 text-xs text-[var(--text-primary)] bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] border border-[var(--border-color)] rounded-lg transition flex items-center gap-1 whitespace-nowrap"
        >
          <Wand2 className="w-3.5 h-3.5 text-[var(--accent-text)]" />
          <span className="hidden md:inline">Formater Tout</span>
        </button>

        {/* Layout Mode Segmented Control */}
        <div className="flex items-center bg-[var(--bg-app)] border border-[var(--border-color)] p-0.5 rounded-lg text-[var(--text-secondary)]">
          <button
            onClick={() => onSelectLayout('split-horizontal')}
            title="Disposition Côte à côte (Horizontale)"
            className={`p-1.5 rounded transition ${
              layoutMode === 'split-horizontal'
                ? 'bg-[var(--bg-elevated)] text-[var(--accent-text)] shadow-sm'
                : 'hover:text-[var(--text-primary)]'
            }`}
          >
            <Columns className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => onSelectLayout('split-vertical')}
            title="Disposition Étage (Verticale)"
            className={`p-1.5 rounded transition ${
              layoutMode === 'split-vertical'
                ? 'bg-[var(--bg-elevated)] text-[var(--accent-text)] shadow-sm'
                : 'hover:text-[var(--text-primary)]'
            }`}
          >
            <Rows className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => onSelectLayout('editor-only')}
            title="Plein écran Éditeur de code"
            className={`p-1.5 rounded transition ${
              layoutMode === 'editor-only'
                ? 'bg-[var(--bg-elevated)] text-[var(--accent-text)] shadow-sm'
                : 'hover:text-[var(--text-primary)]'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => onSelectLayout('preview-only')}
            title="Plein écran Aperçu en direct"
            className={`p-1.5 rounded transition ${
              layoutMode === 'preview-only'
                ? 'bg-[var(--bg-elevated)] text-[var(--accent-text)] shadow-sm'
                : 'hover:text-[var(--text-primary)]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
