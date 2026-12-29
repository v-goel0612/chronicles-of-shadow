import { Keyboard, Lock, Music, Settings2, Volume2, VolumeX, X } from "lucide-react";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  musicVolume: number;
  sfxVolume: number;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onMusicVolumeChange: (v: number) => void;
  onSfxVolumeChange: (v: number) => void;
}

export function SettingsModal({
  isOpen,
  onClose,
  musicEnabled,
  sfxEnabled,
  musicVolume,
  sfxVolume,
  onToggleMusic,
  onToggleSfx,
  onMusicVolumeChange,
  onSfxVolumeChange,
}: SettingsModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#0a0e16] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Settings2 className="h-5 w-5 text-amber-300" />
            <h2 className="font-display text-2xl font-semibold text-[#f7f2e7]">
              Audio &amp; Controls Settings
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/10 bg-white/[0.06] p-1.5 text-slate-300 hover:bg-white/[0.12] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-6 text-xs">
          {/* Separate Music & SFX Controls */}
          <div className="space-y-4">
            <p className="font-mono text-[10px] uppercase tracking-widest text-amber-300">
              Immersive Audio (Original Synthesized Soundscapes)
            </p>

            <div className="rounded-xl border border-white/10 bg-[#0d121d] p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={onToggleMusic}
                  className="inline-flex items-center gap-2 font-semibold text-slate-100 cursor-pointer"
                >
                  <Music className="h-4 w-4 text-amber-300" />
                  Background Horror Music
                </button>
                <button
                  type="button"
                  onClick={onToggleMusic}
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase cursor-pointer ${
                    musicEnabled
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "bg-white/10 text-slate-400"
                  }`}
                >
                  {musicEnabled ? `${Math.round(musicVolume * 100)}% ON` : "OFF"}
                </button>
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
              <p className="text-[11px] text-slate-400">
                Automatically adapts between The Forgotten Town (storm mist) and The Last Lockdown
                (facility hum).
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0d121d] p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={onToggleSfx}
                  className="inline-flex items-center gap-2 font-semibold text-slate-100 cursor-pointer"
                >
                  {sfxEnabled ? (
                    <Volume2 className="h-4 w-4 text-sky-300" />
                  ) : (
                    <VolumeX className="h-4 w-4 text-slate-500" />
                  )}
                  Footsteps, Doors &amp; Clue Stingers
                </button>
                <button
                  type="button"
                  onClick={onToggleSfx}
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase cursor-pointer ${
                    sfxEnabled ? "bg-sky-500/20 text-sky-300" : "bg-white/10 text-slate-400"
                  }`}
                >
                  {sfxEnabled ? `${Math.round(sfxVolume * 100)}% ON` : "OFF"}
                </button>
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

          {/* 3D Controls Quick Reference */}
          <div className="rounded-xl border border-white/10 bg-[#0d121d] p-4 space-y-2.5">
            <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-slate-400">
              <Keyboard className="h-3.5 w-3.5 text-amber-300" />
              3D Investigation Controls
            </p>
            <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300">
              <div><kbd className="rounded bg-black/50 px-1.5 py-0.5 font-mono text-amber-200">W A S D</kbd> Walk</div>
              <div><kbd className="rounded bg-black/50 px-1.5 py-0.5 font-mono text-amber-200">Shift</kbd> Sprint</div>
              <div><kbd className="rounded bg-black/50 px-1.5 py-0.5 font-mono text-amber-200">Space</kbd> Jump</div>
              <div><kbd className="rounded bg-black/50 px-1.5 py-0.5 font-mono text-amber-200">Mouse</kbd> Rotate Camera</div>
              <div><kbd className="rounded bg-black/50 px-1.5 py-0.5 font-mono text-amber-200">V</kbd> 1st / 3rd Person</div>
              <div><kbd className="rounded bg-black/50 px-1.5 py-0.5 font-mono text-amber-200">E</kbd> Inspect / Unlock</div>
              <div><kbd className="rounded bg-black/50 px-1.5 py-0.5 font-mono text-amber-200">N</kbd> Private Notebook</div>
              <div><kbd className="rounded bg-black/50 px-1.5 py-0.5 font-mono text-amber-200">M</kbd> Toggle Ambience</div>
            </div>
          </div>

          {/* Honest Account Placeholder */}
          <div className="flex items-center gap-2 rounded-xl border border-dashed border-white/10 bg-black/30 px-3.5 py-2.5 text-[11px] text-slate-400">
            <Lock className="h-3.5 w-3.5 shrink-0" />
            Persistent account profile &amp; cloud settings sync arrive with Supabase in Phase 6.
          </div>
        </div>
      </div>
    </div>
  );
}
