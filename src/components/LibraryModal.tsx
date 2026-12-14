import React, { useState } from 'react';
import { ExternalLibrary } from '../types';
import { X, Plus, Trash2, Globe, Check, AlertCircle } from 'lucide-react';

interface LibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  libraries: ExternalLibrary[];
  onToggleLibrary: (id: string) => void;
  onAddCustomLibrary: (lib: ExternalLibrary) => void;
  onRemoveCustomLibrary: (id: string) => void;
}

export const LibraryModal: React.FC<LibraryModalProps> = ({
  isOpen,
  onClose,
  libraries,
  onToggleLibrary,
  onAddCustomLibrary,
  onRemoveCustomLibrary,
}) => {
  const [customName, setCustomName] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const [customCategory, setCustomCategory] = useState<'js' | 'css'>('js');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customUrl.trim().startsWith('http://') && !customUrl.trim().startsWith('https://')) {
      setError("L'URL du CDN doit commencer par https:// ou http://");
      return;
    }

    const newLib: ExternalLibrary = {
      id: 'custom-' + Date.now(),
      name: customName.trim() || customUrl.split('/').pop() || 'Bibliothèque personnalisée',
      category: customCategory,
      url: customUrl.trim(),
      description: 'Bibliothèque externe ajoutée manuellement',
      enabled: true,
    };

    onAddCustomLibrary(newLib);
    setCustomName('');
    setCustomUrl('');
    setError('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-[var(--bg-modal)] border border-[var(--border-color)] rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] text-[var(--text-primary)]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-color)]">
          <div>
            <h2 className="text-base font-semibold">Bibliothèques Externes & CDN</h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Injectez instantanément des frameworks CSS ou des scripts JavaScript dans votre rendu.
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
          {/* Pre-configured list */}
          <div className="space-y-3">
            <h3 className="font-semibold text-[var(--text-secondary)] text-xs tracking-wider uppercase">
              Bibliothèques Populaires
            </h3>

            <div className="space-y-2">
              {libraries.map((lib) => (
                <div
                  key={lib.id}
                  onClick={() => onToggleLibrary(lib.id)}
                  className={`flex items-start justify-between p-3 rounded-xl border cursor-pointer transition ${
                    lib.enabled
                      ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--text-primary)]'
                      : 'bg-[var(--bg-surface)] border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex-1 pr-3">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[var(--text-primary)] text-xs">{lib.name}</span>
                      <span className="px-1.5 py-0.2 bg-[var(--bg-elevated)] text-[var(--text-secondary)] text-[10px] rounded font-mono uppercase">
                        {lib.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)] mt-1 leading-normal">{lib.description}</p>
                    <p className="text-[10px] text-[var(--text-muted)] font-mono truncate mt-1">{lib.url}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 pt-0.5">
                    {lib.id.startsWith('custom-') && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveCustomLibrary(lib.id);
                        }}
                        className="p-1 text-[var(--text-muted)] hover:text-rose-500 rounded transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}

                    <div
                      className={`w-5 h-5 rounded-md flex items-center justify-center border transition ${
                        lib.enabled
                          ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                          : 'border-[var(--border-strong)] bg-[var(--bg-app)]'
                      }`}
                    >
                      {lib.enabled && <Check className="w-3.5 h-3.5" />}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Add custom CDN */}
          <form onSubmit={handleAdd} className="pt-4 border-t border-[var(--border-color)] space-y-3">
            <h3 className="font-semibold text-[var(--text-secondary)] text-xs tracking-wider uppercase flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-[var(--accent-text)]" />
              <span>Ajouter un CDN Personnalisé</span>
            </h3>

            {error && (
              <div className="p-2.5 bg-rose-500/10 border border-rose-500/30 rounded-lg text-rose-500 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="Nom (ex: Axios, Vue...)"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className="bg-[var(--bg-input)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
              />

              <div className="sm:col-span-2 flex gap-2">
                <input
                  type="url"
                  placeholder="https://cdn.jsdelivr.net/... (obligatoire)"
                  value={customUrl}
                  onChange={(e) => {
                    setCustomUrl(e.target.value);
                    if (error) setError('');
                  }}
                  className="flex-1 bg-[var(--bg-input)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] font-mono text-[11px]"
                />

                <select
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value as 'js' | 'css')}
                  className="bg-[var(--bg-input)] border border-[var(--border-color)] rounded-lg px-2 py-2 text-[var(--text-primary)] text-xs font-mono"
                >
                  <option value="js">JS</option>
                  <option value="css">CSS</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-medium rounded-lg transition flex items-center justify-center gap-1.5 shadow-md"
            >
              <Plus className="w-4 h-4" />
              <span>Injecter la Bibliothèque</span>
            </button>
          </form>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-[var(--bg-surface)] border-t border-[var(--border-color)] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] rounded-lg transition font-medium text-xs"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
