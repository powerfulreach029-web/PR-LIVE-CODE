import { Project } from '../types';

/**
 * Builds sandboxed HTML payload with console bridge and runtime error reporting
 */
export function buildPreviewDoc(project: Project): string {
  const cssLibs = project.libraries
    .filter((l) => l.enabled && l.category === 'css')
    .map((l) => `<link rel="stylesheet" href="${l.url}">`)
    .join('\n  ');

  const jsLibs = project.libraries
    .filter((l) => l.enabled && l.category === 'js')
    .map((l) => `<script src="${l.url}"></script>`)
    .join('\n  ');

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${project.title || 'Aperçu LiveCode'}</title>
  ${cssLibs}
  <style>
    /* Default reset to match modern expectations */
    *, *::before, *::after { box-sizing: border-box; }
    body { margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    ${project.css || ''}
  </style>
  <script>
    (function() {
      // Console interceptor for LiveCode Studio
      const originLog = console.log;
      const originWarn = console.warn;
      const originError = console.error;
      const originInfo = console.info;

      function formatArg(arg) {
        if (arg === null) return 'null';
        if (arg === undefined) return 'undefined';
        if (typeof arg === 'object') {
          try {
            return JSON.stringify(arg);
          } catch(e) {
            return String(arg);
          }
        }
        return String(arg);
      }

      function sendLog(type, args) {
        try {
          const stringifiedArgs = Array.from(args).map(formatArg);
          window.parent.postMessage({
            source: 'LIVECODE_CONSOLE',
            type: type,
            message: stringifiedArgs.join(' '),
            args: stringifiedArgs,
            timestamp: new Date().toLocaleTimeString('fr-FR')
          }, '*');
        } catch(err) {
          // Fallback
        }
      }

      function isTailwindPlayCdnWarning(args) {
        try {
          return Array.from(args).some(function(arg) {
            return typeof arg === 'string' && arg.indexOf('cdn.tailwindcss.com should not be used in production') !== -1;
          });
        } catch (e) {
          return false;
        }
      }

      console.log = function(...args) {
        originLog.apply(console, args);
        sendLog('log', args);
      };
      console.warn = function(...args) {
        if (isTailwindPlayCdnWarning(args)) return;
        originWarn.apply(console, args);
        sendLog('warn', args);
      };
      console.error = function(...args) {
        originError.apply(console, args);
        sendLog('error', args);
      };
      console.info = function(...args) {
        originInfo.apply(console, args);
        sendLog('info', args);
      };

      // Global uncaught error handler
      window.onerror = function(message, source, lineno, colno, error) {
        try {
          window.parent.postMessage({
            source: 'LIVECODE_CONSOLE',
            type: 'error',
            message: 'Erreur d\\'exécution: ' + message + (lineno ? ' (Ligne: ' + lineno + ')' : ''),
            timestamp: new Date().toLocaleTimeString('fr-FR')
          }, '*');
        } catch(e) {}
        return false;
      };

      window.addEventListener('unhandledrejection', function(event) {
        try {
          window.parent.postMessage({
            source: 'LIVECODE_CONSOLE',
            type: 'error',
            message: 'Promesse non gérée: ' + (event.reason ? (event.reason.message || String(event.reason)) : 'Erreur'),
            timestamp: new Date().toLocaleTimeString('fr-FR')
          }, '*');
        } catch(e) {}
      });
    })();
  </script>
  ${jsLibs}
</head>
<body>
  ${project.html || ''}
  <script>
    try {
      ${project.js || ''}
    } catch(err) {
      console.error("Erreur de script:", err.message || err);
    }
  </script>
</body>
</html>`;
}

/**
 * Creates clean standalone HTML export without console bridges
 */
export function buildExportDoc(project: Project): string {
  const cssLibs = project.libraries
    .filter((l) => l.enabled && l.category === 'css')
    .map((l) => `  <link rel="stylesheet" href="${l.url}">`)
    .join('\n');

  const jsLibs = project.libraries
    .filter((l) => l.enabled && l.category === 'js')
    .map((l) => `  <script src="${l.url}"></script>`)
    .join('\n');

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${project.title || 'Projet Exporté - LiveCode Studio'}</title>
${cssLibs ? cssLibs + '\n' : ''}  <style>
${project.css || ''}
  </style>
${jsLibs ? jsLibs + '\n' : ''}</head>
<body>
${project.html || ''}
  <script>
${project.js || ''}
  </script>
</body>
</html>`;
}
