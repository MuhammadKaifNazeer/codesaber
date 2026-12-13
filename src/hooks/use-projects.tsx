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
import { useSession } from "next-auth/react";
import { toast } from "sonner";

import { broadcastProjectUpdate } from "@/lib/storage";
import { createProject as createProjectFromTemplate } from "@/lib/templates";
import {
  detectLanguage,
  uid,
  type Project,
  type ProjectFile,
  type ProjectTemplateId,
  type ProjectVisibility,
} from "@/lib/types";

interface PublishResult {
  project: Project;
  url: string;
}

interface ProjectsContextValue {
  projects: Project[];
  loaded: boolean;
  createProject: (
    name: string,
    templateId: ProjectTemplateId,
    visibility?: ProjectVisibility,
  ) => Promise<Project>;
  deleteProject: (projectId: string) => Promise<void>;
  duplicateProject: (projectId: string) => Promise<Project | null>;
  forkProject: (projectId: string) => Promise<Project | null>;
  updateProject: (
    projectId: string,
    patch: Partial<Pick<Project, "name" | "description" | "entryFileId">>,
  ) => void;
  setVisibility: (
    projectId: string,
    visibility: ProjectVisibility,
  ) => Promise<Project | null>;
  publishProject: (
    projectId: string,
    slug?: string,
  ) => Promise<PublishResult | null>;
  changePublishedSlug: (
    projectId: string,
    slug: string,
  ) => Promise<{ ok: boolean; error?: string }>;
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

async function patchProjectOnServer(
  project: Project,
  keepalive = false,
): Promise<void> {
  try {
    const response = await fetch(`/api/projects/${project.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      keepalive,
      body: JSON.stringify({
        name: project.name,
        description: project.description,
        entryFileId: project.entryFileId,
        files: project.files,
        visibility: project.visibility,
      }),
    });
    if (!response.ok && response.status !== 401) {
      console.error("Failed to save project", response.status);
    }
  } catch (error) {
    console.error("Failed to save project", error);
  }
}

export function ProjectsProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const userId = session?.user?.id ?? null;

  const [projects, setProjects] = useState<Project[]>([]);
  const [loaded, setLoaded] = useState(false);
  const projectsRef = useRef<Project[]>([]);
  const pendingTimersRef = useRef<Map<string, number>>(new Map());
  const dirtyProjectIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    projectsRef.current = projects;
  }, [projects]);

  useEffect(() => {
    if (status === "loading") return;

    if (!userId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset store on sign-out
      setProjects([]);
      setLoaded(true);
      return;
    }

    let cancelled = false;
    setLoaded(false);

    fetch("/api/projects")
      .then(async (response) => {
        if (!response.ok) return [];
        const data = (await response.json()) as { projects?: Project[] };
        return Array.isArray(data.projects) ? data.projects : [];
      })
      .then((fetched) => {
        if (cancelled) return;
        setProjects(fetched);
        setLoaded(true);
      })
      .catch((error) => {
        if (cancelled) return;
        console.error("Failed to load projects", error);
        setProjects([]);
        setLoaded(true);
      });

    return () => {
      cancelled = true;
    };
  }, [status, userId]);

  const flushProject = useCallback((projectId: string, keepalive = false) => {
    const timer = pendingTimersRef.current.get(projectId);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      pendingTimersRef.current.delete(projectId);
    }
    dirtyProjectIdsRef.current.delete(projectId);

    const project = projectsRef.current.find((entry) => entry.id === projectId);
    if (project) {
      void patchProjectOnServer(project, keepalive);
    }
  }, []);

  const flushAll = useCallback(
    (keepalive = false) => {
      const dirtyIds = Array.from(dirtyProjectIdsRef.current);
      for (const id of dirtyIds) {
        flushProject(id, keepalive);
      }
    },
    [flushProject],
  );

  useEffect(() => {
    const onBeforeUnload = () => flushAll(true);
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") flushAll(true);
    };

    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [flushAll]);

  const scheduleProjectSave = useCallback(
    (project: Project, delayMs = 450) => {
      broadcastProjectUpdate(project);
      dirtyProjectIdsRef.current.add(project.id);

      const existing = pendingTimersRef.current.get(project.id);
      if (existing !== undefined) {
        window.clearTimeout(existing);
      }

      if (delayMs === 0) {
        pendingTimersRef.current.delete(project.id);
        dirtyProjectIdsRef.current.delete(project.id);
        void patchProjectOnServer(project);
        return;
      }

      const timer = window.setTimeout(() => {
        pendingTimersRef.current.delete(project.id);
        dirtyProjectIdsRef.current.delete(project.id);
        const latest =
          projectsRef.current.find((entry) => entry.id === project.id) ??
          project;
        void patchProjectOnServer(latest);
      }, delayMs);

      pendingTimersRef.current.set(project.id, timer);
    },
    [],
  );

  const saveNow = useCallback(() => {
    flushAll(false);
    for (const project of projectsRef.current) {
      broadcastProjectUpdate(project);
    }
  }, [flushAll]);

  const createProject = useCallback<ProjectsContextValue["createProject"]>(
    async (name, templateId, visibility = "private") => {
      const localProject = createProjectFromTemplate(
        name,
        templateId,
        visibility,
      );
      setProjects((previous) => [localProject, ...previous]);

      try {
        const response = await fetch("/api/projects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: localProject.id,
            name: localProject.name,
            description: localProject.description,
            files: localProject.files,
            entryFileId: localProject.entryFileId,
            visibility: localProject.visibility,
          }),
        });
        if (!response.ok) {
          throw new Error("Could not create project");
        }
        const data = (await response.json()) as { project?: Project };
        if (data.project) {
          setProjects((previous) =>
            previous.map((entry) =>
              entry.id === localProject.id ? data.project! : entry,
            ),
          );
          return data.project;
        }
      } catch (error) {
        setProjects((previous) =>
          previous.filter((entry) => entry.id !== localProject.id),
        );
        toast.error("Could not save project to database");
        throw error;
      }

      return localProject;
    },
    [],
  );

  const deleteProject = useCallback(async (projectId: string) => {
    const timer = pendingTimersRef.current.get(projectId);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      pendingTimersRef.current.delete(projectId);
    }
    dirtyProjectIdsRef.current.delete(projectId);

    const previousSnapshot = projectsRef.current;
    setProjects((previous) =>
      previous.filter((project) => project.id !== projectId),
    );

    try {
      const response = await fetch(`/api/projects/${projectId}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error("Failed to delete project");
      }
    } catch {
      setProjects(previousSnapshot);
      toast.error("Could not delete project");
    }
  }, []);

  const duplicateProject = useCallback(async (projectId: string) => {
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
      publishedSlug: null,
      publishedName: null,
      publishedAt: null,
      forkedFromId: null,
      createdAt: now,
      updatedAt: now,
    };

    setProjects((previous) => [copy, ...previous]);

    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: copy.id,
          name: copy.name,
          description: copy.description,
          files: copy.files,
          entryFileId: copy.entryFileId,
          visibility: copy.visibility,
        }),
      });
      if (!response.ok) {
        throw new Error("Failed to duplicate project");
      }
      const data = (await response.json()) as { project?: Project };
      if (data.project) {
        setProjects((previous) =>
          previous.map((item) => (item.id === copy.id ? data.project! : item)),
        );
        return data.project;
      }
    } catch {
      setProjects((previous) => previous.filter((item) => item.id !== copy.id));
      toast.error("Could not duplicate project");
      return null;
    }

    return copy;
  }, []);

  const mutateProject = useCallback(
    (
      projectId: string,
      updater: (project: Project) => Project | null,
      delayMs = 0,
    ) => {
      let updatedProject: Project | null = null;
      setProjects((previous) =>
        previous.map((project) => {
          if (project.id !== projectId) return project;
          const next = updater(project);
          if (!next) return project;
          updatedProject = next;
          return next;
        }),
      );
      if (updatedProject) {
        scheduleProjectSave(updatedProject, delayMs);
      }
    },
    [scheduleProjectSave],
  );

  const updateProject = useCallback<ProjectsContextValue["updateProject"]>(
    (projectId, patch) => {
      mutateProject(projectId, (project) => ({
        ...project,
        ...patch,
        updatedAt: Date.now(),
      }));
    },
    [mutateProject],
  );

  const addFile = useCallback<ProjectsContextValue["addFile"]>(
    (projectId, name, content = "") => {
      const file: ProjectFile = {
        id: uid(),
        name: name.trim(),
        language: detectLanguage(name),
        content,
      };

      mutateProject(projectId, (project) => {
        if (
          project.files.some(
            (existing) =>
              existing.name.toLowerCase() === file.name.toLowerCase(),
          )
        ) {
          return null;
        }
        return {
          ...project,
          files: [...project.files, file],
          updatedAt: Date.now(),
        };
      });

      return file;
    },
    [mutateProject],
  );

  const updateFileContent = useCallback<
    ProjectsContextValue["updateFileContent"]
  >(
    (projectId, fileId, content) => {
      mutateProject(
        projectId,
        (project) => {
          const files = project.files.map((file) =>
            file.id === fileId ? { ...file, content } : file,
          );
          return { ...project, files, updatedAt: Date.now() };
        },
        450,
      );
    },
    [mutateProject],
  );

  const renameFile = useCallback<ProjectsContextValue["renameFile"]>(
    (projectId, fileId, newName) => {
      const trimmed = newName.trim();
      mutateProject(projectId, (project) => {
        const target = project.files.find((file) => file.id === fileId);
        if (!target) return null;
        if (
          project.files.some(
            (file) =>
              file.id !== fileId &&
              file.name.toLowerCase() === trimmed.toLowerCase(),
          )
        ) {
          return null;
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
      });
    },
    [mutateProject],
  );

  const deleteFile = useCallback<ProjectsContextValue["deleteFile"]>(
    (projectId, fileId) => {
      mutateProject(projectId, (project) => {
        const files = project.files.filter((file) => file.id !== fileId);
        const entryFileId =
          project.entryFileId === fileId
            ? (files.find((file) => file.language === "html")?.id ?? null)
            : project.entryFileId;

        return { ...project, files, entryFileId, updatedAt: Date.now() };
      });
    },
    [mutateProject],
  );

  const duplicateFile = useCallback<ProjectsContextValue["duplicateFile"]>(
    (projectId, fileId) => {
      mutateProject(projectId, (project) => {
        const file = project.files.find((entry) => entry.id === fileId);
        if (!file) return null;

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
        return {
          ...project,
          files: [...project.files, copy],
          updatedAt: Date.now(),
        };
      });
    },
    [mutateProject],
  );

  const setEntryFile = useCallback<ProjectsContextValue["setEntryFile"]>(
    (projectId, fileId) => {
      mutateProject(projectId, (project) => ({
        ...project,
        entryFileId: fileId,
        updatedAt: Date.now(),
      }));
    },
    [mutateProject],
  );

  const replaceProject = useCallback((project: Project) => {
    setProjects((previous) =>
      previous.some((entry) => entry.id === project.id)
        ? previous.map((entry) => (entry.id === project.id ? project : entry))
        : [project, ...previous],
    );
  }, []);

  const setVisibility = useCallback<
    ProjectsContextValue["setVisibility"]
  >(async (projectId, visibility) => {
    const previous = projectsRef.current.find(
      (project) => project.id === projectId,
    );
    if (!previous) return null;

    try {
      const response = await fetch(`/api/projects/${projectId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visibility }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        project?: Project;
        error?: string;
      };
      if (!response.ok || !data.project) {
        throw new Error(data.error ?? "Could not update visibility");
      }
      replaceProject(data.project);
      return data.project;
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update visibility",
      );
      return null;
    }
  }, [replaceProject]);

  const publishProject = useCallback<
    ProjectsContextValue["publishProject"]
  >(async (projectId, slug) => {
    const project = projectsRef.current.find(
      (entry) => entry.id === projectId,
    );
    const previousSlug = project?.publishedSlug ?? null;

    try {
      const response = await fetch(`/api/projects/${projectId}/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(slug ? { slug } : {}),
      });
      const data = (await response.json().catch(() => ({}))) as {
        project?: Project;
        url?: string;
        error?: string;
      };
      if (!response.ok || !data.project) {
        throw new Error(data.error ?? "Could not publish this project");
      }
      replaceProject(data.project);
      return {
        project: data.project,
        url: data.url ?? `/${data.project.publishedSlug ?? previousSlug ?? ""}`,
      };
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not publish this project",
      );
      return null;
    }
  }, [replaceProject]);

  const changePublishedSlug = useCallback<
    ProjectsContextValue["changePublishedSlug"]
  >(async (projectId, slug) => {
    try {
      const response = await fetch(`/api/projects/${projectId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publishedSlug: slug }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        project?: Project;
        error?: string;
      };
      if (!response.ok || !data.project) {
        return {
          ok: false,
          error: data.error ?? "Could not change the published URL",
        };
      }
      replaceProject(data.project);
      return { ok: true };
    } catch {
      return { ok: false, error: "Could not change the published URL" };
    }
  }, [replaceProject]);

  const forkProject = useCallback<ProjectsContextValue["forkProject"]>(
    async (projectId) => {
      try {
        const response = await fetch(`/api/projects/${projectId}/fork`, {
          method: "POST",
        });
        const data = (await response.json().catch(() => ({}))) as {
          project?: Project;
          error?: string;
        };
        if (!response.ok || !data.project) {
          throw new Error(data.error ?? "Could not fork this project");
        }
        replaceProject(data.project);
        return data.project;
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Could not fork this project",
        );
        return null;
      }
    },
    [replaceProject],
  );

  const value = useMemo<ProjectsContextValue>(
    () => ({
      projects,
      loaded,
      createProject,
      deleteProject,
      duplicateProject,
      forkProject,
      updateProject,
      setVisibility,
      publishProject,
      changePublishedSlug,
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
      forkProject,
      updateProject,
      setVisibility,
      publishProject,
      changePublishedSlug,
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
