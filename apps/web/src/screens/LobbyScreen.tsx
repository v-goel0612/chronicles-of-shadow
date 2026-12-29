import { useState } from "react";
import {
  Bot,
  Check,
  CheckCircle2,
  Copy,
  LogOut,
  Play,
  RotateCcw,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import { getDefaultTheme, getMysteryById, getThemeById, THEME_CATALOG } from "@mystery/shared";
import { CharacterSlotGrid } from "../components/lobby/CharacterSlotGrid";
import type { RoomSnapshot } from "../services/multiplayerClient";

interface LobbyScreenProps {
  snapshot: RoomSnapshot;
  notices: string[];
  onLeaveRoom: () => void;
  onToggleReady: () => void;
  onClaimSlot: (slotIndex: number) => void;
  onToggleBotSlot: (slotIndex: number) => void;
  onFillAllBots: () => void;
  onClearAllBots: () => void;
  onUpdateTheme: (themeId: string) => void;
  onUpdateMystery: (mysteryId: string) => void;
  onToggleAutoFill: (enabled: boolean) => void;
  onToggleHiddenAgendas: (enabled: boolean) => void;
  onStartMatch: () => void;
}

export function LobbyScreen({
  snapshot,
  notices,
  onLeaveRoom,
  onToggleReady,
  onClaimSlot,
  onToggleBotSlot,
  onFillAllBots,
  onClearAllBots,
  onUpdateTheme,
  onUpdateMystery,
  onToggleAutoFill,
  onToggleHiddenAgendas,
  onStartMatch,
}: LobbyScreenProps) {
  const [copied, setCopied] = useState(false);

  const isHost = snapshot.hostSessionId === snapshot.sessionId;
  const isSolo = snapshot.gameMode === "solo";
  const mySlot = snapshot.slots.find(
    (slot) => slot.controlType === "human" && slot.playerId === snapshot.sessionId,
  );

  const activeTheme = getThemeById(snapshot.themeId) ?? getDefaultTheme();
  const activeMystery =
    getMysteryById(activeTheme.id, snapshot.mysteryId) ?? activeTheme.mysteries[0];

  const humanCount = snapshot.slots.filter((s) => s.controlType === "human").length;
  const botCount = snapshot.slots.filter((s) => s.controlType === "bot").length;
  const openCount = snapshot.slots.filter((s) => s.controlType === "empty").length;

  async function handleCopyCode() {
    try {
      await navigator.clipboard.writeText(snapshot.roomCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in restricted contexts
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Room Banner */}
      <section className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#0d121c]/95 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-amber-500/20 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-amber-300">
              {snapshot.gameMode} match
            </span>
            <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-slate-300">
              Phase: {snapshot.phase.replace("_", " ")}
            </span>
          </div>
          <h1 className="mt-2 font-display text-3xl font-semibold text-[#f7f2e7]">
            {activeMystery.title}
          </h1>
          <p className="text-xs text-slate-400">
            {activeTheme.title} · {activeTheme.settingName}
          </p>
        </div>

        {/* Invite Room Code + Leave */}
        <div className="flex flex-wrap items-center gap-3">
          {!isSolo && (
            <button
              type="button"
              onClick={handleCopyCode}
              title="Click to copy invite code"
              className="flex items-center gap-3 rounded-xl border border-amber-400/35 bg-[#070a10] px-4 py-2.5 transition hover:border-amber-400/70 cursor-pointer"
            >
              <div className="text-left">
                <p className="font-mono text-[9px] uppercase tracking-widest text-slate-400">
                  Invite Code
                </p>
                <p className="font-mono text-lg font-bold tracking-[0.25em] text-amber-300 leading-tight">
                  {snapshot.roomCode}
                </p>
              </div>
              {copied ? (
                <Check className="h-4 w-4 text-emerald-400" />
              ) : (
                <Copy className="h-4 w-4 text-slate-400" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onLeaveRoom}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-200 transition hover:bg-rose-500/20 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Leave
          </button>
        </div>
      </section>

      {/* Milestone 1 Phase Transition Preview Banner */}
      {snapshot.phase !== "lobby" && (
        <section className="rounded-2xl border border-emerald-400/40 bg-emerald-500/10 p-6 space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" />
                Server MysteryEngine Initialized (Milestone 1 Boundary)
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-[#f7f2e7]">
                Character Assignment Ready — Phase 2 Starts Here
              </h2>
              <p className="mt-1 text-xs text-emerald-100/85">{snapshot.statusMessage}</p>
            </div>

            {isHost && (
              <button
                type="button"
                onClick={onStartMatch}
                className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-emerald-300/40 bg-emerald-500/20 px-4 py-2.5 text-xs font-semibold text-emerald-100 transition hover:bg-emerald-500/30 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Return to Lobby
              </button>
            )}
          </div>
        </section>
      )}

      {/* Main Split: 8 Character Slots (Left) + Host Controls & Briefing (Right) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {/* Roster Summary Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0c111a]/85 px-4 py-3">
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-200">
                <Users className="h-4 w-4 text-amber-300" />
                <strong>{humanCount}</strong> Humans
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-sky-300">
                <Bot className="h-4 w-4" />
                <strong>{botCount}</strong> AI Bots
              </span>
              <span className="font-mono text-[11px] text-slate-400">
                {openCount} Open · 8 Max
              </span>
            </div>

            {isHost && !isSolo && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onFillAllBots}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/30 bg-sky-500/15 px-3 py-1.5 text-[11px] font-medium text-sky-200 transition hover:bg-sky-500/25 cursor-pointer"
                >
                  <Bot className="h-3.5 w-3.5" />
                  Fill Empty with AI
                </button>
                <button
                  type="button"
                  onClick={onClearAllBots}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-medium text-slate-300 transition hover:bg-white/[0.09] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear Bots
                </button>
              </div>
            )}
          </div>

          <CharacterSlotGrid
            slots={snapshot.slots}
            currentSessionId={snapshot.sessionId}
            isHost={isHost}
            isSoloMode={isSolo}
            onClaimSlot={onClaimSlot}
            onToggleBotSlot={onToggleBotSlot}
          />
        </div>

        {/* Right Sidebar: Controls & Live Feed */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-white/10 bg-[#0d121c]/95 p-5 space-y-5">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-amber-300">
                {isHost ? "Host Controls (Live Synced)" : "Match Settings (Host Controlled)"}
              </p>

              {/* Theme Selector */}
              <div className="mt-3">
                <label
                  htmlFor="lobby-theme"
                  className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1"
                >
                  Mystery Universe
                </label>
                <select
                  id="lobby-theme"
                  disabled={!isHost || snapshot.phase !== "lobby"}
                  value={activeTheme.id}
                  onChange={(e) => onUpdateTheme(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-[#070a10] px-3 py-2 text-xs text-slate-100 disabled:opacity-65 focus:border-amber-400/60 focus:outline-none"
                >
                  {THEME_CATALOG.map((theme) => (
                    <option key={theme.id} value={theme.id}>
                      {theme.title} ({theme.settingName})
                    </option>
                  ))}
                </select>
              </div>

              {/* Mystery Selector */}
              <div className="mt-3">
                <label
                  htmlFor="lobby-mystery"
                  className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1"
                >
                  Selected Case
                </label>
                <select
                  id="lobby-mystery"
                  disabled={!isHost || snapshot.phase !== "lobby"}
                  value={activeMystery.id}
                  onChange={(e) => onUpdateMystery(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-[#070a10] px-3 py-2 text-xs text-slate-100 disabled:opacity-65 focus:border-amber-400/60 focus:outline-none"
                >
                  {activeTheme.mysteries.map((mystery) => (
                    <option key={mystery.id} value={mystery.id}>
                      {mystery.title} (~{mystery.estimatedMinutes}m)
                    </option>
                  ))}
                </select>
              </div>

              {/* Timeline Eras */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {activeMystery.timelineEras.map((era) => (
                  <span
                    key={era}
                    className="rounded border border-white/10 bg-black/35 px-2 py-0.5 font-mono text-[10px] text-amber-200"
                  >
                    {era}
                  </span>
                ))}
              </div>
            </div>

            {/* Toggles */}
            <div className="space-y-2.5 border-t border-white/10 pt-4 text-xs">
              <label className="flex items-center justify-between gap-2 text-slate-300">
                <span>Auto-fill empty slots with AI</span>
                <input
                  type="checkbox"
                  checked={snapshot.autoFillBots}
                  disabled={!isHost || isSolo || snapshot.phase !== "lobby"}
                  onChange={(e) => onToggleAutoFill(e.target.checked)}
                  className="accent-amber-400"
                />
              </label>

              <label className="flex items-center justify-between gap-2 text-slate-300">
                <span>Hidden personal agendas</span>
                <input
                  type="checkbox"
                  checked={snapshot.allowHiddenAgendas}
                  disabled={!isHost || snapshot.phase !== "lobby"}
                  onChange={(e) => onToggleHiddenAgendas(e.target.checked)}
                  className="accent-amber-400"
                />
              </label>
            </div>

            {/* Ready + Start Actions */}
            <div className="space-y-2.5 border-t border-white/10 pt-4">
              {mySlot && (
                <button
                  type="button"
                  onClick={onToggleReady}
                  className={`flex w-full items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-semibold transition cursor-pointer ${
                    mySlot.isReady
                      ? "border-emerald-400/45 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25"
                      : "border-white/15 bg-white/[0.06] text-slate-200 hover:bg-white/[0.12]"
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {mySlot.isReady ? "Ready — Click to Unready" : "Mark Ready"}
                </button>
              )}

              {isHost && snapshot.phase === "lobby" && (
                <button
                  type="button"
                  onClick={onStartMatch}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 py-3 text-xs font-semibold uppercase tracking-wider text-slate-950 transition hover:bg-amber-400 cursor-pointer"
                >
                  <Play className="h-4 w-4" />
                  Initialize Case Session
                </button>
              )}
            </div>
          </div>

          {/* Live Room Status & Activity Log */}
          <div className="rounded-2xl border border-white/10 bg-[#0a0e16]/90 p-4 space-y-2">
            <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
              Briefing Room Status
            </p>
            <p className="text-xs text-amber-200/90 leading-relaxed">{snapshot.statusMessage}</p>
            {notices.length > 0 && (
              <ul className="mt-2 space-y-1 border-t border-white/10 pt-2">
                {notices.slice(-4).map((note, idx) => (
                  <li key={`${idx}-${note}`} className="font-mono text-[11px] text-slate-400">
                    › {note}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
