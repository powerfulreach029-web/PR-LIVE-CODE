import React, { useRef } from 'react';
import { Project } from '../types';
import { 
  X, 
  Plus, 
  Upload, 
  Trash2, 
  Copy, 
  Calendar, 
  FolderGit2, 
  ArrowRight 
} from 'lucide-react';

interface ProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  projects: Project[];
  currentProjectId: string;
  onSelectProject: (id: string) => void;
  onCreateNew: () => void;
  onDuplicateProject: (id: string) => void;
  onDeleteProject: (id: string) => void;
  onImportHtml: (content: string, fileName: string) => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({
  isOpen,
  onClose,
  projects,
  currentProjectId,
  onSelectProject,
  onCreateNew,
  onDuplicateProject,
  onDeleteProject,
  onImportHtml,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        onImportHtml(content, file.name.replace(/\.[^/.]+$/, ''));
        onClose();
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-[var(--bg-modal)] border border-[var(--border-color)] rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] text-[var(--text-primary)]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-color)]">
          <div>
            <h2 className="text-base font-semibold flex items-center gap-2">
              <FolderGit2 className="w-4 h-4 text-[var(--accent-text)]" />
              <span>Gestionnaire de Projets</span>
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Vos projets sont sauvegardés automatiquement dans votre navigateur local.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action bar */}
        <div className="px-6 py-3 bg-[var(--bg-surface)] border-b border-[var(--border-color)] flex gap-3">
          <button
            onClick={() => {
              onCreateNew();
              onClose();
            }}
            className="flex-1 py-2 px-3 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-lg text-xs font-medium transition flex items-center justify-center gap-1.5 shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Nouveau Projet Vierge</span>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="py-2 px-4 bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] rounded-lg text-xs font-medium transition flex items-center justify-center gap-1.5 border border-[var(--border-color)]"
          >
            <Upload className="w-4 h-4" />
            <span>Importer (.html)</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".html,.htm"
            onChange={handleFileUpload}
            className="hidden"
          />
        </div>

        {/* List of projects */}
        <div className="p-6 overflow-y-auto space-y-2.5">
          {projects.length === 0 ? (
            <div className="text-center py-8 text-[var(--text-muted)] text-xs">
              Aucun projet sauvegardé. Cliquez sur « Nouveau Projet » pour commencer.
            </div>
          ) : (
            projects.map((proj) => {
              const isCurrent = proj.id === currentProjectId;
              const formattedDate = new Date(proj.updatedAt).toLocaleDateString('fr-FR', {
                day: '2-digit',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit',
              });

              return (
                <div
                  key={proj.id}
                  className={`flex items-center justify-between p-3.5 rounded-xl border transition ${
                    isCurrent
                      ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--text-primary)]'
                      : 'bg-[var(--bg-surface)] border-[var(--border-color)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div
                    onClick={() => {
                      onSelectProject(proj.id);
                      onClose();
                    }}
                    className="flex-1 cursor-pointer pr-3"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-xs text-[var(--text-primary)]">{proj.title}</span>
                      {isCurrent && (
                        <span className="px-1.5 py-0.2 bg-[var(--accent)] text-white text-[10px] rounded font-medium">
                          Actuel
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-[var(--text-muted)] mt-1">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>{formattedDate}</span>
                      </span>
                      <span>·</span>
                      <span className="font-mono text-[10px]">
                        {(proj.html.length + proj.css.length + proj.js.length).toLocaleString()}{' '}
                        octets
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => onDuplicateProject(proj.id)}
                      title="Dupliquer ce projet"
                      className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded transition"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>

                    {projects.length > 1 && (
                      <button
                        onClick={() => onDeleteProject(proj.id)}
                        title="Supprimer ce projet"
                        className="p-1.5 text-[var(--text-secondary)] hover:text-rose-500 hover:bg-[var(--bg-hover)] rounded transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <button
                      onClick={() => {
                        onSelectProject(proj.id);
                        onClose();
                      }}
                      className="ml-1 px-2.5 py-1 bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] rounded text-xs font-medium flex items-center gap-1 transition border border-[var(--border-color)]"
                    >
                      <span>Ouvrir</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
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
