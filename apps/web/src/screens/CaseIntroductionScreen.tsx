import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileSearch,
  Lock,
  MapPin,
  Pause,
  Play,
  User,
} from "lucide-react";
import type { PublicCaseBriefing } from "@mystery/shared";
import { soundEngine } from "../audio/SoundEngine";

interface CaseIntroductionScreenProps {
  briefing: PublicCaseBriefing | null;
  isHost: boolean;
  onAdvanceToInvestigation: () => void;
}

const INTRO_BEATS = [
  { id: "incident" as const, label: "01 · The Incident", durationMs: 8500 },
  { id: "eras" as const, label: "02 · Connected Timelines", durationMs: 8000 },
  { id: "cast" as const, label: "03 · Suspects & Locations", durationMs: 8000 },
];

/**
 * Animated 3-Beat Storytelling Case Intro ("Mystery Begins").
 * Auto-plays through the inciting incident, chronological eras, and cast/locations
 * before dropping everyone straight into the integrated 3D investigation world.
 */
export function CaseIntroductionScreen({
  briefing,
  isHost,
  onAdvanceToInvestigation,
}: CaseIntroductionScreenProps) {
  const [beatIndex, setBeatIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    setBeatIndex(0);
    setProgress(0);
    setIsPlaying(true);
  }, [briefing?.caseInstanceId]);

  useEffect(() => {
    if (!briefing || !isPlaying) return;
    if (beatIndex >= INTRO_BEATS.length - 1 && progress >= 100) return;

    const tickMs = 50;
    const step = (tickMs / INTRO_BEATS[beatIndex].durationMs) * 100;

    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev + step >= 100) {
          if (beatIndex < INTRO_BEATS.length - 1) {
            soundEngine.playInteract();
            setBeatIndex((i) => i + 1);
            return 0;
          }
          setIsPlaying(false);
          return 100;
        }
        return prev + step;
      });
    }, tickMs);

    return () => window.clearInterval(timer);
  }, [beatIndex, briefing, isPlaying, progress]);

  function jumpToBeat(nextIdx: number) {
    const clamped = Math.max(0, Math.min(INTRO_BEATS.length - 1, nextIdx));
    soundEngine.playInteract();
    setBeatIndex(clamped);
    setProgress(0);
  }

  if (!briefing) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#0d121c]/90 p-10 text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-amber-300">
          Loading Case Briefing...
        </p>
      </div>
    );
  }

  const currentBeat = INTRO_BEATS[beatIndex];

  return (
    <div className="space-y-5">
      {/* Top 3-Beat Animated Timeline Scrubber */}
      <section className="rounded-2xl border border-white/10 bg-[#0c111b]/95 p-4 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <span className="inline-flex items-center gap-1.5 rounded bg-amber-500/15 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-amber-300">
            <FileSearch className="h-3.5 w-3.5" />
            Mystery Begins · Case Opening
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.05] px-2.5 py-1.5 text-[11px] font-medium text-slate-200 hover:bg-white/[0.1] cursor-pointer"
            >
              {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              {isPlaying ? "Pause" : "Resume"}
            </button>
            <button
              type="button"
              disabled={beatIndex === 0}
              onClick={() => jumpToBeat(beatIndex - 1)}
              className="rounded-lg border border-white/12 bg-white/[0.05] p-1.5 text-slate-200 disabled:opacity-35 hover:bg-white/[0.1] cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={beatIndex === INTRO_BEATS.length - 1}
              onClick={() => jumpToBeat(beatIndex + 1)}
              className="rounded-lg border border-white/12 bg-white/[0.05] p-1.5 text-slate-200 disabled:opacity-35 hover:bg-white/[0.1] cursor-pointer"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {INTRO_BEATS.map((beat, idx) => {
            const fill = idx < beatIndex ? 100 : idx === beatIndex ? progress : 0;
            return (
              <button
                key={beat.id}
                type="button"
                onClick={() => jumpToBeat(idx)}
                className="text-left cursor-pointer"
              >
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all duration-75"
                    style={{ width: `${fill}%` }}
                  />
                </div>
                <p
                  className={`mt-1.5 truncate font-mono text-[10px] uppercase tracking-wider ${
                    idx === beatIndex ? "text-amber-200 font-semibold" : "text-slate-500"
                  }`}
                >
                  {beat.label}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Animated Briefing Stage */}
      <section
        key={currentBeat.id}
        className="relative min-h-[420px] overflow-hidden rounded-2xl border border-amber-400/30 bg-gradient-to-br from-[#141925] via-[#0d121c] to-[#080b11] p-7 sm:p-9 shadow-2xl animate-story-beat"
      >
        {/* BEAT 1: THE INCITING INCIDENT */}
        {currentBeat.id === "incident" && (
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl space-y-5">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-amber-300">
                  {briefing.settingName}
                </p>
                <h1 className="mt-1 font-display text-4xl font-semibold text-[#f7f2e7] sm:text-6xl leading-none">
                  {briefing.title}
                </h1>
                <p className="mt-2 text-sm font-medium text-amber-200/90">{briefing.tagline}</p>
              </div>

              <p className="text-sm leading-relaxed text-slate-200 sm:text-base">
                {briefing.incitingIncident}
              </p>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {briefing.publicFacts.map((fact, idx) => (
                  <div
                    key={fact}
                    className="rounded-xl border border-white/10 bg-black/35 p-3 text-xs text-slate-200 animate-timeline-node"
                    style={{ animationDelay: `${idx * 220}ms` }}
                  >
                    <span className="font-mono text-[10px] font-bold text-amber-300 mr-2">
                      0{idx + 1}
                    </span>
                    {fact}
                  </div>
                ))}
              </div>
            </div>

            <div className="shrink-0 rounded-2xl border border-rose-500/35 bg-rose-500/10 p-6 lg:w-72">
              <p className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-rose-300">
                <AlertTriangle className="h-3.5 w-3.5" />
                {briefing.subjectLabel}
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-[#f7f2e7]">
                {briefing.subjectName}
              </h2>
              <p className="text-xs text-rose-200/85">{briefing.subjectRole}</p>
              <p className="mt-4 border-t border-rose-500/20 pt-3 text-xs leading-relaxed text-slate-200">
                {briefing.lastSeenSummary}
              </p>
            </div>
          </div>
        )}

        {/* BEAT 2: CONNECTED CHRONOLOGICAL TIMELINES */}
        {currentBeat.id === "eras" && (
          <div className="space-y-6">
            <div>
              <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-amber-300">
                <Compass className="h-3.5 w-3.5" />
                Multi-Era Reconstruction
              </p>
              <h2 className="mt-1 font-display text-4xl font-semibold text-[#f7f2e7]">
                The Past and Present Are Connected
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Evidence hidden inside the 3D scene spans these eras. Piece together how they link.
              </p>
            </div>

            <div className="relative ml-3 border-l-2 border-amber-400/40 pl-7 space-y-4">
              {briefing.eras.map((era, idx) => (
                <div
                  key={era.id}
                  className="relative rounded-2xl border border-white/12 bg-[#080c14]/95 p-5 animate-timeline-node"
                  style={{ animationDelay: `${idx * 280}ms` }}
                >
                  <span className="absolute -left-[37px] top-6 h-4 w-4 rounded-full border-2 border-[#080c14] bg-amber-400 shadow-[0_0_16px_rgba(245,158,11,0.85)]" />
                  <span className="inline-block rounded bg-amber-500/20 px-2.5 py-0.5 font-mono text-xs font-bold text-amber-300">
                    {era.label}
                  </span>
                  <p className="mt-2 text-sm leading-relaxed text-slate-200">{era.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BEAT 3: 8 PERSONS OF INTEREST & LOCATIONS */}
        {currentBeat.id === "cast" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-amber-300">
                  <MapPin className="h-3.5 w-3.5" />
                  Tonight&apos;s Cast &amp; Crime Scene
                </p>
                <h2 className="mt-1 font-display text-4xl font-semibold text-[#f7f2e7]">
                  8 Suspects Inside {briefing.settingName}
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {briefing.cast.map((member, idx) => (
                <div
                  key={member.slotIndex}
                  className="rounded-xl border border-white/10 bg-[#080c13] p-3.5 animate-timeline-node"
                  style={{ animationDelay: `${idx * 90}ms` }}
                >
                  <div className="flex items-center justify-between gap-1">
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
                  <p className="mt-2 truncate font-display text-lg font-semibold text-[#f7f2e7]">
                    {member.characterName}
                  </p>
                  <p className="truncate text-[11px] text-amber-200/80">{member.archetypeTitle}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 border-t border-white/10 pt-4">
              {briefing.locations.slice(0, 6).map((loc) => (
                <div
                  key={loc.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-black/35 px-3 py-2 text-xs"
                >
                  <span className="truncate text-slate-200">{loc.name}</span>
                  {loc.isRestricted ? (
                    <Lock className="h-3 w-3 shrink-0 text-rose-400" />
                  ) : (
                    <span className="font-mono text-[9px] uppercase text-emerald-300">Open</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Host Launch Footer */}
      <section className="flex flex-col gap-3 rounded-2xl border border-amber-400/25 bg-[#0d121c]/95 p-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-300">
          {isHost
            ? "Ready? Drop everyone directly into the 3D scene to start investigating."
            : "Waiting for the briefing timer or Host to enter the 3D scene."}
        </p>

        {isHost && (
          <button
            type="button"
            onClick={onAdvanceToInvestigation}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-950 transition hover:bg-amber-400 cursor-pointer"
          >
            Begin Investigation
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </section>
    </div>
  );
}
