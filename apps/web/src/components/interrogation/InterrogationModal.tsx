import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  AlertTriangle,
  BookMarked,
  FileSearch,
  Loader2,
  Send,
  ShieldAlert,
  Sparkles,
  X,
} from "lucide-react";
import type * as THREE from "three";
import type {
  InterrogationEmotionalState,
  InterrogationSessionPayload,
  WorldCluePayload,
} from "@mystery/shared";
import { BlockyAvatar } from "../../engine3d/BlockyAvatar";

interface InterrogationModalProps {
  session: InterrogationSessionPayload | null;
  ownedClues: WorldCluePayload[];
  isAwaitingReply: boolean;
  onAsk: (question: string, presentedClueId?: string) => void;
  onPinQuoteToNotebook: (suspectName: string, quoteText: string) => void;
  onClose: () => void;
}

const QUICK_QUESTIONS = [
  "Where were you during the blackout?",
  "What did you personally witness?",
  "Who here do you distrust the most?",
  "You're hiding something—tell me the truth.",
];

const EMOTION_BADGE: Record<InterrogationEmotionalState, { label: string; className: string }> = {
  calm: { label: "Calm", className: "border-emerald-400/35 bg-emerald-500/15 text-emerald-300" },
  guarded: { label: "Guarded", className: "border-amber-400/35 bg-amber-500/15 text-amber-200" },
  evasive: { label: "Evasive", className: "border-sky-400/35 bg-sky-500/15 text-sky-300" },
  defensive: { label: "Defensive", className: "border-orange-400/45 bg-orange-500/15 text-orange-300" },
  rattled: { label: "Rattled", className: "border-rose-500/55 bg-rose-500/20 text-rose-200 animate-pulse" },
};

function SuspectPortraitBust({
  accentColor,
  emotionalState,
}: {
  accentColor: string;
  emotionalState: InterrogationEmotionalState;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    const jitter = emotionalState === "rattled" ? Math.sin(t * 14) * 0.035 : 0;
    ref.current.rotation.y = Math.sin(t * 0.8) * 0.28 + jitter;
  });

  return (
    <group ref={ref} position={[0, -1.28, 0]}>
      <BlockyAvatar
        accentColor={accentColor}
        isMoving={false}
        isSprinting={false}
        isJumping={false}
        holdLantern={false}
        castLanternLight={false}
      />
    </group>
  );
}

/**
 * 3D Interrogation Room Overlay.
 * Opens when pressing E near any roaming AI suspect in the 3D world.
 * Lets players ask free-form questions, present discovered clues, track live Trust & Stress,
 * and pin incriminating quotes straight into their private Detective Notebook.
 */
