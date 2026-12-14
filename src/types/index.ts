export type EditorTab = 'html' | 'css' | 'js' | 'console';

export type LayoutMode = 'split-horizontal' | 'split-vertical' | 'editor-only' | 'preview-only';

export type DevicePreview = 'responsive' | 'desktop' | 'tablet' | 'mobile';

export type ProjectMode = 'tabs' | 'single';

export interface ExternalLibrary {
  id: string;
  name: string;
  category: 'css' | 'js';
  url: string;
  description: string;
  enabled: boolean;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  html: string;
  css: string;
  js: string;
  libraries: ExternalLibrary[];
  createdAt: number;
  updatedAt: number;
  mode: ProjectMode;
}

export type LogType = 'log' | 'info' | 'warn' | 'error';

export interface ConsoleMessage {
  id: string;
  type: LogType;
  message: string;
  timestamp: string;
  count: number;
  args?: string[];
}

export type ThemeMode = 'dark' | 'light';

export type AccentColor = 'red' | 'blue' | 'purple' | 'green' | 'indigo' | 'amber';

export interface AppThemeSettings {
  mode: ThemeMode;
  accent: AccentColor;
  christmasMode: boolean;
  snowIntensity: 'gentle' | 'festive';
}

