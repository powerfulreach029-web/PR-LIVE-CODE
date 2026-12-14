import React, { useState } from 'react';
import { Project } from '../types';
import { buildExportDoc } from '../utils/bundler';
import { 
  X, 
  Download, 
  Copy, 
  Check, 
  Share2, 
  FileCode, 
  ExternalLink 
} from 'lucide-react';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: Project;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  project,
}) => {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedShareLink, setCopiedShareLink] = useState(false);

  if (!isOpen) return null;

  const standaloneHtml = buildExportDoc(project);

  const handleDownloadHtml = () => {
    const blob = new Blob([standaloneHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeTitle = (project.title || 'projet')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-');
    link.href = url;
    link.download = `${safeTitle}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(standaloneHtml);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const generateShareUrl = () => {
    try {
      const payload = {
        title: project.title,
        html: project.html,
        css: project.css,
        js: project.js,
        libraries: project.libraries,
      };
      const json = JSON.stringify(payload);
      const encoded = encodeURIComponent(json);
      const url = new URL(window.location.href);
      url.hash = `code=${encoded}`;
      return url.toString();
    } catch {
      return window.location.href;
    }
  };

  const handleCopyShareLink = () => {
    const url = generateShareUrl();
    navigator.clipboard.writeText(url);
    setCopiedShareLink(true);
    setTimeout(() => setCopiedShareLink(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-[var(--bg-modal)] border border-[var(--border-color)] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col text-[var(--text-primary)]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-color)]">
          <div>
            <h2 className="text-base font-semibold flex items-center gap-2">
              <Download className="w-4 h-4 text-[var(--accent-text)]" />
              <span>Exporter & Partager le Code</span>
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Téléchargez votre projet autonome ou copiez le code pour l'intégrer sur le web.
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
        <div className="p-6 space-y-4 text-xs">
          {/* Option 1: Download .html */}
          <div className="p-4 bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-xl flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="font-semibold text-[var(--text-primary)] text-xs flex items-center gap-1.5">
                <FileCode className="w-4 h-4 text-[var(--accent-text)]" />
                <span>Télécharger Fichier HTML Autonome</span>
              </div>
              <p className="text-[11px] text-[var(--text-secondary)] leading-normal">
                Génère un fichier <code className="text-[var(--accent-text)]">.html</code> prêt à être double-cliqué et ouvert dans n'importe quel navigateur.
              </p>
            </div>
            <button
              onClick={handleDownloadHtml}
              className="px-3.5 py-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-lg font-medium transition shrink-0 shadow-md"
            >
              Télécharger
            </button>
          </div>

          {/* Option 2: Copy unified code */}
          <div className="p-4 bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-xl flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="font-semibold text-[var(--text-primary)] text-xs flex items-center gap-1.5">
                <Copy className="w-4 h-4 text-sky-500" />
                <span>Copier le Code HTML Complet</span>
              </div>
              <p className="text-[11px] text-[var(--text-secondary)] leading-normal">
                Assemble HTML + balises &lt;style&gt; + balises &lt;script&gt; dans votre presse-papier.
              </p>
            </div>
            <button
              onClick={handleCopyCode}
              className="px-3.5 py-2 bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] rounded-lg font-medium transition shrink-0 flex items-center gap-1.5 border border-[var(--border-color)]"
            >
              {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedCode ? 'Copié !' : 'Copier'}</span>
            </button>
          </div>

          {/* Option 3: Shareable URL */}
          <div className="p-4 bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-xl flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="font-semibold text-[var(--text-primary)] text-xs flex items-center gap-1.5">
                <Share2 className="w-4 h-4 text-emerald-500" />
                <span>Lien de Partage Direct</span>
              </div>
              <p className="text-[11px] text-[var(--text-secondary)] leading-normal">
                Encapsule votre code dans un lien URL que vous pouvez envoyer ou mettre en favori.
              </p>
            </div>
            <button
              onClick={handleCopyShareLink}
              className="px-3.5 py-2 bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] rounded-lg font-medium transition shrink-0 flex items-center gap-1.5 border border-[var(--border-color)]"
            >
              {copiedShareLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copiedShareLink ? 'Lien copié !' : 'Partager'}</span>
            </button>
          </div>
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
