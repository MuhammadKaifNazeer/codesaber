"use client";

import * as React from "react";
import Editor, {
  type BeforeMount,
  type OnMount,
} from "@monaco-editor/react";
import { Loader2 } from "lucide-react";
import { useTheme } from "next-themes";

import { LANGUAGE_META, type ProjectFile } from "@/lib/types";

export interface CursorPosition {
  line: number;
  column: number;
}

interface CodeEditorProps {
  file: ProjectFile;
  fontSize: number;
  wordWrap: boolean;
  minimap: boolean;
  tabSize: number;
  onChange: (value: string) => void;
  onCursorChange: (position: CursorPosition) => void;
  onSave: () => void;
}

const LIGHT_RULES = [
  { token: "comment", foreground: "8a8a94", fontStyle: "italic" },
  { token: "keyword", foreground: "7c3aed" },
  { token: "string", foreground: "15803d" },
  { token: "number", foreground: "b45309" },
  { token: "tag", foreground: "be185d" },
  { token: "attribute.name", foreground: "0369a1" },
  { token: "attribute.value", foreground: "15803d" },
  { token: "delimiter", foreground: "6b7280" },
  { token: "type", foreground: "0e7490" },
  { token: "type.identifier", foreground: "0e7490" },
  { token: "variable", foreground: "1f2937" },
  { token: "variable.predefined", foreground: "7c3aed" },
  { token: "function", foreground: "4338ca" },
  { token: "identifier", foreground: "1f2937" },
];

const DARK_RULES = [
  { token: "comment", foreground: "71717a", fontStyle: "italic" },
  { token: "keyword", foreground: "c4b5fd" },
  { token: "string", foreground: "86efac" },
  { token: "number", foreground: "fbbf24" },
  { token: "tag", foreground: "f0abfc" },
  { token: "attribute.name", foreground: "7dd3fc" },
  { token: "attribute.value", foreground: "86efac" },
  { token: "delimiter", foreground: "71717a" },
  { token: "type", foreground: "67e8f9" },
  { token: "type.identifier", foreground: "67e8f9" },
  { token: "variable", foreground: "e4e4e7" },
  { token: "variable.predefined", foreground: "c4b5fd" },
  { token: "function", foreground: "a5b4fc" },
  { token: "identifier", foreground: "d4d4d8" },
];

const beforeMount: BeforeMount = (monaco) => {
  monaco.editor.defineTheme("codeforge-dark", {
    base: "vs-dark",
    inherit: true,
    rules: DARK_RULES,
    colors: {
      "editor.background": "#0c0c0e",
      "editor.foreground": "#d4d4d8",
      "editorLineNumber.foreground": "#3f3f46",
      "editorLineNumber.activeForeground": "#a1a1aa",
      "editor.lineHighlightBackground": "#16161a",
      "editor.lineHighlightBorder": "#00000000",
      "editor.selectionBackground": "#6d28d955",
      "editor.inactiveSelectionBackground": "#3f3f4644",
      "editor.selectionHighlightBackground": "#6d28d933",
      "editorCursor.foreground": "#a78bfa",
      "editorIndentGuide.background1": "#1f1f24",
      "editorIndentGuide.activeBackground1": "#3f3f46",
      "editorBracketHighlight.foreground1": "#c4b5fd",
      "editorBracketHighlight.foreground2": "#7dd3fc",
      "editorBracketHighlight.foreground3": "#fbbf24",
      "editorGutter.background": "#0c0c0e",
      "editorWidget.background": "#18181b",
      "editorWidget.border": "#2e2e33",
      "editorSuggestWidget.background": "#18181b",
      "editorSuggestWidget.border": "#2e2e33",
      "editorSuggestWidget.selectedBackground": "#27272a",
      "editorHoverWidget.background": "#18181b",
      "editorHoverWidget.border": "#2e2e33",
      "minimap.background": "#0c0c0e",
      "scrollbarSlider.background": "#3f3f4655",
      "scrollbarSlider.hoverBackground": "#52525b88",
      "scrollbarSlider.activeBackground": "#71717a99",
      "editorOverviewRuler.border": "#00000000",
      "editor.findMatchBackground": "#a78bfa55",
      "editor.findMatchHighlightBackground": "#a78bfa33",
    },
  });

  monaco.editor.defineTheme("codeforge-light", {
    base: "vs",
    inherit: true,
    rules: LIGHT_RULES,
    colors: {
      "editor.background": "#ffffff",
      "editor.foreground": "#27272a",
      "editorLineNumber.foreground": "#b4b4bb",
      "editorLineNumber.activeForeground": "#52525b",
      "editor.lineHighlightBackground": "#f6f6f8",
      "editor.lineHighlightBorder": "#00000000",
      "editor.selectionBackground": "#7c3aed26",
      "editor.inactiveSelectionBackground": "#7c3aed14",
      "editor.selectionHighlightBackground": "#7c3aed14",
      "editorCursor.foreground": "#7c3aed",
      "editorIndentGuide.background1": "#ececf0",
      "editorIndentGuide.activeBackground1": "#d4d4d8",
      "editorBracketHighlight.foreground1": "#7c3aed",
      "editorBracketHighlight.foreground2": "#0369a1",
      "editorBracketHighlight.foreground3": "#b45309",
      "editorGutter.background": "#ffffff",
      "editorWidget.background": "#ffffff",
      "editorWidget.border": "#e4e4e7",
      "editorSuggestWidget.background": "#ffffff",
      "editorSuggestWidget.border": "#e4e4e7",
      "editorSuggestWidget.selectedBackground": "#f4f4f5",
      "editorHoverWidget.background": "#ffffff",
      "editorHoverWidget.border": "#e4e4e7",
      "minimap.background": "#ffffff",
      "scrollbarSlider.background": "#a1a1aa44",
      "scrollbarSlider.hoverBackground": "#a1a1aa66",
      "scrollbarSlider.activeBackground": "#a1a1aa88",
      "editorOverviewRuler.border": "#00000000",
      "editor.findMatchBackground": "#7c3aed33",
      "editor.findMatchHighlightBackground": "#7c3aed1f",
    },
  });
};

