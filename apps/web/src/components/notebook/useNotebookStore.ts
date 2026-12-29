import { useCallback, useEffect, useState } from "react";
import type { PrototypeClue } from "../../engine3d/prototypeClues";

export type NotebookSection = "my_notes" | "suspects" | "timeline" | "questions" | "evidence";

export interface PersonalNote {
  id: string;
  section: Exclude<NotebookSection, "evidence">;
  title: string;
  body: string;
  eraTag?: string;
  linkedEvidenceIds: string[];
  updatedAtIso: string;
}

export interface NotebookData {
  notes: PersonalNote[];
  clueObservations: Record<string, string>;
}

const EMPTY_NOTEBOOK: NotebookData = {
  notes: [],
  clueObservations: {},
};

function buildStorageKey(playerKey: string, matchKey: string): string {
  const safePlayer = playerKey.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "_") || "investigator";
  const safeMatch = matchKey.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "_") || "prototype";
  return `mystery_private_notebook_v1:${safePlayer}:${safeMatch}`;
}

function loadNotebook(storageKey: string): NotebookData {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return EMPTY_NOTEBOOK;
    const parsed = JSON.parse(raw) as Partial<NotebookData>;
    return {
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      clueObservations:
        parsed.clueObservations && typeof parsed.clueObservations === "object"
          ? parsed.clueObservations
          : {},
    };
  } catch {
    return EMPTY_NOTEBOOK;
  }
}

/**
 * Private per-player, per-match Detective Notebook state with automatic saving.
 * Never transmitted to other players, host, or AI characters.
 */
export function useNotebookStore(
  playerKey: string,
  matchKey: string,
  options?: {
    onBackupChange?: (data: NotebookData) => void;
    restoredBackup?: NotebookData | null;
  },
) {
  const storageKey = buildStorageKey(playerKey, matchKey);
  const [data, setData] = useState<NotebookData>(() => loadNotebook(storageKey));
  const [lastSavedAt, setLastSavedAt] = useState<string>("");

  // Reload if player or match changes
  useEffect(() => {
    setData(loadNotebook(storageKey));
  }, [storageKey]);

  // Apply private server backup if restored after a mid-match reconnect
  useEffect(() => {
    if (!options?.restoredBackup) return;
    const restored = options.restoredBackup;
    if (Array.isArray(restored.notes) && restored.clueObservations) {
      setData(restored);
    }
  }, [options?.restoredBackup]);

  // Auto-save whenever notes or clue observations change
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(data));
      setLastSavedAt(
        new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
      );
    } catch {
      // Ignore quota / privacy mode failures
    }

    if (options?.onBackupChange) {
      const timer = window.setTimeout(() => {
        options.onBackupChange?.(data);
      }, 600);
      return () => window.clearTimeout(timer);
    }
  }, [data, storageKey, options?.onBackupChange]);

  const createNote = useCallback(
    (section: Exclude<NotebookSection, "evidence">, eraTag?: string): PersonalNote => {
      const note: PersonalNote = {
        id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        section,
        title:
          section === "suspects"
            ? "New Suspect Note"
            : section === "timeline"
              ? "Timeline Entry"
              : section === "questions"
                ? "Suspicious Detail"
                : "Untitled Note",
        body: "",
        eraTag,
        linkedEvidenceIds: [],
        updatedAtIso: new Date().toISOString(),
      };
      setData((prev) => ({
        ...prev,
        notes: [note, ...prev.notes],
      }));
      return note;
    },
    [],
  );

  const updateNote = useCallback(
    (noteId: string, patch: Partial<Pick<PersonalNote, "title" | "body" | "eraTag" | "linkedEvidenceIds">>) => {
      setData((prev) => ({
        ...prev,
        notes: prev.notes.map((n) =>
          n.id === noteId ? { ...n, ...patch, updatedAtIso: new Date().toISOString() } : n,
        ),
      }));
    },
    [],
  );

  const deleteNote = useCallback((noteId: string) => {
    setData((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== noteId),
    }));
  }, []);

  const setClueObservation = useCallback((clueId: string, observation: string) => {
    setData((prev) => ({
      ...prev,
      clueObservations: {
        ...prev.clueObservations,
        [clueId]: observation,
      },
    }));
  }, []);

  const exportMarkdown = useCallback(
    (playerName: string, caseTitle: string, discoveredClues: PrototypeClue[]) => {
      const lines: string[] = [
        `# Detective Investigation Journal — ${caseTitle}`,
        `Investigator: ${playerName}`,
        `Exported: ${new Date().toLocaleString()}`,
        `Privacy: Personal private notes`,
        "",
        "## Discovered Evidence & Personal Observations",
      ];

      if (discoveredClues.length === 0) {
        lines.push("_No clues logged yet._", "");
      } else {
        for (const clue of discoveredClues) {
          const obs = data.clueObservations[clue.id]?.trim();
          lines.push(
            `### [${clue.eraLabel}] ${clue.title} (${clue.category})`,
            `- Location: ${clue.locationName} (${clue.timestampLabel})`,
            `- Summary: ${clue.summary}`,
            `- My Observation: ${obs || "_None recorded_"}`,
            "",
          );
        }
      }

      const sectionMeta: { id: Exclude<NotebookSection, "evidence">; heading: string }[] = [
        { id: "my_notes", heading: "My Notes" },
        { id: "suspects", heading: "Suspects" },
        { id: "timeline", heading: "Personal Timeline Reconstruction" },
        { id: "questions", heading: "Open Questions & Suspicions" },
      ];

      for (const sec of sectionMeta) {
        lines.push(`## ${sec.heading}`);
        const entries = data.notes.filter((n) => n.section === sec.id);
        if (entries.length === 0) {
          lines.push("_No entries._", "");
        } else {
          for (const entry of entries) {
            const linkedTitles = entry.linkedEvidenceIds
              .map((id) => discoveredClues.find((c) => c.id === id)?.title)
              .filter(Boolean);
            lines.push(
              `### ${entry.title}${entry.eraTag ? ` [${entry.eraTag}]` : ""}`,
              entry.body || "_Empty_",
              ...(linkedTitles.length > 0 ? [`- Linked Evidence: ${linkedTitles.join(", ")}`] : []),
              "",
            );
          }
        }
      }

      const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `detective-notebook-${matchKey.toLowerCase()}.md`;
      a.click();
      URL.revokeObjectURL(url);
    },
    [data, matchKey],
  );

  return {
    notes: data.notes,
    clueObservations: data.clueObservations,
    lastSavedAt,
    createNote,
    updateNote,
    deleteNote,
    setClueObservation,
    exportMarkdown,
  };
}
