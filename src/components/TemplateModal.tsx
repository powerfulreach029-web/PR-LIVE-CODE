import React from 'react';
import { Project } from '../types';
import { TEMPLATES } from '../constants/templates';
import { X, Sparkles, LayoutTemplate, ArrowRight } from 'lucide-react';

interface TemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate: (template: Project) => void;
}

export const TemplateModal: React.FC<TemplateModalProps> = ({
  isOpen,
  onClose,
  onSelectTemplate,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-[var(--bg-modal)] border border-[var(--border-color)] rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] text-[var(--text-primary)]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-color)]">
          <div>
            <h2 className="text-base font-semibold flex items-center gap-2">
              <LayoutTemplate className="w-4 h-4 text-[var(--accent-text)]" />
              <span>Modèles de Démarrage Prêts à l'Emploi</span>
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Sélectionnez un projet interactif complet pour tester l'édition et le rendu en temps réel.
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
        <div className="p-6 overflow-y-auto space-y-4">
          <div className="grid sm:grid-cols-2 gap-3.5">
            {TEMPLATES.map((tpl) => (
              <div
                key={tpl.id}
                onClick={() => {
                  onSelectTemplate(tpl);
                  onClose();
                }}
                className="group p-4 bg-[var(--bg-surface)] hover:bg-[var(--accent-soft)] border border-[var(--border-color)] hover:border-[var(--accent-border)] rounded-xl cursor-pointer transition flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <h3 className="font-semibold text-[var(--text-primary)] text-xs group-hover:text-[var(--accent-text)] transition-colors">
                      {tpl.title}
                    </h3>
                    <Sparkles className="w-3.5 h-3.5 text-[var(--accent-text)] opacity-60 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                    {tpl.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-[var(--border-color)] flex items-center justify-between text-[11px] text-[var(--text-muted)] font-mono">
                  <span>
                    {tpl.libraries.filter((l) => l.enabled).map((l) => l.name.split(' ')[0]).join(', ') || 'Vanilla'}
                  </span>
                  <span className="flex items-center gap-1 text-[var(--accent-text)] group-hover:translate-x-0.5 transition-transform font-sans font-medium">
                    Charger <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-[var(--bg-surface)] border-t border-[var(--border-color)] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] rounded-lg transition font-medium text-xs"
          >
            Annuler
          </button>
        </div>
      </div>
    </div>
  );
};