export function CodeEditor({
  file,
  fontSize,
  wordWrap,
  minimap,
  tabSize,
  onChange,
  onCursorChange,
  onSave,
}: CodeEditorProps) {
  const { resolvedTheme } = useTheme();
  const saveRef = React.useRef(onSave);
  const cursorRef = React.useRef(onCursorChange);

  React.useEffect(() => {
    saveRef.current = onSave;
    cursorRef.current = onCursorChange;
  }, [onSave, onCursorChange]);

  const handleMount: OnMount = React.useCallback(
    (editor, monaco) => {
      editor.addCommand(
        monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS,
        () => saveRef.current(),
      );

      const position = editor.getPosition();
      if (position) {
        cursorRef.current({
          line: position.lineNumber,
          column: position.column,
        });
      }

      const disposable = editor.onDidChangeCursorPosition((event) => {
        cursorRef.current({
          line: event.position.lineNumber,
          column: event.position.column,
        });
      });

      editor.onDidDispose(() => disposable.dispose());
    },
    [],
  );

  return (
    <div className="h-full w-full">
      <Editor
        path={file.id}
        language={LANGUAGE_META[file.language].monaco}
        value={file.content}
        theme={resolvedTheme === "light" ? "codeforge-light" : "codeforge-dark"}
        beforeMount={beforeMount}
        onMount={handleMount}
        onChange={(value) => onChange(value ?? "")}
        loading={
          <div className="flex h-full items-center justify-center gap-2 bg-editor text-xs text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            Loading editor…
          </div>
        }
        options={{
          automaticLayout: true,
          fontFamily:
            "'Geist Mono', 'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
          fontSize,
          fontLigatures: true,
          tabSize,
          wordWrap: wordWrap ? "on" : "off",
          minimap: {
            enabled: minimap,
            renderCharacters: false,
            maxColumn: 80,
            showSlider: "mouseover",
          },
          padding: { top: 16, bottom: 16 },
          smoothScrolling: true,
          cursorBlinking: "smooth",
          cursorSmoothCaretAnimation: "on",
          cursorWidth: 2,
          renderLineHighlight: "all",
          renderWhitespace: "selection",
          bracketPairColorization: { enabled: true },
          guides: { bracketPairs: "active", indentation: true },
          scrollBeyondLastLine: false,
          scrollbar: {
            verticalScrollbarSize: 10,
            horizontalScrollbarSize: 10,
            useShadows: false,
          },
          overviewRulerBorder: false,
          hideCursorInOverviewRuler: true,
          stickyScroll: { enabled: false },
          contextmenu: true,
          quickSuggestions: { other: true, comments: false, strings: false },
          suggestOnTriggerCharacters: true,
          tabCompletion: "on",
          linkedEditing: true,
          formatOnPaste: true,
          fixedOverflowWidgets: true,
        }}
      />
    </div>
  );
}
