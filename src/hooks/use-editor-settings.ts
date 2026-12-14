"use client";

import { useCallback, useEffect, useState } from "react";

export interface EditorSettings {
  fontSize: number;
  wordWrap: boolean;
  minimap: boolean;
  tabSize: number;
}

const STORAGE_KEY = "codesaber:editor-settings:v1";
const LEGACY_STORAGE_KEY = "codeforge:editor-settings:v1";

const DEFAULT_SETTINGS: EditorSettings = {
  fontSize: 14,
  wordWrap: true,
  minimap: false,
  tabSize: 2,
};

function readSettings(): EditorSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;

  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<EditorSettings>;
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    // Ignore corrupt preferences and fall back to defaults.
    return DEFAULT_SETTINGS;
  }
}

export function useEditorSettings() {
  const [settings, setSettings] = useState<EditorSettings>(readSettings);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Preferences are non-critical.
    }
  }, [settings]);

  const update = useCallback((patch: Partial<EditorSettings>) => {
    setSettings((previous) => ({ ...previous, ...patch }));
  }, []);

  return { settings, update };
}
