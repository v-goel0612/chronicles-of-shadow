import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Compass,
  FileSearch,
  Lock,
  MapPin,
  User,
} from "lucide-react";
import type { PublicCaseBriefing } from "@mystery/shared";

interface CaseIntroductionScreenProps {
  briefing: PublicCaseBriefing | null;
  isHost: boolean;
  onAdvanceToInvestigation: () => void;
}

export function CaseIntroductionScreen({
  briefing,
  isHost,
  onAdvanceToInvestigation,
}: CaseIntroductionScreenProps) {
  if (!briefing) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#0d121c]/90 p-10 text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-amber-300">
          Loading Case Briefing...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Inciting Incident Narrative Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-amber-400/30 bg-gradient-to-br from-[#141925] via-[#0d121c] to-[#080b11] p-7 sm:p-9 shadow-2xl">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/15 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-300">
              <FileSearch className="h-3.5 w-3.5" />
              Mystery Begins · Official Case Briefing
            </span>

            <div>
              <h1 className="font-display text-4xl font-semibold text-[#f7f2e7] sm:text-5xl">
                {briefing.title}
              </h1>
              <p className="mt-1 text-sm font-medium text-amber-200/90">
                {briefing.settingName} — {briefing.tagline}
              </p>
            </div>

            <p className="text-sm leading-relaxed text-slate-200 sm:text-base">
              {briefing.incitingIncident}
            </p>
          </div>

          {/* Subject / Victim Card */}
          <div className="shrink-0 rounded-xl border border-rose-500/30 bg-rose-500/[0.08] p-5 lg:w-72">
            <p className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-rose-300">
              <AlertTriangle className="h-3.5 w-3.5" />
              {briefing.subjectLabel}
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-[#f7f2e7]">
              {briefing.subjectName}
            </h2>
            <p className="text-xs text-rose-200/80">{briefing.subjectRole}</p>
            <p className="mt-3 border-t border-rose-500/20 pt-3 text-xs leading-relaxed text-slate-300">
              {briefing.lastSeenSummary}
            </p>
          </div>
        </div>
      </section>

      {/* Connected Timeline Eras */}
      <section className="rounded-2xl border border-white/10 bg-[#0d121c]/95 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="inline-flex items-center gap-2 font-display text-2xl font-semibold text-[#f7f2e7]">
            <Compass className="h-5 w-5 text-amber-300" />
            Connected Timelines to Reconstruct
          </h2>
          <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
            {briefing.eras.length} Chronological Eras
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {briefing.eras.map((era) => (
            <div
              key={era.id}
              className="rounded-xl border border-white/10 bg-[#080c13] p-4"
            >
              <span className="inline-block rounded bg-amber-500/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-amber-300">
                {era.label}
              </span>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-300">{era.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Public Facts + Case Locations */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-white/10 bg-[#0d121c]/95 p-6 space-y-4 lg:col-span-5">
          <h2 className="font-display text-2xl font-semibold text-[#f7f2e7]">
            Verified Public Facts
          </h2>
          <ul className="space-y-3">
            {briefing.publicFacts.map((fact, idx) => (
              <li
                key={fact}
                className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-[#080c13] p-3.5 text-xs leading-relaxed text-slate-200"
              >
                <span className="font-mono text-[11px] font-semibold text-amber-300">
                  0{idx + 1}
                </span>
                <span>{fact}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0d121c]/95 p-6 space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="inline-flex items-center gap-2 font-display text-2xl font-semibold text-[#f7f2e7]">
              <MapPin className="h-5 w-5 text-amber-300" />
              Case Locations
            </h2>
            <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
              {briefing.locations.filter((l) => !l.isRestricted).length} Open ·{" "}
              {briefing.locations.filter((l) => l.isRestricted).length} Restricted
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {briefing.locations.map((loc) => (
              <div
                key={loc.id}
                className={`rounded-xl border p-4 ${
                  loc.isRestricted
                    ? "border-rose-500/25 bg-rose-500/[0.04]"
                    : "border-white/10 bg-[#080c13]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-100">{loc.name}</p>
                  {loc.isRestricted ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded bg-rose-500/15 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-rose-300">
                      <Lock className="h-2.5 w-2.5" />
                      Restricted
                    </span>
                  ) : (
                    <span className="shrink-0 rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-emerald-300">
                      Open
                    </span>
                  )}
                </div>
                <p className="mt-1 font-mono text-[10px] text-amber-300/80">{loc.eraLabel}</p>
                <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
                  {loc.description}
                </p>
                {loc.unlockHint && (
                  <p className="mt-2 text-[10px] italic text-rose-200/80">{loc.unlockHint}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 8-Character Suspect Cast */}
      <section className="rounded-2xl border border-white/10 bg-[#0d121c]/95 p-6 space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#f7f2e7]">
          Persons of Interest (8 Active Characters)
        </h2>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {briefing.cast.map((member) => (
            <div
              key={member.slotIndex}
              className="rounded-xl border border-white/10 bg-[#080c13] p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="rounded px-1.5 py-0.5 font-mono text-[10px] font-bold"
                  style={{
                    backgroundColor: `${member.accentColor}22`,
                    color: member.accentColor,
                  }}
                >
                  {member.archetypeCode}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[10px] text-slate-400">
                  {member.controlType === "bot" ? (
                    <>
                      <Bot className="h-3 w-3 text-sky-300" />
                      AI
                    </>
                  ) : (
                    <>
                      <User className="h-3 w-3 text-amber-300" />
                      Human
                    </>
                  )}
                </span>
              </div>
              <p className="mt-2 font-display text-lg font-semibold text-[#f7f2e7] leading-tight">
                {member.characterName}
              </p>
              <p className="text-[11px] font-medium text-amber-200/80">{member.archetypeTitle}</p>
              <p className="mt-2 text-[11px] leading-snug text-slate-400">{member.publicSummary}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Host Advance Footer */}
      <section className="flex flex-col gap-3 rounded-2xl border border-amber-400/25 bg-[#0d121c]/95 p-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-300">
          {isHost
            ? "When your group has finished reading the briefing, open the Investigation Hub."
            : "Waiting for the briefing timer or Host to open the Investigation Hub."}
        </p>

        {isHost && (
          <button
            type="button"
            onClick={onAdvanceToInvestigation}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-950 transition hover:bg-amber-400 cursor-pointer"
          >
            Enter Investigation Hub
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </section>
    </div>
  );
}
