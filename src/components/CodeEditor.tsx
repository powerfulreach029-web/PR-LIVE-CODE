import React, { useState, useRef, useEffect, useCallback } from 'react';
import Prism from 'prismjs';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-markup';
import 'prismjs/components/prism-json';
import { 
  Search, 
  Replace, 
  X, 
  Copy, 
  Check, 
  Wand2, 
  ArrowDown, 
  ArrowUp 
} from 'lucide-react';

interface CodeEditorProps {
  value: string;
  onChange: (val: string) => void;
  language: 'html' | 'css' | 'js';
  onFormat?: () => void;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  value,
  onChange,
  language,
  onFormat,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);

  const [cursorPos, setCursorPos] = useState({ line: 1, col: 1 });
  const [copied, setCopied] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [replaceQuery, setReplaceQuery] = useState('');
  const [matchCount, setMatchCount] = useState(0);

  // Map language to Prism grammar
  const grammarName = language === 'html' ? 'markup' : language === 'css' ? 'css' : 'javascript';

  // Highlighted code with Prism
  const highlightedCode = React.useMemo(() => {
    try {
      const grammar = Prism.languages[grammarName] || Prism.languages.markup;
      return Prism.highlight(value || '', grammar, grammarName);
    } catch {
      return value || '';
    }
  }, [value, grammarName]);

  // Synchronize scroll between textarea, pre, and line numbers
  const handleScroll = () => {
    if (!textareaRef.current) return;
    const { scrollTop, scrollLeft } = textareaRef.current;
    if (preRef.current) {
      preRef.current.scrollTop = scrollTop;
      preRef.current.scrollLeft = scrollLeft;
    }
    if (lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = scrollTop;
    }
  };

  // Update cursor position line & column
  const updateCursorPosition = () => {
    if (!textareaRef.current) return;
    const pos = textareaRef.current.selectionStart;
    const textBefore = value.substring(0, pos);
    const lines = textBefore.split('\n');
    setCursorPos({
      line: lines.length,
      col: lines[lines.length - 1].length + 1,
    });
  };

  // Auto-close brackets, handles Tab/Shift-Tab, and auto-indent on Enter
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const { selectionStart, selectionEnd } = textarea;

    // Handle Ctrl+F / Cmd+F for search
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
      e.preventDefault();
      setShowSearch(true);
      return;
    }

    // Handle Tab and Shift-Tab
    if (e.key === 'Tab') {
      e.preventDefault();
      if (!e.shiftKey) {
        // Tab indent
        if (selectionStart === selectionEnd) {
          const newVal = value.substring(0, selectionStart) + '  ' + value.substring(selectionEnd);
          onChange(newVal);
          setTimeout(() => {
            textarea.selectionStart = textarea.selectionEnd = selectionStart + 2;
            updateCursorPosition();
          }, 0);
        } else {
          // Multiline indent
          const startLine = value.lastIndexOf('\n', selectionStart - 1) + 1;
          const endLine = value.indexOf('\n', selectionEnd);
          const effectiveEnd = endLine === -1 ? value.length : endLine;
          const selectedText = value.substring(startLine, effectiveEnd);
          const lines = selectedText.split('\n');
          const indented = lines.map((l) => '  ' + l).join('\n');
          const newVal = value.substring(0, startLine) + indented + value.substring(effectiveEnd);
          onChange(newVal);
        }
      } else {
        // Shift + Tab dedent
        const startLine = value.lastIndexOf('\n', selectionStart - 1) + 1;
        const endLine = value.indexOf('\n', selectionEnd);
        const effectiveEnd = endLine === -1 ? value.length : endLine;
        const selectedText = value.substring(startLine, effectiveEnd);
        const lines = selectedText.split('\n');
        const dedented = lines
          .map((l) => (l.startsWith('  ') ? l.substring(2) : l.startsWith(' ') ? l.substring(1) : l))
          .join('\n');
        const newVal = value.substring(0, startLine) + dedented + value.substring(effectiveEnd);
        onChange(newVal);
      }
      return;
    }

    // Handle Enter auto-indentation
    if (e.key === 'Enter') {
      const lineStart = value.lastIndexOf('\n', selectionStart - 1) + 1;
      const currentLine = value.substring(lineStart, selectionStart);
      const match = currentLine.match(/^\s*/);
      let indent = match ? match[0] : '';
      const lastChar = currentLine.trim().slice(-1);

      // Increase indent if previous line ends with opening bracket or colon
      if (['{', '[', '(', ':'].includes(lastChar)) {
        indent += '  ';
      }

      e.preventDefault();
      const insertText = '\n' + indent;
      const newVal = value.substring(0, selectionStart) + insertText + value.substring(selectionEnd);
      onChange(newVal);
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = selectionStart + insertText.length;
        updateCursorPosition();
      }, 0);
      return;
    }

    // Auto-closing brackets and quotes
    const pairs: Record<string, string> = {
      '(': ')',
      '{': '}',
      '[': ']',
      '"': '"',
      "'": "'",
      '`': '`',
    };

    if (pairs[e.key] && selectionStart === selectionEnd) {
      e.preventDefault();
      const closeChar = pairs[e.key];
      const newVal = value.substring(0, selectionStart) + e.key + closeChar + value.substring(selectionEnd);
      onChange(newVal);
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = selectionStart + 1;
        updateCursorPosition();
      }, 0);
      return;
    }
  };

  // Search logic
  useEffect(() => {
    if (!searchQuery) {
      setMatchCount(0);
      return;
    }
    try {
      const regex = new RegExp(searchQuery, 'gi');
      const matches = value.match(regex);
      setMatchCount(matches ? matches.length : 0);
    } catch {
      setMatchCount(0);
    }
  }, [searchQuery, value]);

  const findNext = useCallback((direction: 'next' | 'prev') => {
    if (!textareaRef.current || !searchQuery) return;
    const text = value;
    const currentPos = textareaRef.current.selectionStart;
    const query = searchQuery.toLowerCase();

    if (direction === 'next') {
      const nextIndex = text.toLowerCase().indexOf(query, currentPos + 1);
      if (nextIndex !== -1) {
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(nextIndex, nextIndex + searchQuery.length);
        updateCursorPosition();
      } else {
        // wrap around
        const wrapIndex = text.toLowerCase().indexOf(query, 0);
        if (wrapIndex !== -1) {
          textareaRef.current.focus();
          textareaRef.current.setSelectionRange(wrapIndex, wrapIndex + searchQuery.length);
          updateCursorPosition();
        }
      }
    } else {
      const textBefore = text.substring(0, currentPos);
      const prevIndex = textBefore.toLowerCase().lastIndexOf(query);
      if (prevIndex !== -1) {
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(prevIndex, prevIndex + searchQuery.length);
        updateCursorPosition();
      }
    }
  }, [value, searchQuery]);

  const handleReplace = () => {
    if (!textareaRef.current || !searchQuery) return;
    const selStart = textareaRef.current.selectionStart;
    const selEnd = textareaRef.current.selectionEnd;
    const selected = value.substring(selStart, selEnd);

    if (selected.toLowerCase() === searchQuery.toLowerCase()) {
      const newVal = value.substring(0, selStart) + replaceQuery + value.substring(selEnd);
      onChange(newVal);
      setTimeout(() => findNext('next'), 50);
    } else {
      findNext('next');
    }
  };

  const handleReplaceAll = () => {
    if (!searchQuery) return;
    try {
      const regex = new RegExp(searchQuery, 'gi');
      const newVal = value.replace(regex, replaceQuery);
      onChange(newVal);
    } catch {
      // Ignored
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Calculate line count
  const lines = value.split('\n');
  const lineCount = Math.max(lines.length, 1);

  return (
    <div className="flex flex-col h-full bg-[var(--bg-editor)] text-[var(--text-primary)] relative overflow-hidden select-text">
      {/* Editor Sub-toolbar with search, format, copy */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-[var(--bg-surface)] border-b border-[var(--border-color)] text-xs">
        <div className="flex items-center gap-2 text-[var(--text-secondary)]">
          <span className="font-mono text-[var(--text-primary)] font-medium">
            {language.toUpperCase()}
          </span>
          <span className="text-[var(--text-muted)]">·</span>
          <span className="tabular-nums font-mono text-[11px]">
            {lineCount} {lineCount > 1 ? 'lignes' : 'ligne'}
          </span>
        </div>

        <div className="flex items-center gap-1">
          {onFormat && (
            <button
              onClick={onFormat}
              title="Formater le code (js-beautify)"
              className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--accent-text)] hover:bg-[var(--bg-hover)] rounded transition flex items-center gap-1"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline text-[11px]">Formater</span>
            </button>
          )}

          <button
            onClick={() => setShowSearch(!showSearch)}
            title="Rechercher / Remplacer (Ctrl+F)"
            className={`p-1.5 rounded transition flex items-center gap-1 ${
              showSearch
                ? 'text-[var(--accent-text)] bg-[var(--accent-soft)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={copyToClipboard}
            title="Copier le code"
            className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded transition flex items-center gap-1"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Search & Replace Floating Bar */}
      {showSearch && (
        <div className="px-3 py-2 bg-[var(--bg-surface)] border-b border-[var(--border-color)] flex flex-wrap items-center gap-2 text-xs z-20 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="flex items-center bg-[var(--bg-input)] border border-[var(--border-color)] rounded px-2 py-1 gap-1.5">
            <Search className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
            <input
              type="text"
              placeholder="Rechercher..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') findNext(e.shiftKey ? 'prev' : 'next');
                if (e.key === 'Escape') setShowSearch(false);
              }}
              className="bg-transparent text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none w-36 text-xs font-mono"
              autoFocus
            />
            {matchCount > 0 && (
              <span className="text-[10px] text-[var(--accent-text)] font-mono tabular-nums">
                {matchCount}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => findNext('prev')}
              title="Précédent"
              className="p-1 bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] rounded"
            >
              <ArrowUp className="w-3 h-3" />
            </button>
            <button
              onClick={() => findNext('next')}
              title="Suivant"
              className="p-1 bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] rounded"
            >
              <ArrowDown className="w-3 h-3" />
            </button>
          </div>

          <div className="flex items-center bg-[var(--bg-input)] border border-[var(--border-color)] rounded px-2 py-1 gap-1.5">
            <Replace className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
            <input
              type="text"
              placeholder="Remplacer par..."
              value={replaceQuery}
              onChange={(e) => setReplaceQuery(e.target.value)}
              className="bg-transparent text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none w-36 text-xs font-mono"
            />
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={handleReplace}
              className="px-2 py-1 bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] rounded text-[11px]"
            >
              Remplacer
            </button>
            <button
              onClick={handleReplaceAll}
              className="px-2 py-1 bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] rounded text-[11px]"
            >
              Tout
            </button>
            <button
              onClick={() => setShowSearch(false)}
              className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] ml-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Editor Body with Line Numbers + Synchronized Overlay */}
      <div className="relative flex-1 flex overflow-hidden">
        {/* Line Numbers Gutter */}
        <div
          ref={lineNumbersRef}
          aria-hidden="true"
          className="w-12 bg-[var(--bg-gutter)] border-r border-[var(--border-color)] py-3 text-right pr-3 select-none text-[12px] font-mono text-[var(--text-muted)] overflow-hidden shrink-0"
          style={{ lineHeight: '21px' }}
        >
          {Array.from({ length: lineCount }).map((_, i) => {
            const lineNum = i + 1;
            const isCurrent = lineNum === cursorPos.line;
            return (
              <div
                key={lineNum}
                className={
                  isCurrent
                    ? 'text-[var(--accent-text)] font-semibold bg-[var(--accent-soft)] -mr-3 pr-3'
                    : ''
                }
              >
                {lineNum}
              </div>
            );
          })}
        </div>

        {/* Text Area and Prism Code Area Container */}
        <div className="relative flex-1 h-full overflow-hidden">
          {/* Syntax Highlighted Presentation Layer */}
          <pre
            ref={preRef}
            aria-hidden="true"
            className="absolute inset-0 m-0 p-3 bg-transparent text-[var(--text-primary)] font-mono text-[13px] overflow-hidden whitespace-pre pointer-events-none select-none"
            style={{
              lineHeight: '21px',
              tabSize: 2,
            }}
          >
            <code
              className={`language-${grammarName}`}
              dangerouslySetInnerHTML={{ __html: highlightedCode + '\n' }}
            />
          </pre>

          {/* Interactive Textarea Layer */}
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => {
              onChange(e.target.value);
              updateCursorPosition();
            }}
            onScroll={handleScroll}
            onKeyDown={handleKeyDown}
            onKeyUp={updateCursorPosition}
            onClick={updateCursorPosition}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            className="absolute inset-0 m-0 p-3 bg-transparent text-transparent font-mono text-[13px] resize-none border-none outline-none overflow-auto whitespace-pre z-10"
            style={{
              lineHeight: '21px',
              tabSize: 2,
              caretColor: 'var(--caret-color)',
            }}
            placeholder={`Écrivez votre code ${language.toUpperCase()} ici...`}
          />
        </div>
      </div>

      {/* Editor Status Bar */}
      <div className="flex items-center justify-between px-4 py-1 bg-[var(--bg-surface)] border-t border-[var(--border-color)] text-[11px] font-mono text-[var(--text-muted)] shrink-0 select-none">
        <div className="flex items-center gap-3">
          <span>
            Ln <span className="text-[var(--text-primary)] font-medium tabular-nums">{cursorPos.line}</span>, Col{' '}
            <span className="text-[var(--text-primary)] font-medium tabular-nums">{cursorPos.col}</span>
          </span>
          <span>·</span>
          <span>
            <span className="text-[var(--text-primary)] tabular-nums">{value.length}</span> caractères
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span>UTF-8</span>
          <span>·</span>
          <span>Espaces: 2</span>
        </div>
      </div>
    </div>
  );
};
