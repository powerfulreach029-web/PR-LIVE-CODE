import React, { useRef, useEffect, useState } from 'react';
import { DevicePreview } from '../types';
import { 
  RotateCw, 
  Maximize2, 
  Minimize2, 
  Smartphone, 
  Tablet, 
  Monitor, 
  Maximize, 
  ExternalLink 
} from 'lucide-react';

interface LivePreviewProps {
  htmlContent: string;
  isCompiling: boolean;
  onRefresh: () => void;
  errorCount: number;
}

export const LivePreview: React.FC<LivePreviewProps> = ({
  htmlContent,
  isCompiling,
  onRefresh,
  errorCount,
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [device, setDevice] = useState<DevicePreview>('responsive');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  // Update iframe document safely
  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    try {
      // Use srcdoc for instant, synchronous sandbox rendering
      iframe.srcdoc = htmlContent;
    } catch (e) {
      console.error("Erreur lors de l'injection dans le sandbox:", e);
    }
  }, [htmlContent]);

  // Track container dimensions
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        setDimensions({
          width: Math.round(containerRef.current.clientWidth),
          height: Math.round(containerRef.current.clientHeight),
        });
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  // Device dimension styling
  const getDeviceStyle = (): React.CSSProperties => {
    switch (device) {
      case 'mobile':
        return {
          width: '375px',
          height: '667px',
          maxWidth: '100%',
          maxHeight: '100%',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)',
          borderRadius: '24px',
          border: '10px solid #1e293b',
        };
      case 'tablet':
        return {
          width: '768px',
          height: '1024px',
          maxWidth: '100%',
          maxHeight: '100%',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)',
          borderRadius: '16px',
          border: '8px solid #1e293b',
        };
      case 'desktop':
        return {
          width: '1200px',
          height: '100%',
          maxWidth: '100%',
          borderRadius: '8px',
          border: '1px solid #334155',
        };
      case 'responsive':
      default:
        return {
          width: '100%',
          height: '100%',
          border: 'none',
        };
    }
  };

  return (
    <div
      className={`flex flex-col bg-[var(--bg-app)] text-[var(--text-primary)] h-full overflow-hidden ${
        isFullscreen ? 'fixed inset-0 z-50 bg-[var(--bg-app)]' : 'relative'
      }`}
    >
      {/* Live Preview Sub-header */}
      <div className="flex flex-wrap items-center justify-between px-3 py-1.5 bg-[var(--bg-surface)] border-b border-[var(--border-color)] text-xs select-none gap-2 shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[var(--text-primary)]">Aperçu Réel</span>
            <span className="text-[var(--text-muted)]">·</span>
            <span className="text-[11px] text-emerald-500 font-mono flex items-center gap-1 font-medium">
              <span>●</span>
              <span>{isCompiling ? 'Actualisation...' : 'En direct'}</span>
            </span>
          </div>

          {errorCount > 0 && (
            <span className="text-[11px] text-rose-500 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/30 font-mono">
              {errorCount} {errorCount > 1 ? 'erreurs' : 'erreur'}
            </span>
          )}
        </div>

        {/* Center: Device Switcher */}
        <div className="flex items-center bg-[var(--bg-app)] border border-[var(--border-color)] p-0.5 rounded-lg text-[var(--text-secondary)]">
          <button
            onClick={() => setDevice('responsive')}
            title="Fluide / Responsive (100%)"
            className={`px-2 py-1 rounded text-xs transition flex items-center gap-1 ${
              device === 'responsive'
                ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] font-medium shadow-sm'
                : 'hover:text-[var(--text-primary)]'
            }`}
          >
            <Maximize className="w-3 h-3" />
            <span className="hidden md:inline text-[11px]">Fluide</span>
          </button>
          <button
            onClick={() => setDevice('desktop')}
            title="Vue Ordinateur (1200px)"
            className={`px-2 py-1 rounded text-xs transition flex items-center gap-1 ${
              device === 'desktop'
                ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] font-medium shadow-sm'
                : 'hover:text-[var(--text-primary)]'
            }`}
          >
            <Monitor className="w-3 h-3" />
            <span className="hidden md:inline text-[11px]">Bureau</span>
          </button>
          <button
            onClick={() => setDevice('tablet')}
            title="Vue Tablette (768px)"
            className={`px-2 py-1 rounded text-xs transition flex items-center gap-1 ${
              device === 'tablet'
                ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] font-medium shadow-sm'
                : 'hover:text-[var(--text-primary)]'
            }`}
          >
            <Tablet className="w-3 h-3" />
            <span className="hidden md:inline text-[11px]">Tablette</span>
          </button>
          <button
            onClick={() => setDevice('mobile')}
            title="Vue Mobile (375px)"
            className={`px-2 py-1 rounded text-xs transition flex items-center gap-1 ${
              device === 'mobile'
                ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] font-medium shadow-sm'
                : 'hover:text-[var(--text-primary)]'
            }`}
          >
            <Smartphone className="w-3 h-3" />
            <span className="hidden md:inline text-[11px]">Mobile</span>
          </button>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1">
          <button
            onClick={onRefresh}
            title="Forcer le rechargement"
            className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded transition"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isCompiling ? 'animate-spin text-[var(--accent-text)]' : ''}`} />
          </button>
          <button
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Quitter le plein écran' : 'Plein écran'}
            className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded transition"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Frame Container */}
      <div
        ref={containerRef}
        className="flex-1 p-2 sm:p-4 flex items-center justify-center overflow-auto relative"
        style={{ backgroundColor: 'var(--bg-preview-stage)' }}
      >
        <div
          style={getDeviceStyle()}
          className="relative transition-all duration-200 overflow-hidden bg-white flex flex-col"
        >
          {device === 'mobile' && (
            <div className="w-full bg-slate-900 text-slate-400 text-[10px] py-1 px-4 flex justify-between items-center shrink-0 border-b border-slate-800 select-none">
              <span className="font-mono">09:41</span>
              <div className="w-12 h-2.5 bg-slate-800 rounded-full mx-auto"></div>
              <span>100%</span>
            </div>
          )}

          <iframe
            ref={iframeRef}
            title="Aperçu en temps réel"
            sandbox="allow-scripts allow-modals allow-forms allow-same-origin"
            className="w-full h-full border-none flex-1 bg-white"
          />
        </div>
      </div>

      {/* Footer dimension indicator */}
      <div className="px-3 py-1 bg-[var(--bg-surface)] border-t border-[var(--border-color)] text-[11px] font-mono text-[var(--text-muted)] flex justify-between select-none">
        <span>
          Zone d'affichage:{' '}
          <span className="text-[var(--text-secondary)] tabular-nums">
            {device === 'responsive'
              ? `${dimensions.width} × ${dimensions.height}px`
              : device === 'desktop'
              ? '1200px'
              : device === 'tablet'
              ? '768 × 1024px'
              : '375 × 667px'}
          </span>
        </span>
        <span>Sandbox isolé</span>
      </div>
    </div>
  );
};
