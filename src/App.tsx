import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Project,
  EditorTab,
  LayoutMode,
  ConsoleMessage,
  ExternalLibrary,
  AppThemeSettings,
} from './types';
import { TEMPLATES } from './constants/templates';
import { POPULAR_LIBRARIES } from './constants/libraries';
import { buildPreviewDoc } from './utils/bundler';
import { formatCode } from './utils/formatter';
import { Header } from './components/Header';
import { WorkspaceToolbar } from './components/WorkspaceToolbar';
import { CodeEditor } from './components/CodeEditor';
import { LivePreview } from './components/LivePreview';
import { ConsolePanel } from './components/ConsolePanel';
import { LibraryModal } from './components/LibraryModal';
import { TemplateModal } from './components/TemplateModal';
import { ProjectModal } from './components/ProjectModal';
import { ExportModal } from './components/ExportModal';
import { ShortcutsModal } from './components/ShortcutsModal';
import { SettingsModal } from './components/SettingsModal';
import { SnowfallOverlay, ChristmasGarland } from './components/ChristmasDecor';
import { OfflineIndicator } from './components/OfflineIndicator';

const STORAGE_PROJECTS_KEY = 'livecode_studio_projects_v1';
const STORAGE_CURRENT_KEY = 'livecode_studio_current_id_v1';
const STORAGE_THEME_KEY = 'livecode_studio_theme_v1';

const DEFAULT_THEME: AppThemeSettings = {
  mode: 'dark',
  accent: 'red',
  christmasMode: true,
  snowIntensity: 'gentle',
};

