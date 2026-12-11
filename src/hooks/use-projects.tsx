"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { broadcastProjectUpdate, loadProjects, persistProjects } from "@/lib/storage";
import { createProject as createProjectFromTemplate } from "@/lib/templates";
import {
  detectLanguage,
  uid,
  type Project,
  type ProjectFile,
  type ProjectTemplateId,
} from "@/lib/types";

interface ProjectsContextValue {
  projects: Project[];
  loaded: boolean;
  createProject: (name: string, templateId: ProjectTemplateId) => Project;
  deleteProject: (projectId: string) => void;
  duplicateProject: (projectId: string) => Project | null;
  updateProject: (
    projectId: string,
    patch: Partial<Pick<Project, "name" | "description" | "entryFileId">>,
  ) => void;
  addFile: (projectId: string, name: string, content?: string) => ProjectFile;
  updateFileContent: (
    projectId: string,
    fileId: string,
    content: string,
  ) => void;
  renameFile: (projectId: string, fileId: string, newName: string) => void;
  deleteFile: (projectId: string, fileId: string) => void;
  duplicateFile: (projectId: string, fileId: string) => void;
  setEntryFile: (projectId: string, fileId: string) => void;
  saveNow: () => void;
}

const ProjectsContext = createContext<ProjectsContextValue | null>(null);

function rewriteReferences(
  files: ProjectFile[],
  oldName: string,
  newName: string,
): ProjectFile[] {
  const escaped = oldName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(
    `(href|src)(\\s*=\\s*["'])((?:\\.\\/|\\/)?)${escaped}(["'])`,
    "gi",
  );

  return files.map((file) => {
    if (file.language !== "html" || !pattern.test(file.content)) {
      return file;
    }
    pattern.lastIndex = 0;
    const content = file.content.replace(
      pattern,
      (_match, attribute: string, equals: string, prefix: string, quote: string) =>
        `${attribute}${equals}${prefix}${newName}${quote}`,
    );
    return content === file.content ? file : { ...file, content };
  });
}

