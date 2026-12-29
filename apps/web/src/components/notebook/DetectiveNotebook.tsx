import { useState } from "react";
import {
  BookOpen,
  Clock,
  Download,
  FileSearch,
  HelpCircle,
  Link2,
  Lock,
  Plus,
  Share2,
  StickyNote,
  Trash2,
  Users,
  X,
} from "lucide-react";
import type { PrototypeClue } from "../../engine3d/prototypeClues";
import type { NotebookSection, PersonalNote } from "./useNotebookStore";

export type NotebookClueItem = PrototypeClue & { sharedByName?: string };

interface DetectiveNotebookProps {
  isOpen: boolean;
  onClose: () => void;
  playerName: string;
  caseTitle: string;
  eras: string[];
  discoveredClues: NotebookClueItem[];
  notes: PersonalNote[];
  clueObservations: Record<string, string>;
  lastSavedAt: string;
  onCreateNote: (section: Exclude<NotebookSection, "evidence">, eraTag?: string) => PersonalNote;
  onUpdateNote: (
    noteId: string,
    patch: Partial<Pick<PersonalNote, "title" | "body" | "eraTag" | "linkedEvidenceIds">>,
  ) => void;
  onDeleteNote: (noteId: string) => void;
  onSetClueObservation: (clueId: string, observation: string) => void;
  onExport: () => void;
  onReinspectClue?: (clue: PrototypeClue) => void;
  onShareClue?: (clueId: string) => void;
}

const TABS: { id: NotebookSection; label: string; icon: typeof StickyNote }[] = [
  { id: "my_notes", label: "My Notes", icon: StickyNote },
  { id: "suspects", label: "Suspects", icon: Users },
  { id: "timeline", label: "Timeline", icon: Clock },
  { id: "questions", label: "Questions", icon: HelpCircle },
  { id: "evidence", label: "Evidence", icon: FileSearch },
];

/**
 * Private Detective Investigation Journal.
 * Styled like a dark leather detective notebook with 5 structured tabs,
 * auto-saving, note-to-evidence linking, and Markdown export.
 */
