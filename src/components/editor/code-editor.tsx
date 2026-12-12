"use client";

import * as React from "react";
import loader, { type Monaco } from "@monaco-editor/loader";
import type { editor as MonacoEditor } from "monaco-editor";
import { Loader2 } from "lucide-react";
import { useTheme } from "next-themes";

import { LANGUAGE_META, type ProjectFile } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface CursorPosition {
  line: number;
  column: number;
}

interface CodeEditorProps {
  file: ProjectFile;
  paneKey?: string;
  fontSize: number;
  wordWrap: boolean;
  minimap: boolean;
  tabSize: number;
  onChange: (value: string) => void;
  onCursorChange: (position: CursorPosition) => void;
  onSave: () => void;
}

type StandaloneEditor = ReturnType<Monaco["editor"]["create"]>;
type EditorViewState = ReturnType<StandaloneEditor["saveViewState"]>;

const LIGHT_RULES = [
  { token: "comment", foreground: "8a8a94", fontStyle: "italic" },
  { token: "keyword", foreground: "0f766e" },
  { token: "string", foreground: "15803d" },
  { token: "number", foreground: "b45309" },
  { token: "tag", foreground: "be185d" },
  { token: "attribute.name", foreground: "0369a1" },
  { token: "attribute.value", foreground: "15803d" },
  { token: "delimiter", foreground: "6b7280" },
  { token: "type", foreground: "0e7490" },
  { token: "type.identifier", foreground: "0e7490" },
  { token: "variable", foreground: "1f2937" },
  { token: "variable.predefined", foreground: "0f766e" },
  { token: "function", foreground: "0d9488" },
  { token: "identifier", foreground: "1f2937" },
];

const DARK_RULES = [
  { token: "comment", foreground: "71717a", fontStyle: "italic" },
  { token: "keyword", foreground: "5eead4" },
  { token: "string", foreground: "86efac" },
  { token: "number", foreground: "fbbf24" },
  { token: "tag", foreground: "f0abfc" },
  { token: "attribute.name", foreground: "7dd3fc" },
  { token: "attribute.value", foreground: "86efac" },
  { token: "delimiter", foreground: "71717a" },
  { token: "type", foreground: "67e8f9" },
  { token: "type.identifier", foreground: "67e8f9" },
  { token: "variable", foreground: "e4e4e7" },
  { token: "variable.predefined", foreground: "5eead4" },
  { token: "function", foreground: "2dd4bf" },
  { token: "identifier", foreground: "d4d4d8" },
];

const registeredMonacoInstances = new WeakSet<Monaco>();
const viewStates = new Map<string, EditorViewState | null>();

function ensureThemes(monaco: Monaco): void {
  if (registeredMonacoInstances.has(monaco)) return;
  registeredMonacoInstances.add(monaco);

  monaco.editor.defineTheme("codesaber-dark", {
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
      "editor.selectionBackground": "#10b98155",
      "editor.inactiveSelectionBackground": "#10b98133",
      "editor.selectionHighlightBackground": "#10b98133",
      "editorCursor.foreground": "#34d399",
      "editorIndentGuide.background1": "#1f1f24",
      "editorIndentGuide.activeBackground1": "#3f3f46",
      "editorBracketHighlight.foreground1": "#5eead4",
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
      "editor.findMatchBackground": "#34d39955",
      "editor.findMatchHighlightBackground": "#34d39933",
    },
  });

  monaco.editor.defineTheme("codesaber-light", {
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
      "editor.selectionBackground": "#05966926",
      "editor.inactiveSelectionBackground": "#05966914",
      "editor.selectionHighlightBackground": "#05966914",
      "editorCursor.foreground": "#059669",
      "editorIndentGuide.background1": "#ececf0",
      "editorIndentGuide.activeBackground1": "#d4d4d8",
      "editorBracketHighlight.foreground1": "#059669",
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
      "editor.findMatchBackground": "#05966933",
      "editor.findMatchHighlightBackground": "#0596691f",
    },
  });
}