export function ProjectsProvider({ children }: { children: React.ReactNode }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loaded, setLoaded] = useState(false);
  const projectsRef = useRef<Project[]>([]);

  useEffect(() => {
    projectsRef.current = projects;
  }, [projects]);

  useEffect(() => {
    // Hydrate from localStorage after mount so the server-rendered shell
    // stays deterministic. This runs once, by design.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProjects(loadProjects());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;

    const timeout = window.setTimeout(() => {
      persistProjects(projects);
      for (const project of projects) {
        broadcastProjectUpdate(project.id);
      }
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [projects, loaded]);

  useEffect(() => {
    if (!loaded) return;

    const flush = () => persistProjects(projectsRef.current);
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") flush();
    };

    window.addEventListener("beforeunload", flush);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.removeEventListener("beforeunload", flush);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [loaded]);

  const saveNow = useCallback(() => {
    persistProjects(projectsRef.current);
    for (const project of projectsRef.current) {
      broadcastProjectUpdate(project.id);
    }
  }, []);

  const createProject = useCallback(
    (name: string, templateId: ProjectTemplateId) => {
      const project = createProjectFromTemplate(name, templateId);
      setProjects((previous) => [project, ...previous]);
      return project;
    },
    [],
  );

  const deleteProject = useCallback((projectId: string) => {
    setProjects((previous) =>
      previous.filter((project) => project.id !== projectId),
    );
  }, []);

  const duplicateProject = useCallback((projectId: string) => {
    const source = projectsRef.current.find(
      (project) => project.id === projectId,
    );
    if (!source) return null;

    const entry = source.files.find((file) => file.id === source.entryFileId);
    const files = source.files.map((file) => ({
      ...file,
      id: uid(),
    }));
    const now = Date.now();
    const copy: Project = {
      ...source,
      id: uid(),
      name: `${source.name} copy`,
      files,
      entryFileId:
        files.find((file) => file.name === entry?.name)?.id ??
        source.entryFileId,
      createdAt: now,
      updatedAt: now,
    };

    setProjects((previous) => [copy, ...previous]);
    return copy;
  }, []);

  const updateProject = useCallback<ProjectsContextValue["updateProject"]>(
    (projectId, patch) => {
      setProjects((previous) =>
        previous.map((project) =>
          project.id === projectId
            ? { ...project, ...patch, updatedAt: Date.now() }
            : project,
        ),
      );
    },
    [],
  );

  const addFile = useCallback<ProjectsContextValue["addFile"]>(
    (projectId, name, content = "") => {
      const file: ProjectFile = {
        id: uid(),
        name: name.trim(),
        language: detectLanguage(name),
        content,
      };

      setProjects((previous) =>
        previous.map((project) => {
          if (
            project.id !== projectId ||
            project.files.some(
              (existing) =>
                existing.name.toLowerCase() === file.name.toLowerCase(),
            )
          ) {
            return project;
          }
          return {
            ...project,
            files: [...project.files, file],
            updatedAt: Date.now(),
          };
        }),
      );

      return file;
    },
    [],
  );

  const updateFileContent = useCallback<
    ProjectsContextValue["updateFileContent"]
  >((projectId, fileId, content) => {
    setProjects((previous) =>
      previous.map((project) => {
        if (project.id !== projectId) return project;
        const files = project.files.map((file) =>
          file.id === fileId ? { ...file, content } : file,
        );
        return { ...project, files, updatedAt: Date.now() };
      }),
    );
  }, []);

  const renameFile = useCallback<ProjectsContextValue["renameFile"]>(
    (projectId, fileId, newName) => {
      const trimmed = newName.trim();
      setProjects((previous) =>
        previous.map((project) => {
          if (project.id !== projectId) return project;
          const target = project.files.find((file) => file.id === fileId);
          if (!target) return project;
          if (
            project.files.some(
              (file) =>
                file.id !== fileId &&
                file.name.toLowerCase() === trimmed.toLowerCase(),
            )
          ) {
            return project;
          }

          const files = project.files.map((file) =>
            file.id === fileId
              ? {
                  ...file,
                  name: trimmed,
                  language: detectLanguage(trimmed),
                }
              : file,
          );

          return {
            ...project,
            files: rewriteReferences(files, target.name, trimmed),
            updatedAt: Date.now(),
          };
        }),
      );
    },
    [],
  );

  const deleteFile = useCallback<ProjectsContextValue["deleteFile"]>(
    (projectId, fileId) => {
      setProjects((previous) =>
        previous.map((project) => {
          if (project.id !== projectId) return project;
          const files = project.files.filter((file) => file.id !== fileId);
          const entryFileId =
            project.entryFileId === fileId
              ? (files.find((file) => file.language === "html")?.id ?? null)
              : project.entryFileId;

          return { ...project, files, entryFileId, updatedAt: Date.now() };
        }),
      );
    },
    [],
  );

  const duplicateFile = useCallback<ProjectsContextValue["duplicateFile"]>(
    (projectId, fileId) => {
      const project = projectsRef.current.find(
        (entry) => entry.id === projectId,
      );
      const file = project?.files.find((entry) => entry.id === fileId);
      if (!project || !file) return;

      const dotIndex = file.name.lastIndexOf(".");
      const base = dotIndex > 0 ? file.name.slice(0, dotIndex) : file.name;
      const extension = dotIndex > 0 ? file.name.slice(dotIndex) : "";
      let index = 1;
      let name = `${base}-copy${extension}`;
      while (
        project.files.some(
          (entry) => entry.name.toLowerCase() === name.toLowerCase(),
        )
      ) {
        index += 1;
        name = `${base}-copy-${index}${extension}`;
      }

      const copy: ProjectFile = { ...file, id: uid(), name };
      setProjects((previous) =>
        previous.map((entry) =>
          entry.id === projectId
            ? {
                ...entry,
                files: [...entry.files, copy],
                updatedAt: Date.now(),
              }
            : entry,
        ),
      );
    },
    [],
  );

  const setEntryFile = useCallback<ProjectsContextValue["setEntryFile"]>(
    (projectId, fileId) => {
      setProjects((previous) =>
        previous.map((project) =>
          project.id === projectId
            ? { ...project, entryFileId: fileId, updatedAt: Date.now() }
            : project,
        ),
      );
    },
    [],
  );

  const value = useMemo<ProjectsContextValue>(
    () => ({
      projects,
      loaded,
      createProject,
      deleteProject,
      duplicateProject,
      updateProject,
      addFile,
      updateFileContent,
      renameFile,
      deleteFile,
      duplicateFile,
      setEntryFile,
      saveNow,
    }),
    [
      projects,
      loaded,
      createProject,
      deleteProject,
      duplicateProject,
      updateProject,
      addFile,
      updateFileContent,
      renameFile,
      deleteFile,
      duplicateFile,
      setEntryFile,
      saveNow,
    ],
  );

  return (
    <ProjectsContext.Provider value={value}>
      {children}
    </ProjectsContext.Provider>
  );
}

export function useProjects(): ProjectsContextValue {
  const context = useContext(ProjectsContext);
  if (!context) {
    throw new Error("useProjects must be used within a ProjectsProvider");
  }
  return context;
}
