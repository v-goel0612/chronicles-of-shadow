import { useEffect, useState } from "react";
import { Clock, FileText, LogOut, RotateCcw } from "lucide-react";
import type { MatchPhase } from "@mystery/shared";

interface MatchPhaseHudProps {
  caseInstanceId: string;
  caseTitle: string;
  phase: MatchPhase;
  phaseEndsAt: number;
  isHost: boolean;
  hasDossier: boolean;
  onOpenDossier: () => void;
  onReturnToLobby: () => void;
  onLeaveRoom: () => void;
}

const PHASE_STEPS: { id: MatchPhase; label: string }[] = [
  { id: "character_assignment", label: "Dossier" },
  { id: "introduction", label: "Briefing" },
  { id: "investigation", label: "Investigate" },
  { id: "interrogation", label: "Interrogate" },
  { id: "timeline_reconstruction", label: "Timeline" },
  { id: "accusation_voting", label: "Voting" },
  { id: "solution_reveal", label: "Reveal" },
];

function formatSeconds(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function MatchPhaseHud({
  caseInstanceId,
  caseTitle,
  phase,
  phaseEndsAt,
  isHost,
  hasDossier,
  onOpenDossier,
  onReturnToLobby,
  onLeaveRoom,
}: MatchPhaseHudProps) {
  const [secondsLeft, setSecondsLeft] = useState<number>(0);

  useEffect(() => {
    if (!phaseEndsAt || phaseEndsAt <= 0) {
      setSecondsLeft(0);
      return;
    }

    const update = () => {
      setSecondsLeft(Math.max(0, Math.ceil((phaseEndsAt - Date.now()) / 1000)));
    };

    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [phaseEndsAt]);

  const currentIdx = PHASE_STEPS.findIndex((step) => step.id === phase);

  return (
    <div className="mb-6 rounded-2xl border border-white/10 bg-[#0c111b]/95 p-4 shadow-xl backdrop-blur-md">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Case ID + Title */}
        <div className="flex items-center gap-3 min-w-0">
          <span className="shrink-0 rounded border border-amber-400/35 bg-amber-500/15 px-2 py-1 font-mono text-[10px] font-semibold tracking-widest text-amber-300">
            {caseInstanceId || "ACTIVE CASE"}
          </span>
          <p className="truncate font-display text-xl font-semibold text-[#f7f2e7]">
            {caseTitle}
          </p>
        </div>

        {/* Action Controls + Synced Countdown */}
        <div className="flex flex-wrap items-center gap-2">
          {phaseEndsAt > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/30 bg-[#070a10] px-3 py-1.5 font-mono text-xs font-semibold text-amber-300">
              <Clock className="h-3.5 w-3.5" />
              {formatSeconds(secondsLeft)}
            </span>
          )}

          {hasDossier && phase !== "character_assignment" && (
            <button
              type="button"
              onClick={onOpenDossier}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25 cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" />
              My Dossier
            </button>
          )}

          {isHost && (
            <button
              type="button"
              onClick={onReturnToLobby}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/[0.1] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Lobby
            </button>
          )}

          <button
            type="button"
            onClick={onLeaveRoom}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-200 transition hover:bg-rose-500/20 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Leave
          </button>
        </div>
      </div>

      {/* Phase Progress Stepper */}
      <div className="mt-3.5 flex items-center gap-1.5 overflow-x-auto border-t border-white/[0.08] pt-3">
        {PHASE_STEPS.map((step, index) => {
          const isCurrent = step.id === phase;
          const isDone = currentIdx > index;

          return (
            <div key={step.id} className="flex items-center gap-1.5 shrink-0">
              <span
                className={`rounded-md px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition ${
                  isCurrent
                    ? "border border-amber-400/60 bg-amber-500/20 font-semibold text-amber-200"
                    : isDone
                      ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                      : "border border-white/[0.07] bg-white/[0.02] text-slate-500"
                }`}
              >
                {index + 1}. {step.label}
              </span>
              {index < PHASE_STEPS.length - 1 && (
                <span className="text-slate-700 font-mono text-[10px]">›</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
