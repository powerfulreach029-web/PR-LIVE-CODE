import React from 'react';
import { X, Keyboard } from 'lucide-react';

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const shortcuts = [
    { keys: ['Tab'], desc: 'Indenter la ligne ou sélection de 2 espaces' },
    { keys: ['Maj', 'Tab'], desc: 'Désindenter la ligne ou sélection' },
    { keys: ['Entrée'], desc: 'Conserver ou augmenter l’indentation intelligente' },
    { keys: ['Ctrl', 'F'], mac: ['Cmd', 'F'], desc: 'Rechercher et remplacer dans le fichier actif' },
    { keys: ['Ctrl', 'S'], mac: ['Cmd', 'S'], desc: 'Enregistrer le projet manuellement' },
    { keys: ['(', '{', '[', '"', "'"], desc: 'Fermeture automatique des parenthèses, crochets et guillemets' },
  ];

  const isMac = typeof navigator !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.userAgent);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-[var(--bg-modal)] border border-[var(--border-color)] rounded-2xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col text-[var(--text-primary)]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-color)]">
          <div className="flex items-center gap-2">
            <Keyboard className="w-4 h-4 text-[var(--accent-text)]" />
            <h2 className="text-base font-semibold">Raccourcis Clavier</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-3 text-xs">
          {shortcuts.map((sc, i) => {
            const keyList = isMac && sc.mac ? sc.mac : sc.keys;
            return (
              <div
                key={i}
                className="flex items-center justify-between py-2 border-b border-[var(--border-color)] last:border-0"
              >
                <span className="text-[var(--text-secondary)] text-xs">{sc.desc}</span>
                <div className="flex items-center gap-1 shrink-0 ml-3">
                  {keyList.map((k, ki) => (
                    <kbd
                      key={ki}
                      className="px-2 py-0.5 bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-primary)] rounded font-mono text-[11px] font-semibold"
                    >
                      {k}
                    </kbd>
                  ))}
                </div>
              </div>
            );
          })}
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
