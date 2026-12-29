import {
  Bot,
  Box,
  FileText,
  GitBranch,
  Lock,
  MapPin,
  MessageSquare,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import type { PrivateDossierPayload, PublicCaseBriefing } from "@mystery/shared";

interface InvestigationPreviewScreenProps {
  briefing: PublicCaseBriefing | null;
  dossier: PrivateDossierPayload | null;
  isHost: boolean;
  onEnter3DInvestigation: () => void;
  onOpenDossier: () => void;
  onReturnToLobby: () => void;
}

/**
 * Clean Phase 2 -> Stage 3A handoff screen.
 * Launches the interactive 3D Archivist House exploration right inside an active match,
 * carrying your private dossier and match-scoped Detective Notebook.
 */
export function InvestigationPreviewScreen({
  briefing,
  dossier,
  isHost,
  onEnter3DInvestigation,
  onOpenDossier,
  onReturnToLobby,
}: InvestigationPreviewScreenProps) {
  if (!briefing) return null;

  return (
    <div className="space-y-6">
      {/* Phase 2 Completion Banner */}
      <section className="rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              Investigation Hub Active · Phase 2 Complete
            </p>
            <h1 className="mt-1 font-display text-3xl font-semibold text-[#f7f2e7]">
              {briefing.title} — Ready for Phase 3 Exploration
            </h1>
            <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-emerald-100/85">
              Your private role ({dossier?.archetypeTitle ?? "Investigator"}), procedural culprit
              branch, and 8-character knowledge partitions are live on the server. Interactive room
              searching, documents/photos/recordings, and the Multi-Timeline Board plug in next in{" "}
              <strong>Phase 3</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onEnter3DInvestigation}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition hover:bg-amber-400 cursor-pointer"
            >
              <Box className="h-4 w-4" />
              Enter 3D Archivist House
            </button>

            <button
              type="button"
              onClick={onOpenDossier}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/45 bg-amber-500/15 px-4 py-2.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25 cursor-pointer"
            >
              <FileText className="h-4 w-4" />
              Open My Dossier
            </button>

            {isHost && (
              <button
                type="button"
                onClick={onReturnToLobby}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.08] px-4 py-2.5 text-xs font-semibold text-slate-100 transition hover:bg-white/[0.15] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Return to Lobby (Roll New Variant)
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Live Generated Locations + Upcoming Phase Modules */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-white/10 bg-[#0d121c]/95 p-6 space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="inline-flex items-center gap-2 font-display text-2xl font-semibold text-[#f7f2e7]">
              <MapPin className="h-5 w-5 text-amber-300" />
              Accessible Locations ({briefing.settingName})
            </h2>
            <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-300">
              Clue Search · Phase 3
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {briefing.locations.map((loc) => (
              <div
                key={loc.id}
                className="rounded-xl border border-white/10 bg-[#080c13] p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-100">{loc.name}</p>
                  {loc.isRestricted && (
                    <Lock className="h-3.5 w-3.5 shrink-0 text-rose-400" />
                  )}
                </div>
                <p className="font-mono text-[10px] text-amber-300/80">{loc.eraLabel}</p>
                <p className="text-[11px] leading-relaxed text-slate-400">{loc.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Phase 3 & Phase 4 Module Placeholders */}
        <aside className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-dashed border-amber-400/25 bg-[#0a0e16]/90 p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 font-display text-xl font-semibold text-slate-200">
                <GitBranch className="h-4 w-4 text-amber-300" />
                Multi-Timeline Board
              </span>
              <span className="rounded bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] uppercase text-amber-300">
                Phase 3
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Drag discovered clues, documents, photos, and letters onto the{" "}
              {briefing.eras.map((e) => e.label).join(" / ")} eras and link contradictions on a
              shared corkboard.
            </p>
          </div>

          <div className="rounded-2xl border border-dashed border-sky-400/25 bg-[#0a0e16]/90 p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 font-display text-xl font-semibold text-slate-200">
                <MessageSquare className="h-4 w-4 text-sky-300" />
                AI Suspect Interrogation
              </span>
              <span className="rounded bg-sky-500/15 px-2 py-0.5 font-mono text-[10px] uppercase text-sky-300">
                Phase 4
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Question all {briefing.cast.filter((c) => c.controlType === "bot").length} AI
              characters, confront their alibis with evidence, and track trust and conversation
              memory.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0d121c]/95 p-5 space-y-2.5">
            <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-slate-400">
              <Bot className="h-3.5 w-3.5 text-sky-300" />
              Active Case Cast
            </p>
            <div className="flex flex-wrap gap-1.5">
              {briefing.cast.map((c) => (
                <span
                  key={c.slotIndex}
                  className="rounded-md border border-white/10 bg-[#080b12] px-2.5 py-1 text-[11px] text-slate-200"
                >
                  {c.characterName} <span className="text-slate-500">({c.archetypeCode})</span>
                </span>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
