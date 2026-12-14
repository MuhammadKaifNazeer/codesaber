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
  { token: "keyword", foreground: "8250df" },
  { token: "string", foreground: "b45309" },
  { token: "number", foreground: "9a6700" },
  { token: "tag", foreground: "cf222e" },
  { token: "attribute.name", foreground: "0550ae" },
  { token: "attribute.value", foreground: "b45309" },
  { token: "delimiter", foreground: "57606a" },
  { token: "type", foreground: "9a6700" },
  { token: "type.identifier", foreground: "9a6700" },
  { token: "variable", foreground: "24292f" },
  { token: "variable.predefined", foreground: "0550ae" },
  { token: "function", foreground: "9a6700" },
  { token: "identifier", foreground: "24292f" },
  { token: "constant", foreground: "0550ae" },
  { token: "tag.html", foreground: "cf222e" },
  { token: "delimiter.html", foreground: "6e7781" },
  { token: "attribute.name.html", foreground: "0550ae" },
  { token: "attribute.value.html", foreground: "b45309" },
  { token: "metatag.html", foreground: "cf222e" },
  { token: "metatag.content.html", foreground: "cf222e" },
];

const DARK_RULES = [
  { token: "comment", foreground: "7d8590", fontStyle: "italic" },
  { token: "keyword", foreground: "c297ff" },
  { token: "string", foreground: "ff9e64" },
  { token: "number", foreground: "f2cc60" },
  { token: "tag", foreground: "ff7b72" },
  { token: "attribute.name", foreground: "79c0ff" },
  { token: "attribute.value", foreground: "ff9e64" },
  { token: "delimiter", foreground: "9aa4b2" },
  { token: "type", foreground: "e3b341" },
  { token: "type.identifier", foreground: "e3b341" },
  { token: "variable", foreground: "e6edf3" },
  { token: "variable.predefined", foreground: "79c0ff" },
  { token: "function", foreground: "e3b341" },
  { token: "identifier", foreground: "e6edf3" },
  { token: "constant", foreground: "79c0ff" },
  { token: "tag.html", foreground: "ff7b72" },
  { token: "delimiter.html", foreground: "6e7681" },
  { token: "attribute.name.html", foreground: "79c0ff" },
  { token: "attribute.value.html", foreground: "ff9e64" },
  { token: "metatag.html", foreground: "ff7b72" },
  { token: "metatag.content.html", foreground: "ff7b72" },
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
      "editor.background": "#0b0b0d",
      "editor.foreground": "#e6edf3",
      "editorLineNumber.foreground": "#45454d",
      "editorLineNumber.activeForeground": "#b1b1ba",
      "editor.lineHighlightBackground": "#121215",
      "editor.lineHighlightBorder": "#00000000",
      "editor.selectionBackground": "#3b82f63d",
      "editor.inactiveSelectionBackground": "#3b82f622",
      "editor.selectionHighlightBackground": "#3b82f626",
      "editorCursor.foreground": "#e6edf3",
      "editorIndentGuide.background1": "#1a1a1e",
      "editorIndentGuide.activeBackground1": "#303036",
      "editorBracketHighlight.foreground1": "#c297ff",
      "editorBracketHighlight.foreground2": "#79c0ff",
      "editorBracketHighlight.foreground3": "#f2cc60",
      "editorGutter.background": "#0b0b0d",
      "editorWidget.background": "#141417",
      "editorWidget.border": "#26262b",
      "editorSuggestWidget.background": "#141417",
      "editorSuggestWidget.border": "#26262b",
      "editorSuggestWidget.selectedBackground": "#1f1f23",
      "editorHoverWidget.background": "#141417",
      "editorHoverWidget.border": "#26262b",
      "minimap.background": "#0b0b0d",
      "scrollbarSlider.background": "#3a3a4255",
      "scrollbarSlider.hoverBackground": "#4a4a5488",
      "scrollbarSlider.activeBackground": "#5a5a6499",
      "editorOverviewRuler.border": "#00000000",
      "editor.findMatchBackground": "#3b82f655",
      "editor.findMatchHighlightBackground": "#3b82f633",
    },
  });

  monaco.editor.defineTheme("codesaber-light", {
    base: "vs",
    inherit: true,
    rules: LIGHT_RULES,
    colors: {
      "editor.background": "#ffffff",
      "editor.foreground": "#24292f",
      "editorLineNumber.foreground": "#a8a8b0",
      "editorLineNumber.activeForeground": "#57606a",
      "editor.lineHighlightBackground": "#f7f7f9",
      "editor.lineHighlightBorder": "#00000000",
      "editor.selectionBackground": "#0969da26",
      "editor.inactiveSelectionBackground": "#0969da14",
      "editor.selectionHighlightBackground": "#0969da14",
      "editorCursor.foreground": "#24292f",
      "editorIndentGuide.background1": "#ececf0",
      "editorIndentGuide.activeBackground1": "#d4d4d8",
      "editorBracketHighlight.foreground1": "#8250df",
      "editorBracketHighlight.foreground2": "#0550ae",
      "editorBracketHighlight.foreground3": "#9a6700",
      "editorGutter.background": "#ffffff",
      "editorWidget.background": "#ffffff",
      "editorWidget.border": "#e6e6e9",
      "editorSuggestWidget.background": "#ffffff",
      "editorSuggestWidget.border": "#e6e6e9",
      "editorSuggestWidget.selectedBackground": "#f4f4f5",
      "editorHoverWidget.background": "#ffffff",
      "editorHoverWidget.border": "#e6e6e9",
      "minimap.background": "#ffffff",
      "scrollbarSlider.background": "#a1a1aa44",
      "scrollbarSlider.hoverBackground": "#a1a1aa66",
      "scrollbarSlider.activeBackground": "#a1a1aa88",
      "editorOverviewRuler.border": "#00000000",
      "editor.findMatchBackground": "#0969da33",
      "editor.findMatchHighlightBackground": "#0969da1f",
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