function getOrCreateModel(
  monaco: Monaco,
  content: string,
  language: string,
  path: string,
) {
  const uri = monaco.Uri.parse(path);
  const existing = monaco.editor.getModel(uri);
  if (existing && !existing.isDisposed()) {
    if (existing.getValue() !== content) {
      existing.setValue(content);
    }
    if (existing.getLanguageId() !== language) {
      monaco.editor.setModelLanguage(existing, language);
    }
    return existing;
  }
  return monaco.editor.createModel(content, language, uri);
}

function buildEditorOptions(opts: {
  fontSize: number;
  wordWrap: boolean;
  minimap: boolean;
  tabSize: number;
}) {
  return {
    automaticLayout: true,
    fontFamily:
      "'Geist Mono', 'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
    fontSize: opts.fontSize,
    fontLigatures: true,
    tabSize: opts.tabSize,
    wordWrap: (opts.wordWrap ? "on" : "off") as "on" | "off",
    minimap: {
      enabled: opts.minimap,
      renderCharacters: false,
      maxColumn: 80,
      showSlider: "mouseover" as const,
    },
    padding: { top: 16, bottom: 16 },
    smoothScrolling: true,
    cursorBlinking: "smooth" as const,
    cursorSmoothCaretAnimation: "on" as const,
    cursorWidth: 2,
    renderLineHighlight: "all" as const,
    renderWhitespace: "selection" as const,
    bracketPairColorization: { enabled: true },
    guides: { bracketPairs: "active" as const, indentation: true },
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
    tabCompletion: "on" as const,
    linkedEditing: true,
    formatOnPaste: true,
    fixedOverflowWidgets: true,
  };
}

