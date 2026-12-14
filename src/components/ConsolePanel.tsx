import React, { useState } from 'react';
import { ConsoleMessage, LogType } from '../types';
import { 
  Trash2, 
  Search, 
  AlertCircle, 
  AlertTriangle, 
  Info, 
  Terminal, 
  Copy, 
  Check 
} from 'lucide-react';

interface ConsolePanelProps {
  logs: ConsoleMessage[];
  onClear: () => void;
}

export const ConsolePanel: React.FC<ConsolePanelProps> = ({ logs, onClear }) => {
  const [filter, setFilter] = useState<'all' | LogType>('all');
  const [search, setSearch] = useState('');
  const [copied, setCopied] = useState(false);

  const filteredLogs = logs.filter((log) => {
    if (filter !== 'all' && log.type !== filter) return false;
    if (search && !log.message.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const errorCount = logs.filter((l) => l.type === 'error').length;
  const warnCount = logs.filter((l) => l.type === 'warn').length;

  const copyAllLogs = () => {
    const text = logs
      .map((l) => `[${l.timestamp}] [${l.type.toUpperCase()}] ${l.message}`)
      .join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col h-full bg-[var(--bg-editor)] text-[var(--text-primary)] border-t border-[var(--border-color)]">
      {/* Console Toolbar */}
      <div className="flex flex-wrap items-center justify-between px-3 py-1.5 bg-[var(--bg-surface)] border-b border-[var(--border-color)] text-xs gap-2 select-none">
        {/* Left: Filter tabs */}
        <div className="flex items-center gap-1">
          <div className="flex items-center gap-1.5 mr-2 font-mono text-[var(--text-secondary)]">
            <Terminal className="w-3.5 h-3.5 text-[var(--accent-text)]" />
            <span className="font-semibold text-[var(--text-primary)]">Console</span>
          </div>

          <button
            onClick={() => setFilter('all')}
            className={`px-2 py-0.5 rounded text-[11px] font-medium transition ${
              filter === 'all'
                ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] font-semibold'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Tous ({logs.length})
          </button>

          <button
            onClick={() => setFilter('error')}
            className={`px-2 py-0.5 rounded text-[11px] font-medium transition flex items-center gap-1 ${
              filter === 'error'
                ? 'bg-rose-500/15 text-rose-500 font-semibold border border-rose-500/30'
                : errorCount > 0
                ? 'text-rose-500 hover:text-rose-400'
                : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
            }`}
          >
            <AlertCircle className="w-3 h-3" />
            <span>Erreurs ({errorCount})</span>
          </button>

          <button
            onClick={() => setFilter('warn')}
            className={`px-2 py-0.5 rounded text-[11px] font-medium transition flex items-center gap-1 ${
              filter === 'warn'
                ? 'bg-amber-500/15 text-amber-500 font-semibold border border-amber-500/30'
                : warnCount > 0
                ? 'text-amber-500 hover:text-amber-400'
                : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
            }`}
          >
            <AlertTriangle className="w-3 h-3" />
            <span>Alertes ({warnCount})</span>
          </button>

          <button
            onClick={() => setFilter('info')}
            className={`px-2 py-0.5 rounded text-[11px] font-medium transition flex items-center gap-1 ${
              filter === 'info'
                ? 'bg-sky-500/15 text-sky-500 font-semibold border border-sky-500/30'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Info className="w-3 h-3" />
            <span>Infos</span>
          </button>
        </div>

        {/* Right: Search, Copy, Clear */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[var(--bg-input)] border border-[var(--border-color)] rounded px-2 py-0.5 gap-1.5">
            <Search className="w-3 h-3 text-[var(--text-muted)]" />
            <input
              type="text"
              placeholder="Filtrer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none w-24 text-[11px]"
            />
          </div>

          <button
            onClick={copyAllLogs}
            disabled={logs.length === 0}
            title="Copier les logs"
            className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded transition disabled:opacity-40"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={onClear}
            disabled={logs.length === 0}
            title="Effacer la console"
            className="p-1 text-[var(--text-secondary)] hover:text-rose-500 hover:bg-[var(--bg-hover)] rounded transition disabled:opacity-40"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Console Log List */}
      <div className="flex-1 overflow-y-auto p-2 font-mono text-xs space-y-1 select-text">
        {filteredLogs.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-[var(--text-muted)] py-6 text-xs select-none">
            <Terminal className="w-5 h-5 mb-2 opacity-40" />
            <span>Aucun message dans la console pour l'instant</span>
            <span className="text-[11px] opacity-75 mt-1">
              Les appels <code className="text-[var(--text-secondary)]">console.log()</code> et erreurs d'exécution s'affichent ici
            </span>
          </div>
        ) : (
          filteredLogs.map((log) => {
            const isError = log.type === 'error';
            const isWarn = log.type === 'warn';
            const isInfo = log.type === 'info';

            return (
              <div
                key={log.id}
                className={`flex items-start gap-2 px-2.5 py-1.5 rounded transition ${
                  isError
                    ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                    : isWarn
                    ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                    : isInfo
                    ? 'bg-sky-500/10 text-sky-500 border border-sky-500/20'
                    : 'hover:bg-[var(--bg-surface)] text-[var(--text-primary)]'
                }`}
              >
                <div className="text-[10px] text-[var(--text-muted)] tabular-nums shrink-0 mt-0.5">
                  {log.timestamp}
                </div>

                <div className="shrink-0 mt-0.5">
                  {isError && <AlertCircle className="w-3.5 h-3.5 text-rose-500" />}
                  {isWarn && <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />}
                  {isInfo && <Info className="w-3.5 h-3.5 text-sky-500" />}
                  {log.type === 'log' && <span className="text-[var(--text-muted)] text-[10px]">›</span>}
                </div>

                <div className="flex-1 whitespace-pre-wrap break-all leading-relaxed">
                  {log.message}
                </div>

                {log.count > 1 && (
                  <span className="px-1.5 py-0.2 bg-[var(--bg-elevated)] text-[var(--text-primary)] rounded-full text-[10px] tabular-nums font-semibold shrink-0">
                    {log.count}
                  </span>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