export function DetectiveNotebook({
  isOpen,
  onClose,
  playerName,
  caseTitle,
  eras,
  discoveredClues,
  notes,
  clueObservations,
  lastSavedAt,
  onCreateNote,
  onUpdateNote,
  onDeleteNote,
  onSetClueObservation,
  onExport,
  onReinspectClue,
  onShareClue,
}: DetectiveNotebookProps) {
  const [activeTab, setActiveTab] = useState<NotebookSection>("evidence");
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);

  if (!isOpen) return null;

  const sectionNotes =
    activeTab === "evidence" ? [] : notes.filter((n) => n.section === activeTab);
  const activeNote =
    sectionNotes.find((n) => n.id === selectedNoteId) ?? sectionNotes[0] ?? null;

  function handleAddNote() {
    if (activeTab === "evidence") return;
    const created = onCreateNote(activeTab, activeTab === "timeline" ? eras[0] : undefined);
    setSelectedNoteId(created.id);
  }

  function toggleEvidenceLink(note: PersonalNote, clueId: string) {
    const exists = note.linkedEvidenceIds.includes(clueId);
    const next = exists
      ? note.linkedEvidenceIds.filter((id) => id !== clueId)
      : [...note.linkedEvidenceIds, clueId];
    onUpdateNote(note.id, { linkedEvidenceIds: next });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-6">
      <div className="flex h-[86vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-amber-400/35 bg-[#0b0e16] shadow-[0_24px_80px_rgba(0,0,0,0.85)]">
        {/* Leather Journal Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-[#16120e] via-[#111520] to-[#0c1018] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-500/15 text-amber-300">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-2xl font-semibold text-[#f7f2e7] leading-none">
                  Detective&apos;s Private Notebook
                </h2>
                <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                  <Lock className="h-2.5 w-2.5" />
                  Private
                </span>
              </div>
              <p className="mt-1 font-mono text-[10px] text-slate-400">
                {playerName} · {caseTitle}
                {lastSavedAt ? ` · Auto-saved ${lastSavedAt}` : ""}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onExport}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-200 transition hover:bg-amber-500/20 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Export Notes
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-white/10 bg-white/[0.06] p-2 text-slate-300 transition hover:bg-white/[0.12] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 5 Organized Section Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-white/10 bg-[#090c13] px-4 py-2.5">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isSelected = tab.id === activeTab;
            const count =
              tab.id === "evidence"
                ? discoveredClues.length
                : notes.filter((n) => n.section === tab.id).length;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition cursor-pointer ${
                  isSelected
                    ? "border border-amber-400/50 bg-amber-500/15 text-amber-200"
                    : "border border-transparent text-slate-400 hover:bg-white/[0.05] hover:text-slate-200"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
                <span className="rounded-full bg-black/40 px-1.5 py-0.5 font-mono text-[10px]">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-hidden">
          {activeTab === "evidence" ? (
            <div className="h-full overflow-y-auto p-5 space-y-4">
              {discoveredClues.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/15 bg-[#080b12] p-10 text-center">
                  <FileSearch className="mx-auto h-8 w-8 text-slate-500" />
                  <p className="mt-3 font-display text-2xl text-slate-300">
                    No Evidence Logged Yet
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Explore the 3D environment and press <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono">E</kbd> near glowing objects to inspect and record clues here.
                  </p>
                </div>
              ) : (
                discoveredClues.map((clue) => {
                  const linkedNotes = notes.filter((n) => n.linkedEvidenceIds.includes(clue.id));

                  return (
                    <div
                      key={clue.id}
                      className="rounded-xl border border-white/10 bg-[#0d121d] p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded bg-amber-500/20 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-300">
                              Era · {clue.eraLabel}
                            </span>
                            <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[10px] uppercase text-slate-300">
                              {clue.category}
                            </span>
                            {clue.sharedByName && (
                              <span className="rounded bg-sky-500/15 px-2 py-0.5 font-mono text-[10px] text-sky-300">
                                Shared by {clue.sharedByName}
                              </span>
                            )}
                            <span className="font-mono text-[11px] text-slate-400">
                              {clue.locationName}
                            </span>
                          </div>
                          <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#f7f2e7]">
                            {clue.title}
                          </h3>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {onShareClue && (
                            <button
                              type="button"
                              onClick={() => onShareClue(clue.id)}
                              title="Share this clue (your personal notes stay private)"
                              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/35 bg-sky-500/15 px-3 py-1.5 text-[11px] font-medium text-sky-200 transition hover:bg-sky-500/25 cursor-pointer"
                            >
                              <Share2 className="h-3.5 w-3.5" />
                              Share Clue
                            </button>
                          )}
                          {onReinspectClue && (
                            <button
                              type="button"
                              onClick={() => onReinspectClue(clue)}
                              className="rounded-lg border border-white/15 bg-white/[0.05] px-3 py-1.5 text-[11px] font-medium text-slate-200 transition hover:border-amber-400/40 hover:text-amber-200 cursor-pointer"
                            >
                              Inspect 3D Object
                            </button>
                          )}
                        </div>
                      </div>

                      <p className="text-xs leading-relaxed text-slate-300">{clue.summary}</p>

                      <div>
                        <label className="block font-mono text-[10px] uppercase tracking-widest text-slate-400 mb-1">
                          Your Private Observation Beside This Clue
                        </label>
                        <textarea
                          rows={2}
                          value={clueObservations[clue.id] ?? ""}
                          onChange={(e) => onSetClueObservation(clue.id, e.target.value)}
                          placeholder="Jot down what this contradicts, who had access, or what to check next..."
                          className="w-full rounded-lg border border-white/12 bg-[#070a10] p-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400/60 focus:outline-none"
                        />
                      </div>

                      {linkedNotes.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px] text-sky-300">
                          <Link2 className="h-3.5 w-3.5" />
                          <span className="font-mono text-[10px] uppercase text-slate-400">
                            Linked Notes:
                          </span>
                          {linkedNotes.map((n) => (
                            <span
                              key={n.id}
                              className="rounded bg-sky-500/15 px-2 py-0.5 text-[11px] text-sky-200"
                            >
                              {n.title}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          ) : (
            <div className="grid h-full grid-cols-1 md:grid-cols-12">
              {/* Left List of Notes in Section */}
              <div className="flex flex-col border-b border-white/10 bg-[#080b12] md:col-span-4 md:border-b-0 md:border-r">
                <div className="border-b border-white/10 p-3">
                  <button
                    type="button"
                    onClick={handleAddNote}
                    className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-500/20 border border-amber-400/40 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/30 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    New Entry
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-2.5 space-y-2 max-h-44 md:max-h-none">
                  {sectionNotes.length === 0 ? (
                    <p className="p-4 text-center text-xs text-slate-500">
                      No entries yet. Click &ldquo;New Entry&rdquo; to start recording your private
                      theories.
                    </p>
                  ) : (
                    sectionNotes.map((note) => {
                      const isCurrent = activeNote?.id === note.id;
                      return (
                        <button
                          key={note.id}
                          type="button"
                          onClick={() => setSelectedNoteId(note.id)}
                          className={`w-full rounded-xl border p-3 text-left transition cursor-pointer ${
                            isCurrent
                              ? "border-amber-400/50 bg-amber-500/12"
                              : "border-white/[0.08] bg-[#0c101a] hover:border-white/20"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-xs font-semibold text-slate-100">
                              {note.title || "Untitled"}
                            </p>
                            {note.eraTag && (
                              <span className="shrink-0 rounded bg-black/40 px-1.5 py-0.5 font-mono text-[9px] text-amber-300">
                                {note.eraTag}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 line-clamp-2 text-[11px] text-slate-400">
                            {note.body || "Empty note..."}
                          </p>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Right Note Editor + Evidence Linker */}
              <div className="flex flex-col overflow-y-auto p-5 md:col-span-8 space-y-4">
                {activeNote ? (
                  <>
                    <div className="flex flex-wrap items-center gap-3">
                      <input
                        type="text"
                        value={activeNote.title}
                        onChange={(e) => onUpdateNote(activeNote.id, { title: e.target.value })}
                        placeholder="Note title..."
                        className="flex-1 rounded-xl border border-white/15 bg-[#070a10] px-3.5 py-2 font-display text-2xl font-semibold text-[#f7f2e7] focus:border-amber-400/60 focus:outline-none"
                      />

                      {activeTab === "timeline" && (
                        <select
                          value={activeNote.eraTag ?? eras[0]}
                          onChange={(e) => onUpdateNote(activeNote.id, { eraTag: e.target.value })}
                          className="rounded-xl border border-white/15 bg-[#070a10] px-3 py-2.5 font-mono text-xs text-amber-300 focus:border-amber-400/60 focus:outline-none"
                        >
                          {eras.map((era) => (
                            <option key={era} value={era}>
                              Era: {era}
                            </option>
                          ))}
                        </select>
                      )}

                      <button
                        type="button"
                        onClick={() => onDeleteNote(activeNote.id)}
                        title="Delete note"
                        className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2.5 text-rose-300 transition hover:bg-rose-500/20 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <textarea
                      value={activeNote.body}
                      onChange={(e) => onUpdateNote(activeNote.id, { body: e.target.value })}
                      rows={10}
                      placeholder={
                        activeTab === "suspects"
                          ? "Record suspicious behavior, alibi holes, or possible motives..."
                          : activeTab === "timeline"
                            ? "Reconstruct what happened in this era and how it connects to the murder..."
                            : activeTab === "questions"
                              ? "List unanswered questions you want to ask suspects..."
                              : "Write anything you want here — saved automatically and kept strictly private..."
                      }
                      className="flex-1 min-h-[200px] w-full rounded-xl border border-white/12 bg-[#070a10] p-4 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-amber-400/60 focus:outline-none"
                    />

                    {/* Link Note to Discovered Evidence */}
                    <div className="rounded-xl border border-white/10 bg-[#080c14] p-3.5 space-y-2">
                      <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-slate-400">
                        <Link2 className="h-3.5 w-3.5 text-amber-300" />
                        Link Discovered Evidence to This Note
                      </p>

                      {discoveredClues.length === 0 ? (
                        <p className="text-[11px] text-slate-500">
                          Discover evidence objects in the 3D scene to link them here.
                        </p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {discoveredClues.map((clue) => {
                            const linked = activeNote.linkedEvidenceIds.includes(clue.id);
                            return (
                              <button
                                key={clue.id}
                                type="button"
                                onClick={() => toggleEvidenceLink(activeNote, clue.id)}
                                className={`rounded-lg border px-2.5 py-1 text-xs transition cursor-pointer ${
                                  linked
                                    ? "border-amber-400/60 bg-amber-500/20 text-amber-200"
                                    : "border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/25"
                                }`}
                              >
                                {linked ? "✓ " : "+ "}
                                {clue.title}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="flex flex-1 flex-col items-center justify-center text-center p-8">
                    <StickyNote className="h-8 w-8 text-slate-600" />
                    <p className="mt-3 font-display text-2xl text-slate-300">
                      Select or Create a Note
                    </p>
                    <p className="mt-1 max-w-sm text-xs text-slate-400">
                      Everything written in your journal stays 100% private to you—never revealed to
                      other players, the host, or AI characters.
                    </p>
                    <button
                      type="button"
                      onClick={handleAddNote}
                      className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Write First Note
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
