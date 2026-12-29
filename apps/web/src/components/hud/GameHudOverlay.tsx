import { useState } from "react";
import {
  BookOpen,
  Camera,
  FileSearch,
  FileText,
  KeyRound,
  LogOut,
  MousePointerClick,
  Music,
  RotateCcw,
  SlidersHorizontal,
  Users,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { CameraMode } from "../../engine3d/PlayerController";
import type { ActivePrompt } from "../../engine3d/environments/ForgottenHouseScene";

export interface HudPlayerEntry {
  name: string;
  role: string;
  isBot?: boolean;
  isMe?: boolean;
}

interface GameHudOverlayProps {
  playerName: string;
  roleTitle: string;
  accentColor: string;
  locationTitle: string;
  cameraMode: CameraMode;
  pointerLocked: boolean;
  discoveredCount: number;
  totalClues: number;
  hasCellarKey: boolean;
  keyItemLabel?: string;
  activePrompt: ActivePrompt | null;
  toastMessage: string | null;
  players: HudPlayerEntry[];
  musicEnabled: boolean;
  sfxEnabled: boolean;
  musicVolume: number;
  sfxVolume: number;
  hasDossier?: boolean;
  hasBriefing?: boolean;
  isHost?: boolean;
  onToggleCameraMode: () => void;
  onOpenNotebook: () => void;
  onOpenDossier?: () => void;
  onOpenBriefing?: () => void;
  onReturnToLobby?: () => void;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onMusicVolumeChange: (v: number) => void;
  onSfxVolumeChange: (v: number) => void;
  onTriggerInteract: () => void;
  onExit: () => void;
  exitLabel?: string;
}

/**
 * Clean, modern Roblox-inspired Horror Game HUD layered over the 3D WebGL Canvas.
 */
export function GameHudOverlay({
  playerName,
  roleTitle,
  accentColor,
  locationTitle,
  cameraMode,
  pointerLocked,
  discoveredCount,
  totalClues,
  hasCellarKey,
  keyItemLabel = "Iron Cellar Key",
  activePrompt,
  toastMessage,
  players,
  musicEnabled,
  sfxEnabled,
  musicVolume,
  sfxVolume,
  hasDossier,
  hasBriefing,
  isHost,
  onToggleCameraMode,
  onOpenNotebook,
  onOpenDossier,
  onOpenBriefing,
  onReturnToLobby,
  onToggleMusic,
  onToggleSfx,
  onMusicVolumeChange,
  onSfxVolumeChange,
  onTriggerInteract,
  onExit,
  exitLabel = "Exit 3D",
}: GameHudOverlayProps) {
  const [showAudioPanel, setShowAudioPanel] = useState(false);
  const [showRoster, setShowRoster] = useState(true);

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-5">
      {/* TOP BAR: Roblox-Style Avatar Badge (Left) + Player Roster & Audio Controls (Right) */}
      <div className="flex items-start justify-between gap-3">
        {/* Top-Left Player Avatar & Objective Pill */}
        <div className="pointer-events-auto flex flex-col gap-2">
          <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-[#090d16]/85 px-3.5 py-2.5 backdrop-blur-md shadow-xl">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl border-2 font-mono text-xs font-bold shadow-inner"
              style={{
                borderColor: accentColor,
                backgroundColor: `${accentColor}24`,
                color: accentColor,
              }}
            >
              {playerName.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <p className="text-xs font-semibold text-[#f7f2e7] leading-tight">{playerName}</p>
              <p className="font-mono text-[10px] text-amber-300/90">{roleTitle}</p>
              <p className="font-mono text-[10px] text-slate-400">{locationTitle}</p>
            </div>
          </div>

          {/* Evidence Counter + Inventory Key Badge */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-xl border border-white/12 bg-[#090d16]/85 px-3 py-1.5 font-mono text-[11px] text-slate-200 backdrop-blur-md">
              Clues Found:{" "}
              <strong className="text-amber-300">
                {discoveredCount} / {totalClues}
              </strong>
            </span>

            {hasCellarKey && (
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 font-mono text-[11px] text-emerald-200 backdrop-blur-md">
                <KeyRound className="h-3.5 w-3.5" />
                {keyItemLabel}
              </span>
            )}
          </div>
        </div>

        {/* Top-Right Roblox-Style Player List & Audio Sliders */}
        <div className="pointer-events-auto flex flex-col items-end gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAudioPanel((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium backdrop-blur-md transition cursor-pointer ${
                musicEnabled
                  ? "border-amber-400/45 bg-amber-500/15 text-amber-200"
                  : "border-white/15 bg-[#090d16]/85 text-slate-200 hover:border-white/30"
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Audio
            </button>

            <button
              type="button"
              onClick={() => setShowRoster((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#090d16]/85 px-3 py-2 text-xs font-medium text-slate-200 backdrop-blur-md transition hover:border-white/30 cursor-pointer"
            >
              <Users className="h-3.5 w-3.5 text-amber-300" />
              Players ({players.length})
            </button>

            {isHost && onReturnToLobby && (
              <button
                type="button"
                onClick={onReturnToLobby}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#090d16]/85 px-3 py-2 text-xs font-medium text-slate-200 backdrop-blur-md transition hover:border-amber-400/45 hover:text-amber-200 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Lobby
              </button>
            )}

            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/15 px-3 py-2 text-xs font-medium text-rose-200 backdrop-blur-md transition hover:bg-rose-500/25 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              {exitLabel}
            </button>
          </div>

          {/* Separate Music & SFX Volume Panel */}
          {showAudioPanel && (
            <div className="w-64 rounded-2xl border border-white/15 bg-[#090d16]/95 p-4 shadow-2xl backdrop-blur-md space-y-3.5 text-xs">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={onToggleMusic}
                    className="inline-flex items-center gap-1.5 font-medium text-slate-200 cursor-pointer"
                  >
                    <Music className="h-3.5 w-3.5 text-amber-300" />
                    Horror Ambience
                  </button>
                  <span className="font-mono text-[10px] text-amber-300">
                    {musicEnabled ? `${Math.round(musicVolume * 100)}%` : "OFF"}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={musicVolume}
                  onChange={(e) => onMusicVolumeChange(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>

              <div className="space-y-1.5 border-t border-white/10 pt-3">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={onToggleSfx}
                    className="inline-flex items-center gap-1.5 font-medium text-slate-200 cursor-pointer"
                  >
                    {sfxEnabled ? (
                      <Volume2 className="h-3.5 w-3.5 text-sky-300" />
                    ) : (
                      <VolumeX className="h-3.5 w-3.5 text-slate-500" />
                    )}
                    Footsteps &amp; SFX
                  </button>
                  <span className="font-mono text-[10px] text-sky-300">
                    {sfxEnabled ? `${Math.round(sfxVolume * 100)}%` : "OFF"}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={sfxVolume}
                  onChange={(e) => onSfxVolumeChange(Number(e.target.value))}
                  className="w-full accent-sky-400 cursor-pointer"
                />
              </div>
            </div>
          )}

          {/* Compact Roblox-Style Player List */}
          {showRoster && (
            <div className="hidden w-56 rounded-2xl border border-white/12 bg-[#090d16]/80 p-3 backdrop-blur-md sm:block">
              <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-slate-400">
                Active Characters
              </p>
              <div className="space-y-1.5 max-h-44 overflow-y-auto">
                {players.map((p) => (
                  <div
                    key={`${p.name}-${p.role}`}
                    className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.04] px-2.5 py-1.5 text-[11px]"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-100">
                        {p.name} {p.isMe ? "(You)" : ""}
                      </p>
                      <p className="truncate text-[10px] text-slate-400">{p.role}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[9px] uppercase ${
                        p.isBot
                          ? "bg-sky-500/15 text-sky-300"
                          : "bg-emerald-500/15 text-emerald-300"
                      }`}
                    >
                      {p.isBot ? "AI" : "Live"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* CENTER CROSSHAIR (First-Person) + TOAST */}
      <div className="flex flex-col items-center justify-center gap-3">
        {cameraMode === "first_person" && (
          <div className="h-2 w-2 rounded-full border border-white/80 bg-amber-300/70 shadow" />
        )}

        {toastMessage && (
          <div className="rounded-xl border border-amber-400/45 bg-[#090d16]/90 px-4 py-2 text-xs font-medium text-amber-200 shadow-2xl backdrop-blur-md">
            {toastMessage}
          </div>
        )}
      </div>

      {/* BOTTOM BAR: Interaction Prompt ("Press E to inspect") + Roblox-Style Hotbar */}
      <div className="flex flex-col items-center gap-3">
        {activePrompt && (
          <button
            type="button"
            onClick={onTriggerInteract}
            className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-amber-400/60 bg-[#0a0f18]/92 px-5 py-3 shadow-[0_0_30px_rgba(217,155,67,0.28)] backdrop-blur-md transition hover:scale-[1.02] cursor-pointer"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 font-mono text-sm font-bold text-slate-950">
              E
            </span>
            <div className="text-left">
              <p className="text-xs font-semibold text-[#f7f2e7]">{activePrompt.label}</p>
              <p className="font-mono text-[10px] text-amber-300/85">Press E or Click</p>
            </div>
          </button>
        )}

        {/* Bottom Hotbar */}
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/15 bg-[#090d16]/88 px-3 py-2 backdrop-blur-md shadow-2xl">
          <button
            type="button"
            onClick={onOpenNotebook}
            className="inline-flex items-center gap-2 rounded-xl border border-amber-400/45 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25 cursor-pointer"
          >
            <BookOpen className="h-4 w-4" />
            Notebook
            <kbd className="rounded bg-black/40 px-1.5 py-0.5 font-mono text-[10px]">N</kbd>
          </button>

          {hasDossier && onOpenDossier && (
            <button
              type="button"
              onClick={onOpenDossier}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-semibold text-slate-100 transition hover:bg-white/[0.12] cursor-pointer"
            >
              <FileText className="h-4 w-4 text-rose-300" />
              My Dossier
            </button>
          )}

          {hasBriefing && onOpenBriefing && (
            <button
              type="button"
              onClick={onOpenBriefing}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-semibold text-slate-100 transition hover:bg-white/[0.12] cursor-pointer"
            >
              <FileSearch className="h-4 w-4 text-amber-300" />
              Case File
            </button>
          )}

          <button
            type="button"
            onClick={onToggleCameraMode}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/[0.12] cursor-pointer"
          >
            <Camera className="h-4 w-4 text-sky-300" />
            {cameraMode === "third_person" ? "3rd Person" : "1st Person"}
            <kbd className="rounded bg-black/40 px-1.5 py-0.5 font-mono text-[10px]">V</kbd>
          </button>

          <button
            type="button"
            onClick={onToggleMusic}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition cursor-pointer ${
              musicEnabled
                ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
                : "border-white/15 bg-white/[0.06] text-slate-300 hover:bg-white/[0.12]"
            }`}
          >
            <Music className="h-4 w-4" />
            {musicEnabled ? "Music On" : "Music Off"}
            <kbd className="rounded bg-black/40 px-1.5 py-0.5 font-mono text-[10px]">M</kbd>
          </button>

          <span className="hidden items-center gap-1.5 border-l border-white/10 pl-3 font-mono text-[10px] text-slate-400 lg:inline-flex">
            <MousePointerClick className="h-3.5 w-3.5 text-amber-300" />
            WASD Move · Space Jump ·{" "}
            {pointerLocked ? "ESC Release Mouse" : "Click/Drag Scene to Look"}
          </span>
        </div>
      </div>
    </div>
  );
}
