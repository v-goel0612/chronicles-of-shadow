import { Bot, CheckCircle2, Crown, Plus, Shuffle, User, UserMinus, WifiOff } from "lucide-react";
import type { LobbySlotView } from "@mystery/shared";

interface CharacterSlotGridProps {
  slots: LobbySlotView[];
  currentSessionId: string;
  isHost: boolean;
  isSoloMode: boolean;
  onToggleBotSlot: (slotIndex: number) => void;
}

/**
 * 8-seat lobby roster.
 * Roles are kept classified and allotted randomly by the server when the match starts.
 */
export function CharacterSlotGrid({
  slots,
  currentSessionId,
  isHost,
  isSoloMode,
  onToggleBotSlot,
}: CharacterSlotGridProps) {
  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
      {slots.map((slot) => {
        const isMe = slot.controlType === "human" && slot.playerId === currentSessionId;
        const isBot = slot.controlType === "bot";
        const isEmpty = slot.controlType === "empty";
        const isHuman = slot.controlType === "human";

        return (
          <div
            key={slot.slotIndex}
            className={`group relative rounded-xl border p-4 transition-all ${
              isMe
                ? "border-amber-400/50 bg-amber-500/[0.08] shadow-[0_0_24px_rgba(217,155,67,0.12)]"
                : isHuman
                  ? "border-white/15 bg-[#101520]/90"
                  : isBot
                    ? "border-sky-400/20 bg-[#0d131d]/85"
                    : "border-dashed border-white/10 bg-[#0a0e16]/60"
            }`}
          >
            {/* Header Row */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] font-mono text-xs font-semibold text-amber-300/90">
                  {isEmpty ? `0${slot.slotIndex + 1}` : <Shuffle className="h-4 w-4" />}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                      Seat 0{slot.slotIndex + 1}
                    </span>
                    {slot.isHost && (
                      <span className="inline-flex items-center gap-1 rounded bg-amber-500/20 px-1.5 py-0.5 font-mono text-[10px] text-amber-300">
                        <Crown className="h-2.5 w-2.5" />
                        Host
                      </span>
                    )}
                    {isMe && (
                      <span className="rounded bg-white/15 px-1.5 py-0.5 font-mono text-[10px] text-white">
                        You
                      </span>
                    )}
                  </div>
                  <h4 className="truncate font-display text-lg font-semibold text-[#f3ede0] leading-tight mt-0.5">
                    {isEmpty
                      ? "Open Investigator Seat"
                      : isBot
                        ? `AI Bot #${slot.slotIndex + 1}`
                        : slot.displayName}
                  </h4>
                </div>
              </div>

              {/* Control Type Badge */}
              {isHuman && (
                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider ${
                    slot.connectionStatus === "disconnected"
                      ? "bg-rose-500/15 text-rose-300 border border-rose-500/30"
                      : slot.isReady
                        ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                        : "bg-white/10 text-slate-300 border border-white/10"
                  }`}
                >
                  {slot.connectionStatus === "disconnected" ? (
                    <>
                      <WifiOff className="h-3 w-3" />
                      Reconnecting
                    </>
                  ) : slot.isReady ? (
                    <>
                      <CheckCircle2 className="h-3 w-3" />
                      Ready
                    </>
                  ) : (
                    <>
                      <User className="h-3 w-3" />
                      Waiting
                    </>
                  )}
                </span>
              )}

              {isBot && (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-sky-400/30 bg-sky-500/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-sky-300">
                  <Bot className="h-3 w-3" />
                  AI Filler
                </span>
              )}

              {isEmpty && (
                <span className="inline-flex shrink-0 items-center rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  Open Seat
                </span>
              )}
            </div>

            {/* Footer: Random Role Notice + Host Bot Controls */}
            <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-white/[0.07] pt-3">
              <p className="truncate font-mono text-[10px] text-slate-400">
                {isEmpty
                  ? "Invite a friend or fill with AI"
                  : "Role classified · Assigned randomly at start"}
              </p>

              {isHost && !isHuman && !isSoloMode && (
                <button
                  type="button"
                  onClick={() => onToggleBotSlot(slot.slotIndex)}
                  title={isBot ? "Remove AI Bot" : "Assign AI Bot"}
                  className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition cursor-pointer ${
                    isBot
                      ? "border-rose-400/25 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
                      : "border-sky-400/25 bg-sky-500/10 text-sky-300 hover:bg-sky-500/20"
                  }`}
                >
                  {isBot ? (
                    <>
                      <UserMinus className="h-3 w-3" />
                      Clear
                    </>
                  ) : (
                    <>
                      <Plus className="h-3 w-3" />
                      Bot
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
