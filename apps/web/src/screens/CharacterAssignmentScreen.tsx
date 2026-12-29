import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  FileText,
  Lock,
  Pause,
  Play,
  ShieldAlert,
  Sparkles,
  Target,
  Users,
} from "lucide-react";
import type * as THREE from "three";
import type { LobbySlotView, PrivateDossierPayload } from "@mystery/shared";
import { soundEngine } from "../audio/SoundEngine";
import { BlockyAvatar } from "../engine3d/BlockyAvatar";

interface CharacterAssignmentScreenProps {
  dossier: PrivateDossierPayload | null;
  slots: LobbySlotView[];
  currentSessionId: string;
  isHost: boolean;
  onConfirmDossier: () => void;
  onAdvancePhase: () => void;
}

interface StoryBeatMeta {
  id: "identity" | "timeline" | "tensions" | "secret" | "objective";
  label: string;
  durationMs: number;
}

const STORY_BEATS: StoryBeatMeta[] = [
  { id: "identity", label: "01 · Identity", durationMs: 7500 },
  { id: "timeline", label: "02 · Memories", durationMs: 8500 },
  { id: "tensions", label: "03 · Tensions", durationMs: 8000 },
  { id: "secret", label: "04 · Secret", durationMs: 8500 },
  { id: "objective", label: "05 · Mission", durationMs: 7000 },
];

/** Slowly rotating 3D preview of the player's newly assigned blocky character. */
function AvatarSpotlightTurntable({ accentColor }: { accentColor: string }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.48;
      ref.current.position.y = -0.92 + Math.sin(state.clock.elapsedTime * 1.6) * 0.03;
    }
  });
  return (
    <group ref={ref} position={[0, -0.92, 0]}>
      <BlockyAvatar
        accentColor={accentColor}
        isMoving={false}
        isSprinting={false}
        isJumping={false}
        holdLantern
        castLanternLight
      />
    </group>
  );
}

/**
 * Cinematic Animated Storytelling Dossier Timeline.
 * Unfolds the player's randomly assigned character chapter-by-chapter with a live 3D
 * avatar spotlight, animated chronological memories, trust meters, secret reveal,
 * and Play/Pause/Scrub controls—plus an optional compact "Full Sheet" toggle.
 */