export default function App() {
  // Load initial projects from localStorage or default templates
  const [projects, setProjects] = useState<Project[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PROJECTS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback
    }
    return TEMPLATES;
  });

  const [currentId, setCurrentId] = useState<string>(() => {
    try {
      const savedId = localStorage.getItem(STORAGE_CURRENT_KEY);
      if (savedId) return savedId;
    } catch {
      // Fallback
    }
    return TEMPLATES[0].id;
  });

  // Active editor tab & layout
  const [activeTab, setActiveTab] = useState<EditorTab>('html');
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('split-horizontal');
  const [splitRatio, setSplitRatio] = useState<number>(50); // percentage for editor
  const [isDragging, setIsDragging] = useState(false);

  // Real-time console logs
  const [logs, setLogs] = useState<ConsoleMessage[]>([]);
  const [isCompiling, setIsCompiling] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<number>(Date.now());

  // Modals state
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [isLibraryModalOpen, setIsLibraryModalOpen] = useState(false);
  const [isShortcutsModalOpen, setIsShortcutsModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  // Theme & Christmas settings
  const [themeSettings, setThemeSettings] = useState<AppThemeSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...DEFAULT_THEME, ...parsed };
      }
    } catch {
      // Fallback
    }
    return DEFAULT_THEME;
  });

  // Sync theme attributes to root element and persist
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', themeSettings.mode);
    root.setAttribute('data-accent', themeSettings.accent);
    root.setAttribute('data-christmas', String(themeSettings.christmasMode));

    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.setAttribute(
        'content',
        themeSettings.mode === 'light' ? '#ffffff' : '#0b0f19'
      );
    }

    try {
      localStorage.setItem(STORAGE_THEME_KEY, JSON.stringify(themeSettings));
    } catch {
      // Ignore storage errors
    }
  }, [themeSettings]);

  // Active project
  const currentProject = projects.find((p) => p.id === currentId) || projects[0] || TEMPLATES[0];

  // Generated preview HTML
  const [previewHtml, setPreviewHtml] = useState<string>(() => buildPreviewDoc(currentProject));

  // Split resize container ref
  const splitContainerRef = useRef<HTMLDivElement>(null);

  // Check for shared code in URL hash on mount
  useEffect(() => {
    try {
      const hash = window.location.hash;
      if (hash.includes('code=')) {
        const encoded = hash.split('code=')[1];
        if (encoded) {
          const jsonStr = decodeURIComponent(encoded);
          const sharedData = JSON.parse(jsonStr);
          if (sharedData && (sharedData.html !== undefined || sharedData.js !== undefined)) {
            const sharedProject: Project = {
              id: 'shared-' + Date.now(),
              title: sharedData.title || 'Projet Partagé',
              description: 'Projet importé via lien de partage',
              html: sharedData.html || '',
              css: sharedData.css || '',
              js: sharedData.js || '',
              libraries: sharedData.libraries || POPULAR_LIBRARIES,
              createdAt: Date.now(),
              updatedAt: Date.now(),
              mode: 'tabs',
            };
            setProjects((prev) => [sharedProject, ...prev]);
            setCurrentId(sharedProject.id);
            // Clear hash clean URL
            window.history.replaceState(null, '', window.location.pathname);
          }
        }
      }
    } catch (err) {
      console.warn("Impossible de charger le projet partagé depuis l'URL:", err);
    }
  }, []);

  // Save projects to localStorage whenever modified
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(projects));
      localStorage.setItem(STORAGE_CURRENT_KEY, currentId);
      setLastSavedAt(Date.now());
    } catch (err) {
      console.error('Erreur lors de la sauvegarde locale:', err);
    }
  }, [projects, currentId]);

  // Real-time debounced compile of preview HTML
  useEffect(() => {
    setIsCompiling(true);
    const timer = setTimeout(() => {
      const doc = buildPreviewDoc(currentProject);
      setPreviewHtml(doc);
      setIsCompiling(false);
    }, 280);

    return () => clearTimeout(timer);
  }, [
    currentProject.html,
    currentProject.css,
    currentProject.js,
    currentProject.libraries,
    currentProject.title,
  ]);

  // Listen for console logs posted from the sandboxed iframe
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data && event.data.source === 'LIVECODE_CONSOLE') {
        const { type, message, args, timestamp } = event.data;
        setLogs((prev) => {
          // Check if identical to last log to increment counter
          if (prev.length > 0 && prev[prev.length - 1].message === message && prev[prev.length - 1].type === type) {
            const updated = [...prev];
            updated[updated.length - 1] = {
              ...updated[updated.length - 1],
              count: updated[updated.length - 1].count + 1,
              timestamp,
            };
            return updated;
          }
          return [
            ...prev.slice(-150), // keep latest 150 items
            {
              id: 'log-' + Date.now() + '-' + Math.random().toString(36).substring(2, 5),
              type: type || 'log',
              message: message || '',
              timestamp: timestamp || new Date().toLocaleTimeString('fr-FR'),
              count: 1,
              args,
            },
          ];
        });
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  // Project updating helper
  const updateCurrentProject = useCallback(
    (updater: (prev: Project) => Project) => {
      setProjects((all) =>
        all.map((p) => {
          if (p.id === currentId) {
            const updated = updater(p);
            return { ...updated, updatedAt: Date.now() };
          }
          return p;
        })
      );
    },
    [currentId]
  );

  // Update specific code content
  const handleCodeChange = (value: string) => {
    if (activeTab === 'html') {
      updateCurrentProject((p) => ({ ...p, html: value }));
    } else if (activeTab === 'css') {
      updateCurrentProject((p) => ({ ...p, css: value }));
    } else if (activeTab === 'js') {
      updateCurrentProject((p) => ({ ...p, js: value }));
    }
  };

  // Format code with js-beautify
  const handleFormatActiveTab = () => {
    if (activeTab === 'html') {
      const formatted = formatCode(currentProject.html, 'html');
      updateCurrentProject((p) => ({ ...p, html: formatted }));
    } else if (activeTab === 'css') {
      const formatted = formatCode(currentProject.css, 'css');
      updateCurrentProject((p) => ({ ...p, css: formatted }));
    } else if (activeTab === 'js') {
      const formatted = formatCode(currentProject.js, 'js');
      updateCurrentProject((p) => ({ ...p, js: formatted }));
    }
  };

  const handleFormatAll = () => {
    updateCurrentProject((p) => ({
      ...p,
      html: formatCode(p.html, 'html'),
      css: formatCode(p.css, 'css'),
      js: formatCode(p.js, 'js'),
    }));
  };

  // Library toggling
  const handleToggleLibrary = (libId: string) => {
    updateCurrentProject((p) => ({
      ...p,
      libraries: p.libraries.map((l) => (l.id === libId ? { ...l, enabled: !l.enabled } : l)),
    }));
  };

  const handleAddCustomLibrary = (lib: ExternalLibrary) => {
    updateCurrentProject((p) => ({
      ...p,
      libraries: [...p.libraries, lib],
    }));
  };

  const handleRemoveCustomLibrary = (libId: string) => {
    updateCurrentProject((p) => ({
      ...p,
      libraries: p.libraries.filter((l) => l.id !== libId),
    }));
  };

  // Create new blank project
  const handleCreateNew = () => {
    const newProj: Project = {
      id: 'proj-' + Date.now(),
      title: 'Nouveau Projet',
      description: 'Projet vierge',
      html: `<div class="p-8 text-center font-sans">\n  <h1 class="text-2xl font-bold">Bonjour le monde !</h1>\n  <p class="text-slate-500 mt-2">Commencez à coder ici...</p>\n</div>`,
      css: `body {\n  margin: 0;\n  background: #f8fafc;\n  color: #0f172a;\n}`,
      js: `console.log("Prêt à développer !");`,
      libraries: POPULAR_LIBRARIES.map((l) => ({ ...l, enabled: l.id === 'tailwind' })),
      createdAt: Date.now(),
      updatedAt: Date.now(),
      mode: 'tabs',
    };
    setProjects((prev) => [newProj, ...prev]);
    setCurrentId(newProj.id);
    setActiveTab('html');
    setLogs([]);
  };

  // Duplicate current project
  const handleDuplicateProject = (id: string) => {
    const target = projects.find((p) => p.id === id);
    if (!target) return;
    const duplicated: Project = {
      ...target,
      id: 'proj-' + Date.now(),
      title: `${target.title} (Copie)`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setProjects((prev) => [duplicated, ...prev]);
    setCurrentId(duplicated.id);
  };

  // Delete project
  const handleDeleteProject = (id: string) => {
    if (projects.length <= 1) return;
    const remaining = projects.filter((p) => p.id !== id);
    setProjects(remaining);
    if (currentId === id) {
      setCurrentId(remaining[0].id);
    }
  };

  // Import HTML
  const handleImportHtml = (content: string, fileName: string) => {
    // Parse style and script tags if possible
    let extractedHtml = content;
    let extractedCss = '';
    let extractedJs = '';

    const styleRegex = /<style[^>]*>([\s\S]*?)<\/style>/gi;
    const scriptRegex = /<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/gi;

    let styleMatch;
    while ((styleMatch = styleRegex.exec(content)) !== null) {
      extractedCss += styleMatch[1] + '\n';
    }

    let scriptMatch;
    while ((scriptMatch = scriptRegex.exec(content)) !== null) {
      extractedJs += scriptMatch[1] + '\n';
    }

    // Remove extracted styles and scripts from html body
    extractedHtml = extractedHtml
      .replace(styleRegex, '')
      .replace(scriptRegex, '')
      .trim();

    const newProject: Project = {
      id: 'imported-' + Date.now(),
      title: fileName || 'Fichier Importé',
      description: 'Importé depuis fichier local',
      html: extractedHtml || content,
      css: extractedCss,
      js: extractedJs,
      libraries: POPULAR_LIBRARIES,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      mode: 'tabs',
    };

    setProjects((prev) => [newProject, ...prev]);
    setCurrentId(newProject.id);
    setActiveTab('html');
  };

  // Handle template selection
  const handleSelectTemplate = (template: Project) => {
    const newProj: Project = {
      ...template,
      id: 'tpl-' + Date.now(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setProjects((prev) => [newProj, ...prev]);
    setCurrentId(newProj.id);
    setActiveTab('html');
    setLogs([]);
  };

  // Split resizer mouse events
  const startDragging = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !splitContainerRef.current) return;
      const rect = splitContainerRef.current.getBoundingClientRect();

      if (layoutMode === 'split-horizontal') {
        const newPercent = ((e.clientX - rect.left) / rect.width) * 100;
        setSplitRatio(Math.min(Math.max(newPercent, 20), 80));
      } else if (layoutMode === 'split-vertical') {
        const newPercent = ((e.clientY - rect.top) / rect.height) * 100;
        setSplitRatio(Math.min(Math.max(newPercent, 20), 80));
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, layoutMode]);

  // Current code value for active tab
  const getActiveCode = () => {
    if (activeTab === 'html') return currentProject.html;
    if (activeTab === 'css') return currentProject.css;
    if (activeTab === 'js') return currentProject.js;
    return '';
  };

  const errorLogsCount = logs.filter((l) => l.type === 'error').length;

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[var(--bg-app)] text-[var(--text-primary)] select-none relative">
      {/* Falling Snow Overlay (Pointer-events-none) */}
      <SnowfallOverlay
        enabled={themeSettings.christmasMode}
        mode={themeSettings.mode}
        intensity={themeSettings.snowIntensity}
      />

      {/* 1. Header (Strict Top Bar Contract) */}
      <Header
        onOpenProjects={() => setIsProjectModalOpen(true)}
        onOpenTemplates={() => setIsTemplateModalOpen(true)}
        onOpenLibraries={() => setIsLibraryModalOpen(true)}
        onOpenShortcuts={() => setIsShortcutsModalOpen(true)}
        onOpenSettings={() => setIsSettingsModalOpen(true)}
        onOpenExport={() => setIsExportModalOpen(true)}
        christmasMode={themeSettings.christmasMode}
      />

      {/* Festive Fairy Lights Garland */}
      <ChristmasGarland enabled={themeSettings.christmasMode} />

      {/* 2. Workspace Toolbar */}
      <WorkspaceToolbar
        title={currentProject.title}
        onUpdateTitle={(title) => updateCurrentProject((p) => ({ ...p, title }))}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        layoutMode={layoutMode}
        onSelectLayout={setLayoutMode}
        onFormatAll={handleFormatAll}
        errorCount={errorLogsCount}
        lastSavedAt={lastSavedAt}
        christmasMode={themeSettings.christmasMode}
      />

      {/* 3. Main Workspace Area (Split / Responsive Panes) */}
      <div
        ref={splitContainerRef}
        className={`flex-1 relative overflow-hidden flex ${
          layoutMode === 'split-vertical' ? 'flex-col' : 'flex-row'
        } ${isDragging ? 'select-none pointer-events-none' : ''}`}
      >
        {/* Editor Pane */}
        {layoutMode !== 'preview-only' && (
          <div
            style={
              layoutMode === 'split-horizontal'
                ? { width: `${splitRatio}%` }
                : layoutMode === 'split-vertical'
                ? { height: `${splitRatio}%` }
                : { width: '100%', height: '100%' }
            }
            className="flex flex-col overflow-hidden relative z-0"
          >
            {activeTab === 'console' ? (
              <ConsolePanel logs={logs} onClear={() => setLogs([])} />
            ) : (
              <CodeEditor
                key={`${currentProject.id}-${activeTab}`}
                value={getActiveCode()}
                onChange={handleCodeChange}
                language={activeTab}
                onFormat={handleFormatActiveTab}
              />
            )}
          </div>
        )}

        {/* Resizable Divider */}
        {(layoutMode === 'split-horizontal' || layoutMode === 'split-vertical') && (
          <div
            onMouseDown={startDragging}
            className={`shrink-0 z-20 group relative transition-colors ${
              layoutMode === 'split-horizontal'
                ? 'w-1.5 cursor-col-resize hover:bg-[var(--accent)] bg-[var(--border-color)]'
                : 'h-1.5 cursor-row-resize hover:bg-[var(--accent)] bg-[var(--border-color)]'
            } ${isDragging ? 'bg-[var(--accent)]' : ''}`}
          >
            {/* Center grab notch */}
            <div
              className={`absolute inset-0 m-auto bg-[var(--border-strong)] group-hover:bg-white rounded-full transition-colors ${
                layoutMode === 'split-horizontal' ? 'w-0.5 h-6' : 'h-0.5 w-6'
              }`}
            />
          </div>
        )}

        {/* Live Preview Pane */}
        {layoutMode !== 'editor-only' && (
          <div
            style={
              layoutMode === 'split-horizontal'
                ? { width: `${100 - splitRatio}%` }
                : layoutMode === 'split-vertical'
                ? { height: `${100 - splitRatio}%` }
                : { width: '100%', height: '100%' }
            }
            className="flex-1 flex flex-col overflow-hidden relative z-0"
          >
            <LivePreview
              htmlContent={previewHtml}
              isCompiling={isCompiling}
              onRefresh={() => {
                setIsCompiling(true);
                setPreviewHtml(buildPreviewDoc(currentProject));
                setTimeout(() => setIsCompiling(false), 200);
              }}
              errorCount={errorLogsCount}
            />
          </div>
        )}
      </div>

      {/* Modals */}
      <ProjectModal
        isOpen={isProjectModalOpen}
        onClose={() => setIsProjectModalOpen(false)}
        projects={projects}
        currentProjectId={currentProject.id}
        onSelectProject={(id) => {
          setCurrentId(id);
          setLogs([]);
        }}
        onCreateNew={handleCreateNew}
        onDuplicateProject={handleDuplicateProject}
        onDeleteProject={handleDeleteProject}
        onImportHtml={handleImportHtml}
      />

      <TemplateModal
        isOpen={isTemplateModalOpen}
        onClose={() => setIsTemplateModalOpen(false)}
        onSelectTemplate={handleSelectTemplate}
      />

      <LibraryModal
        isOpen={isLibraryModalOpen}
        onClose={() => setIsLibraryModalOpen(false)}
        libraries={currentProject.libraries}
        onToggleLibrary={handleToggleLibrary}
        onAddCustomLibrary={handleAddCustomLibrary}
        onRemoveCustomLibrary={handleRemoveCustomLibrary}
      />

      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        project={currentProject}
      />

      <ShortcutsModal
        isOpen={isShortcutsModalOpen}
        onClose={() => setIsShortcutsModalOpen(false)}
      />

      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        settings={themeSettings}
        onUpdateSettings={setThemeSettings}
      />

      <OfflineIndicator />
    </div>
  );
}