export function InterrogationModal({
  session,
  ownedClues,
  isAwaitingReply,
  onAsk,
  onPinQuoteToNotebook,
  onClose,
}: InterrogationModalProps) {
  const [questionText, setQuestionText] = useState("");
  const [selectedClueId, setSelectedClueId] = useState<string>("");
  const [pinnedMessageIds, setPinnedMessageIds] = useState<string[]>([]);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [session?.history.length]);

  if (!session) return null;

  const emotionStyle = EMOTION_BADGE[session.emotionalState] ?? EMOTION_BADGE.guarded;
  const selectedClue = ownedClues.find((c) => c.id === selectedClueId);

  function submitQuestion(text: string) {
    const clean = text.trim();
    if (!clean || isAwaitingReply) return;
    onAsk(clean, selectedClueId || undefined);
    setQuestionText("");
    setSelectedClueId("");
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-6">
      <div className="grid h-[86vh] w-full max-w-5xl grid-cols-1 overflow-hidden rounded-2xl border border-amber-400/35 bg-[#0a0e16] shadow-2xl md:grid-cols-12">
        {/* LEFT COLUMN: 3D Suspect Portrait, Trust/Stress Telemetry & Present Evidence */}
        <div className="flex flex-col border-b border-white/10 bg-[#070a11] md:col-span-4 md:border-b-0 md:border-r overflow-y-auto">
          {/* Live 3D Suspect Bust */}
          <div className="relative h-48 shrink-0 border-b border-white/10 bg-gradient-to-b from-[#101624] to-[#06080f]">
            <Canvas camera={{ position: [0, 0.25, 2.2], fov: 40 }}>
              <ambientLight intensity={0.5} color="#94a3b8" />
              <pointLight
                position={[2, 2.5, 2.5]}
                intensity={2.8}
                color={session.emotionalState === "rattled" ? "#fb7185" : "#ffd599"}
              />
              <pointLight position={[-2, 1, -1.5]} intensity={1.5} color={session.accentColor} />
              <SuspectPortraitBust
                accentColor={session.accentColor}
                emotionalState={session.emotionalState}
              />
            </Canvas>

            <span
              className={`absolute right-3 top-3 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${emotionStyle.className}`}
            >
              {emotionStyle.label}
            </span>
          </div>

          <div className="p-4 space-y-4 text-xs flex-1">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                {session.archetypeCode} · AI Suspect
              </p>
              <h2 className="font-display text-2xl font-semibold text-[#f7f2e7] leading-tight">
                {session.characterName}
              </h2>
              <p className="text-amber-200/85">{session.archetypeTitle}</p>
            </div>

            {/* Stress & Trust Telemetry */}
            <div className="space-y-3 rounded-xl border border-white/10 bg-[#0c111b] p-3.5">
              <div>
                <div className="flex items-center justify-between font-mono text-[10px] mb-1">
                  <span className="text-slate-400">STRESS / PRESSURE</span>
                  <span
                    className={
                      session.stressLevel >= 65 ? "text-rose-300 font-bold" : "text-amber-300"
                    }
                  >
                    {session.stressLevel}%
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      session.stressLevel >= 65 ? "bg-rose-500" : "bg-amber-400"
                    }`}
                    style={{ width: `${session.stressLevel}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between font-mono text-[10px] mb-1">
                  <span className="text-slate-400">TRUST TOWARD YOU</span>
                  <span
                    className={session.trustScore >= 0 ? "text-emerald-300" : "text-rose-300"}
                  >
                    {session.trustScore >= 0 ? `+${session.trustScore}` : session.trustScore}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      session.trustScore >= 0 ? "bg-emerald-400" : "bg-rose-400"
                    }`}
                    style={{ width: `${Math.round(((session.trustScore + 100) / 200) * 100)}%` }}
                  />
                </div>
              </div>

              {session.secretRevealed && (
                <div className="flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/15 px-2.5 py-1.5 font-mono text-[10px] text-rose-200">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  Composure Broken · Secret Revealed
                </div>
              )}
            </div>

            {/* Present Discovered Evidence Drawer */}
            <div className="space-y-2">
              <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-amber-300">
                <FileSearch className="h-3.5 w-3.5" />
                Present Discovered Clue
              </p>

              {ownedClues.length === 0 ? (
                <p className="rounded-lg border border-dashed border-white/10 bg-black/30 p-3 text-[11px] text-slate-500">
                  Inspect 3D objects in the scene first to confront {session.characterName} with
                  physical evidence.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {ownedClues.map((clue) => {
                    const isSelected = clue.id === selectedClueId;
                    return (
                      <button
                        key={clue.id}
                        type="button"
                        onClick={() => setSelectedClueId(isSelected ? "" : clue.id)}
                        className={`w-full rounded-lg border px-3 py-2 text-left text-[11px] transition cursor-pointer ${
                          isSelected
                            ? "border-amber-400/70 bg-amber-500/20 text-amber-100"
                            : "border-white/10 bg-[#0c111b] text-slate-300 hover:border-white/25"
                        }`}
                      >
                        <p className="font-semibold truncate">{clue.title}</p>
                        <p className="font-mono text-[9px] text-slate-400">
                          {clue.eraLabel} · {isSelected ? "Armed to present" : "Click to attach"}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Live Interrogation Transcript & Question Input */}
        <div className="flex flex-col md:col-span-8 h-full overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-amber-300" />
              <span className="font-mono text-xs uppercase tracking-widest text-slate-200">
                Interrogation Transcript · Private Conversation
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs text-slate-200 hover:bg-white/[0.12] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              End Talk
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto p-5">
            {session.history.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-[#0d121d] p-5 text-xs text-slate-300 space-y-2">
                <p className="font-display text-xl text-[#f7f2e7]">
                  {session.characterName} stops and eyes your lantern warily.
                </p>
                <p className="text-slate-400">
                  Every suspect only knows what they personally witnessed, heard, or hid. Ask about
                  their alibi, press them on another suspect, or present discovered evidence to
                  crack their composure.
                </p>
              </div>
            ) : (
              session.history.map((msg) => {
                const isPlayer = msg.speaker === "player";
                const isPinned = pinnedMessageIds.includes(msg.id);

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isPlayer ? "items-end" : "items-start"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl border px-4 py-3 text-xs leading-relaxed ${
                        isPlayer
                          ? "border-amber-400/35 bg-amber-500/15 text-amber-50"
                          : "border-white/12 bg-[#101624] text-slate-100"
                      }`}
                    >
                      <div className="mb-1 flex items-center justify-between gap-3 font-mono text-[10px] text-slate-400">
                        <span className="font-semibold text-slate-300">{msg.speakerName}</span>
                        {msg.emotionalState && (
                          <span className="uppercase text-amber-300/80">{msg.emotionalState}</span>
                        )}
                      </div>

                      {msg.presentedClueTitle && (
                        <div className="mb-2 inline-flex items-center gap-1 rounded bg-rose-500/20 px-2 py-0.5 font-mono text-[10px] text-rose-200">
                          <AlertTriangle className="h-3 w-3" />
                          Presented: {msg.presentedClueTitle}
                        </div>
                      )}

                      <p className="whitespace-pre-wrap">{msg.text}</p>

                      {!isPlayer && (
                        <div className="mt-2 flex justify-end border-t border-white/[0.07] pt-1.5">
                          <button
                            type="button"
                            disabled={isPinned}
                            onClick={() => {
                              setPinnedMessageIds((prev) => [...prev, msg.id]);
                              onPinQuoteToNotebook(session.characterName, msg.text);
                            }}
                            className="inline-flex items-center gap-1 font-mono text-[10px] text-amber-300/90 hover:text-amber-200 disabled:text-emerald-400 cursor-pointer"
                          >
                            <BookMarked className="h-3 w-3" />
                            {isPinned ? "Pinned to Suspects Tab ✓" : "Pin Quote to Notebook"}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}

            {isAwaitingReply && (
              <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#101624] px-4 py-2.5 text-xs text-slate-300">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-300" />
                {session.characterName} is thinking...
              </div>
            )}
            <div ref={scrollEndRef} />
          </div>

          {/* Quick-Ask Chips + Input Form */}
          <div className="border-t border-white/10 bg-[#080c14] p-4 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {QUICK_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={isAwaitingReply}
                  onClick={() => submitQuestion(q)}
                  className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-[11px] text-slate-300 transition hover:border-amber-400/40 hover:text-amber-200 disabled:opacity-45 cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>

            {selectedClue && (
              <div className="flex items-center justify-between rounded-lg border border-amber-400/45 bg-amber-500/15 px-3 py-1.5 text-[11px] text-amber-200">
                <span>
                  Confronting with evidence: <strong>{selectedClue.title}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedClueId("")}
                  className="text-amber-300 hover:text-white cursor-pointer"
                >
                  Remove
                </button>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitQuestion(questionText);
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                maxLength={280}
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder={`Question ${session.characterName}...`}
                className="flex-1 rounded-xl border border-white/15 bg-[#06090f] px-4 py-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400/60 focus:outline-none"
              />
              <button
                type="submit"
                disabled={isAwaitingReply || questionText.trim().length === 0}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition hover:bg-amber-400 disabled:opacity-45 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                Ask
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