export function CharacterAssignmentScreen({
  dossier,
  slots,
  currentSessionId,
  isHost,
  onConfirmDossier,
  onAdvancePhase,
}: CharacterAssignmentScreenProps) {
  const [beatIndex, setBeatIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [beatProgress, setBeatProgress] = useState(0);
  const [secretRevealed, setSecretRevealed] = useState(true);
  const [showFullSheet, setShowFullSheet] = useState(false);

  const mySlot = slots.find(
    (s) => s.controlType === "human" && s.playerId === currentSessionId,
  );
  const humanSlots = slots.filter((s) => s.controlType === "human");
  const confirmedHumans = humanSlots.filter((s) => s.hasConfirmedDossier).length;

  // Reset story reel when a fresh case dossier arrives
  useEffect(() => {
    setBeatIndex(0);
    setBeatProgress(0);
    setIsPlaying(true);
  }, [dossier?.caseInstanceId]);

  // Smooth auto-advancing storytelling timeline bar
  useEffect(() => {
    if (!dossier || !isPlaying || showFullSheet) return;
    if (beatIndex >= STORY_BEATS.length - 1 && beatProgress >= 100) return;

    const currentDuration = STORY_BEATS[beatIndex].durationMs;
    const tickMs = 50;
    const step = (tickMs / currentDuration) * 100;

    const interval = window.setInterval(() => {
      setBeatProgress((prev) => {
        if (prev + step >= 100) {
          if (beatIndex < STORY_BEATS.length - 1) {
            soundEngine.playInteract();
            setBeatIndex((idx) => idx + 1);
            return 0;
          }
          setIsPlaying(false);
          return 100;
        }
        return prev + step;
      });
    }, tickMs);

    return () => window.clearInterval(interval);
  }, [beatIndex, beatProgress, dossier, isPlaying, showFullSheet]);

  function jumpToBeat(nextIdx: number) {
    const clamped = Math.max(0, Math.min(STORY_BEATS.length - 1, nextIdx));
    soundEngine.playInteract();
    setBeatIndex(clamped);
    setBeatProgress(0);
  }

  if (!dossier) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#0d121c]/90 p-10 text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-amber-300">
          Assigning Random Role &amp; Decrypting Story Timeline...
        </p>
      </div>
    );
  }

  const currentBeat = STORY_BEATS[beatIndex];
  const isCulpritRole = dossier.privateSecret.title.startsWith("YOU");

  return (
    <div className="space-y-5">
      {/* Top Animated Story Timeline Scrubber */}
      <section className="rounded-2xl border border-white/10 bg-[#0c111b]/95 p-4 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded bg-rose-500/20 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-rose-300">
              <Lock className="h-3 w-3" />
              Eyes Only · Animated Dossier
            </span>
            <span className="font-mono text-[11px] text-slate-400">
              Chapter {beatIndex + 1} of {STORY_BEATS.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {!showFullSheet && (
              <>
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.05] px-2.5 py-1.5 text-[11px] font-medium text-slate-200 transition hover:bg-white/[0.1] cursor-pointer"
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
                  disabled={beatIndex === STORY_BEATS.length - 1}
                  onClick={() => jumpToBeat(beatIndex + 1)}
                  className="rounded-lg border border-white/12 bg-white/[0.05] p-1.5 text-slate-200 disabled:opacity-35 hover:bg-white/[0.1] cursor-pointer"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setShowFullSheet((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-500/10 px-3 py-1.5 text-[11px] font-medium text-amber-200 transition hover:bg-amber-500/20 cursor-pointer"
            >
              <FileText className="h-3 w-3" />
              {showFullSheet ? "Animated Timeline" : "Full Sheet"}
            </button>
          </div>
        </div>

        {/* 5-Chapter Animated Progress Bars */}
        {!showFullSheet && (
          <div className="grid grid-cols-5 gap-2">
            {STORY_BEATS.map((beat, idx) => {
              const fillPercent =
                idx < beatIndex ? 100 : idx === beatIndex ? beatProgress : 0;
              return (
                <button
                  key={beat.id}
                  type="button"
                  onClick={() => jumpToBeat(idx)}
                  className="group text-left cursor-pointer"
                >
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full transition-all duration-75"
                      style={{
                        width: `${fillPercent}%`,
                        backgroundColor:
                          beat.id === "secret" && isCulpritRole ? "#ef4444" : dossier.accentColor,
                      }}
                    />
                  </div>
                  <p
                    className={`mt-1.5 truncate font-mono text-[10px] uppercase tracking-wider transition ${
                      idx === beatIndex
                        ? "text-[#f7f2e7] font-semibold"
                        : idx < beatIndex
                          ? "text-slate-400"
                          : "text-slate-600 group-hover:text-slate-400"
                    }`}
                  >
                    {beat.label}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* MAIN CINEMATIC STAGE (Animated Storytelling Mode vs Quick Full-Sheet Fallback) */}
      {!showFullSheet ? (
        <section
          key={currentBeat.id}
          className={`relative min-h-[430px] overflow-hidden rounded-2xl border p-6 sm:p-8 shadow-2xl animate-story-beat ${
            currentBeat.id === "secret"
              ? "border-rose-500/45 bg-gradient-to-br from-[#1b0e14] via-[#0e0c14] to-[#08090f]"
              : "border-white/12 bg-gradient-to-br from-[#121826] via-[#0c101a] to-[#07090f]"
          }`}
        >
          {/* Ambient Role-Tinted Radial Glow */}
          <div
            className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full opacity-20 blur-3xl"
            style={{
              backgroundColor:
                currentBeat.id === "secret" ? "#ef4444" : dossier.accentColor,
            }}
          />

          {/* BEAT 1: IDENTITY + LIVE 3D AVATAR SPOTLIGHT */}
          {currentBeat.id === "identity" && (
            <div className="relative grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
              <div className="h-64 overflow-hidden rounded-2xl border border-white/10 bg-[#060911] lg:col-span-4 lg:h-80">
                <Canvas camera={{ position: [0, 0.35, 3.1], fov: 44 }}>
                  <ambientLight intensity={0.45} color="#93c5fd" />
                  <pointLight position={[2.5, 3, 2.5]} intensity={3.2} color="#ffd699" />
                  <pointLight position={[-2.5, 1, -2]} intensity={1.8} color={dossier.accentColor} />
                  <AvatarSpotlightTurntable accentColor={dossier.accentColor} />
                </Canvas>
              </div>

              <div className="space-y-4 lg:col-span-8">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.2em]"
                  style={{
                    borderColor: `${dossier.accentColor}66`,
                    backgroundColor: `${dossier.accentColor}1a`,
                    color: dossier.accentColor,
                  }}
                >
                  <Sparkles className="h-3 w-3" />
                  Random Role Assigned · {dossier.archetypeCode}
                </span>

                <div>
                  <p className="font-mono text-xs text-slate-400">
                    Tonight, {dossier.characterName}, you step into the shoes of...
                  </p>
                  <h1 className="mt-1 font-display text-4xl font-semibold text-[#f7f2e7] sm:text-6xl leading-none">
                    {dossier.archetypeTitle}
                  </h1>
                </div>

                <p className="text-sm leading-relaxed text-slate-200 sm:text-base">
                  {dossier.backgroundStory}
                </p>

                <div className="flex flex-wrap gap-2 pt-1">
                  {dossier.personalityTraits.map((trait) => (
                    <span
                      key={trait}
                      className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-amber-200"
                    >
                      {trait}
                    </span>
                  ))}
                </div>

                <p className="rounded-xl border border-white/10 bg-black/35 px-4 py-3 text-xs italic text-slate-300">
                  Voice cue: &ldquo;{dossier.speakingStyle}&rdquo;
                </p>
              </div>
            </div>
          )}

          {/* BEAT 2: ANIMATED CHRONOLOGICAL MEMORY TIMELINE */}
          {currentBeat.id === "timeline" && (
            <div className="relative space-y-6">
              <div>
                <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-sky-300">
                  <Clock className="h-3.5 w-3.5" />
                  Your Personal Memory Timeline
                </p>
                <h2 className="mt-1 font-display text-4xl font-semibold text-[#f7f2e7]">
                  What Only You Remember
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Other players do not start with these memories. Use them to catch lies when
                  reconstructing the timeline.
                </p>
              </div>

              <div className="relative ml-3 border-l-2 border-amber-400/40 pl-7 space-y-5">
                {dossier.startingKnowledge.map((entry, idx) => (
                  <div
                    key={entry.id}
                    className="relative rounded-2xl border border-sky-400/25 bg-[#080c15]/95 p-5 animate-timeline-node shadow-lg"
                    style={{ animationDelay: `${idx * 350}ms` }}
                  >
                    {/* Glowing Timeline Dot */}
                    <span
                      className="absolute -left-[37px] top-6 h-4 w-4 rounded-full border-2 border-[#080c15] shadow-[0_0_16px_rgba(217,155,67,0.8)]"
                      style={{ backgroundColor: dossier.accentColor }}
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded bg-amber-500/20 px-2.5 py-0.5 font-mono text-xs font-semibold text-amber-300">
                        ERA · {entry.eraLabel}
                      </span>
                      <span className="font-mono text-xs text-slate-400">
                        {entry.timestampLabel}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-2xl font-semibold text-[#f7f2e7]">
                      {entry.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-200">{entry.summary}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* BEAT 3: RELATIONSHIPS & HIDDEN TENSIONS */}
          {currentBeat.id === "tensions" && (
            <div className="relative space-y-6">
              <div>
                <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-amber-300">
                  <Users className="h-3.5 w-3.5" />
                  Entangled Histories
                </p>
                <h2 className="mt-1 font-display text-4xl font-semibold text-[#f7f2e7]">
                  Who You Trust — And Who You Fear
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {dossier.relationships.map((rel, idx) => {
                  const trustPct = Math.round(((rel.initialTrust + 100) / 200) * 100);
                  const isNegative = rel.initialTrust < 0;
                  return (
                    <div
                      key={`${rel.targetSlotIndex}-${rel.publicLabel}`}
                      className="rounded-2xl border border-white/12 bg-[#080c14]/95 p-5 space-y-3 animate-timeline-node"
                      style={{ animationDelay: `${idx * 260}ms` }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-display text-2xl font-semibold text-[#f7f2e7] leading-tight">
                            {rel.targetName}
                          </p>
                          <p className="text-xs text-amber-200/85">
                            {rel.targetRole} · {rel.publicLabel}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                            isNegative
                              ? "bg-rose-500/20 text-rose-300"
                              : "bg-emerald-500/20 text-emerald-300"
                          }`}
                        >
                          Trust {rel.initialTrust >= 0 ? `+${rel.initialTrust}` : rel.initialTrust}
                        </span>
                      </div>

                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className={`h-full rounded-full ${
                            isNegative ? "bg-rose-400" : "bg-emerald-400"
                          }`}
                          style={{ width: `${trustPct}%` }}
                        />
                      </div>

                      <p className="text-xs leading-relaxed text-slate-200">{rel.hiddenTension}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* BEAT 4: ALIBI & CLASSIFIED PRIVATE SECRET */}
          {currentBeat.id === "secret" && (
            <div className="relative space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="inline-block rounded border border-rose-400/50 bg-rose-500/20 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-rose-200 animate-stamp">
                    {isCulpritRole ? "CULPRIT DOSSIER · EYES ONLY" : "CONFIDENTIAL SECRET · DO NOT SHARE"}
                  </span>
                  <h2 className="mt-2 font-display text-4xl font-semibold text-rose-100">
                    What You Are Hiding Tonight
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setSecretRevealed((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/35 bg-black/40 px-3.5 py-2 font-mono text-xs text-rose-200 hover:bg-black/60 cursor-pointer"
                >
                  {secretRevealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {secretRevealed ? "Mask Secret" : "Reveal Secret"}
                </button>
              </div>

              <div className="rounded-xl border border-amber-400/25 bg-black/35 p-4">
                <p className="font-mono text-[10px] uppercase tracking-widest text-amber-300">
                  Your Stated Alibi
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                  {dossier.alibiSummary}
                </p>
              </div>

              {secretRevealed ? (
                <div className="rounded-2xl border border-rose-500/45 bg-rose-500/12 p-6 space-y-3">
                  <h3 className="font-display text-3xl font-semibold text-rose-100">
                    {dossier.privateSecret.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-rose-50/95">
                    {dossier.privateSecret.summary}
                  </p>
                  <div className="flex items-start gap-2.5 rounded-xl border border-amber-400/30 bg-black/45 p-3.5 text-xs text-amber-200">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                    <span>{dossier.privateSecret.cautionNote}</span>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-rose-500/35 bg-black/40 p-10 text-center font-mono text-xs text-rose-200/70">
                  [ PRIVATE SECRET MASKED — CLICK REVEAL WHEN ALONE ]
                </div>
              )}
            </div>
          )}

          {/* BEAT 5: PERSONAL OBJECTIVE & LAUNCH */}
          {currentBeat.id === "objective" && (
            <div className="relative flex min-h-[340px] flex-col justify-center items-center text-center max-w-2xl mx-auto space-y-5">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-400/50 bg-amber-500/20 text-amber-300 shadow-[0_0_40px_rgba(217,155,67,0.3)]">
                <Target className="h-8 w-8" />
              </div>

              <p className="font-mono text-xs uppercase tracking-[0.25em] text-amber-300">
                {dossier.personalObjective ? "Your Hidden Personal Objective" : "Investigation Ready"}
              </p>

              <h2 className="font-display text-4xl font-semibold text-[#f7f2e7] sm:text-5xl">
                {dossier.personalObjective?.title ?? "Uncover the Truth"}
              </h2>

              <p className="text-sm leading-relaxed text-slate-200 sm:text-base">
                {dossier.personalObjective?.description ??
                  "Explore the 3D environment, gather evidence into your private notebook, and expose the truth behind the timelines."}
              </p>

              <p className="text-xs text-slate-400">
                You can re-open this dossier anytime inside the 3D world by clicking{" "}
                <strong className="text-amber-200">My Dossier</strong>.
              </p>
            </div>
          )}
        </section>
      ) : (
        /* Optional Compact Full-Sheet View */
        <section className="grid grid-cols-1 gap-5 rounded-2xl border border-white/10 bg-[#0d121c]/95 p-6 lg:grid-cols-2">
          <div className="space-y-4">
            <h2 className="font-display text-3xl font-semibold text-[#f7f2e7]">
              {dossier.archetypeTitle} — {dossier.characterName}
            </h2>
            <p className="text-xs leading-relaxed text-slate-300">{dossier.backgroundStory}</p>
            <div className="rounded-xl border border-amber-400/20 bg-amber-500/[0.06] p-3.5 text-xs text-slate-200">
              <strong className="text-amber-300">Alibi:</strong> {dossier.alibiSummary}
            </div>
            <div className="space-y-2">
              <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                Witnessed Memories
              </p>
              {dossier.startingKnowledge.map((k) => (
                <div key={k.id} className="rounded-lg border border-white/10 bg-[#080c13] p-3 text-xs">
                  <span className="font-mono text-[10px] text-amber-300">
                    {k.eraLabel} · {k.timestampLabel}
                  </span>
                  <p className="font-semibold text-slate-100 mt-0.5">{k.title}</p>
                  <p className="text-slate-300 mt-0.5">{k.summary}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-4 text-xs space-y-1.5">
              <p className="font-mono text-[10px] uppercase text-rose-300">Private Secret</p>
              <p className="font-display text-xl font-semibold text-rose-100">
                {dossier.privateSecret.title}
              </p>
              <p className="text-rose-100/90">{dossier.privateSecret.summary}</p>
            </div>

            {dossier.personalObjective && (
              <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 text-xs">
                <p className="font-mono text-[10px] uppercase text-amber-300">Hidden Objective</p>
                <p className="font-display text-xl font-semibold text-[#f7f2e7] mt-1">
                  {dossier.personalObjective.title}
                </p>
                <p className="text-slate-200 mt-1">{dossier.personalObjective.description}</p>
              </div>
            )}

            <div className="space-y-2">
              <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                Relationships
              </p>
              {dossier.relationships.map((r) => (
                <div
                  key={`${r.targetSlotIndex}-${r.publicLabel}`}
                  className="rounded-lg border border-white/10 bg-[#080c13] p-3 text-xs"
                >
                  <p className="font-semibold text-slate-100">
                    {r.targetName} <span className="text-slate-400">({r.targetRole})</span>
                  </p>
                  <p className="text-slate-300 mt-0.5">{r.hiddenTension}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Confirmation & Continue Bar */}
      <section className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#0d121c]/95 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
            Investigator Confirmation
          </p>
          <p className="mt-1 text-sm text-slate-200">
            <strong>{confirmedHumans}</strong> of <strong>{humanSlots.length}</strong> human
            investigators ready to begin.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={Boolean(mySlot?.hasConfirmedDossier)}
            onClick={onConfirmDossier}
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-semibold uppercase tracking-wider transition cursor-pointer ${
              mySlot?.hasConfirmedDossier
                ? "border border-emerald-400/40 bg-emerald-500/20 text-emerald-200 cursor-default"
                : "bg-amber-500 text-slate-950 hover:bg-amber-400"
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            {mySlot?.hasConfirmedDossier ? "Dossier Confirmed" : "Confirm Dossier & Continue"}
          </button>

          {isHost && (
            <button
              type="button"
              onClick={onAdvancePhase}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3 text-xs font-semibold text-slate-100 transition hover:bg-white/[0.12] cursor-pointer"
            >
              Skip to Briefing (Host)
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