export function CodeEditor({
  file,
  paneKey,
  fontSize,
  wordWrap,
  minimap,
  tabSize,
  onChange,
  onCursorChange,
  onSave,
}: CodeEditorProps) {
  const { resolvedTheme } = useTheme();
  const modelPath = paneKey ? `${file.id}::${paneKey}` : file.id;
  const monacoLanguage = LANGUAGE_META[file.language].monaco;
  const themeName =
    resolvedTheme === "light" ? "codesaber-light" : "codesaber-dark";

  const [ready, setReady] = React.useState(false);

  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const monacoRef = React.useRef<Monaco | null>(null);
  const editorRef = React.useRef<StandaloneEditor | null>(null);
  const currentPathRef = React.useRef<string>(modelPath);
  const suppressChangeRef = React.useRef(false);

  const onChangeRef = React.useRef(onChange);
  const onCursorChangeRef = React.useRef(onCursorChange);
  const onSaveRef = React.useRef(onSave);
  const latestPropsRef = React.useRef({
    modelPath,
    content: file.content,
    monacoLanguage,
    themeName,
    fontSize,
    wordWrap,
    minimap,
    tabSize,
  });

  React.useEffect(() => {
    onChangeRef.current = onChange;
    onCursorChangeRef.current = onCursorChange;
    onSaveRef.current = onSave;
    latestPropsRef.current = {
      modelPath,
      content: file.content,
      monacoLanguage,
      themeName,
      fontSize,
      wordWrap,
      minimap,
      tabSize,
    };
  });

  // Create a fresh Monaco editor on mount (and when React <Activity> becomes
  // visible again after navigating back to the project), and dispose cleanly
  // on hide/unmount so we never touch a disposed InstantiationService.
  React.useEffect(() => {
    let cancelled = false;
    let instance: StandaloneEditor | null = null;
    const disposables: Array<{ dispose: () => void }> = [];

    const loaderPromise = loader.init();
    loaderPromise
      .then((monaco) => {
        if (cancelled || !containerRef.current) return;
        monacoRef.current = monaco;
        ensureThemes(monaco);

        const initial = latestPropsRef.current;
        const model = getOrCreateModel(
          monaco,
          initial.content,
          initial.monacoLanguage,
          initial.modelPath,
        );
        currentPathRef.current = initial.modelPath;

        instance = monaco.editor.create(containerRef.current, {
          model,
          ...buildEditorOptions(initial),
        });
        editorRef.current = instance;

        const savedView = viewStates.get(initial.modelPath);
        if (savedView) instance.restoreViewState(savedView);
        monaco.editor.setTheme(initial.themeName);

        instance.addCommand(
          monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS,
          () => onSaveRef.current(),
        );

        const pos = instance.getPosition();
        if (pos) {
          onCursorChangeRef.current({
            line: pos.lineNumber,
            column: pos.column,
          });
        }

        const handleCursorChange = (
          event: MonacoEditor.ICursorPositionChangedEvent,
        ) => {
          onCursorChangeRef.current({
            line: event.position.lineNumber,
            column: event.position.column,
          });
        };
        disposables.push(instance.onDidChangeCursorPosition(handleCursorChange));

        disposables.push(
          instance.onDidChangeModelContent(() => {
            if (suppressChangeRef.current || !instance) return;
            onChangeRef.current(instance.getValue());
          }),
        );

        setReady(true);
      })
      .catch((error: unknown) => {
        if (
          error &&
          typeof error === "object" &&
          (error as { type?: string }).type === "cancelation"
        ) {
          return;
        }
        console.error("Monaco initialization error:", error);
      });

    return () => {
      cancelled = true;
      disposables.forEach((d) => d.dispose());
      if (instance) {
        if (currentPathRef.current) {
          viewStates.set(currentPathRef.current, instance.saveViewState());
        }
        instance.dispose();
      }
      if (editorRef.current === instance) {
        editorRef.current = null;
      }
      setReady(false);
    };
  }, []);

  // Switch model when switching tabs.
  React.useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (!editor || !monaco || !ready) return;

    const prevPath = currentPathRef.current;
    if (prevPath !== modelPath) {
      viewStates.set(prevPath, editor.saveViewState());
      const nextModel = getOrCreateModel(
        monaco,
        file.content,
        monacoLanguage,
        modelPath,
      );
      suppressChangeRef.current = true;
      editor.setModel(nextModel);
      suppressChangeRef.current = false;
      currentPathRef.current = modelPath;

      const savedView = viewStates.get(modelPath);
      if (savedView) editor.restoreViewState(savedView);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only switch models when path or readiness changes
  }, [modelPath, ready]);

  // Keep external content updates in sync without disrupting cursor/undo.
  React.useEffect(() => {
    const editor = editorRef.current;
    if (!editor || !ready) return;
    const model = editor.getModel();
    if (!model || model.isDisposed()) return;
    if (editor.getValue() === file.content) return;

    suppressChangeRef.current = true;
    editor.executeEdits("", [
      {
        range: model.getFullModelRange(),
        text: file.content,
        forceMoveMarkers: true,
      },
    ]);
    editor.pushUndoStop();
    suppressChangeRef.current = false;
  }, [file.content, ready]);

  // Keep language mode updated on file rename.
  React.useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (!editor || !monaco || !ready) return;
    const model = editor.getModel();
    if (model && !model.isDisposed() && model.getLanguageId() !== monacoLanguage) {
      monaco.editor.setModelLanguage(model, monacoLanguage);
    }
  }, [monacoLanguage, ready]);

  // Sync theme.
  React.useEffect(() => {
    const monaco = monacoRef.current;
    if (!monaco || !ready) return;
    monaco.editor.setTheme(themeName);
  }, [themeName, ready]);

  // Sync editor options.
  React.useEffect(() => {
    const editor = editorRef.current;
    if (!editor || !ready) return;
    editor.updateOptions(
      buildEditorOptions({ fontSize, wordWrap, minimap, tabSize }),
    );
  }, [fontSize, wordWrap, minimap, tabSize, ready]);

  return (
    <div className="relative h-full w-full">
      {!ready ? (
        <div className="absolute inset-0 flex items-center justify-center gap-2 bg-editor text-xs text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          Loading editor…
        </div>
      ) : null}
      <div
        ref={containerRef}
        className={cn("h-full w-full", !ready && "invisible")}
      />
    </div>
  );
}
