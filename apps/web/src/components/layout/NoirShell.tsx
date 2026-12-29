import { useEffect, useState, type ReactNode } from "react";
import { ArrowLeft, Music, Radio, Settings2, ShieldAlert } from "lucide-react";
import { soundEngine, type AmbienceTheme } from "../../audio/SoundEngine";
import type { ServerHealthStatus } from "../../services/multiplayerClient";
import { HorrorBackdropCanvas } from "./HorrorBackdropCanvas";
import { SettingsModal } from "./SettingsModal";

interface NoirShellProps {
  children: ReactNode;
  accentThemeId?: string;
  serverHealth: ServerHealthStatus;
  onRefreshHealth?: () => void;
  backLabel?: string;
  onBack?: () => void;
  rightSlot?: ReactNode;
}

export function NoirShell({
  children,
  accentThemeId,
  serverHealth,
  onRefreshHealth,
  backLabel,
  onBack,
  rightSlot,
}: NoirShellProps) {
  const initialAudio = soundEngine.getState();
  const [musicEnabled, setMusicEnabled] = useState(initialAudio.musicEnabled);
  const [sfxEnabled, setSfxEnabled] = useState(initialAudio.sfxEnabled);
  const [musicVolume, setMusicVolume] = useState(initialAudio.musicVolume);
  const [sfxVolume, setSfxVolume] = useState(initialAudio.sfxVolume);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const activeAmbienceTheme: AmbienceTheme =
    accentThemeId === "the-last-lockdown" ? "the-last-lockdown" : "the-forgotten-town";

  // Immediately adapt ambient music theme when host/player switches themes
  useEffect(() => {
    soundEngine.setTheme(activeAmbienceTheme);
  }, [activeAmbienceTheme]);

  function handleToggleMusic() {
    const next = !musicEnabled;
    setMusicEnabled(next);
    soundEngine.setMusicEnabled(next, activeAmbienceTheme);
  }

  return (
    <div className="relative min-h-screen bg-[#07090d] text-[#ece6d8] overflow-hidden">
      {/* Live Animated Theme-Reactive Horror Canvas Backdrop */}
      <HorrorBackdropCanvas themeId={accentThemeId} />
      <div className="pointer-events-none fixed inset-0 z-[1] noir-grain opacity-60" />

      {/* Top Navigation Bar */}
      <header className="relative z-10 border-b border-white/10 bg-[#080b12]/78 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            {onBack ? (
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-amber-400/40 hover:bg-white/[0.08] cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {backLabel ?? "Back"}
              </button>
            ) : (
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border font-display text-lg font-bold transition-colors ${
                    accentThemeId === "the-last-lockdown"
                      ? "border-rose-400/45 bg-rose-500/15 text-rose-300"
                      : "border-amber-400/35 bg-amber-500/10 text-amber-300"
                  }`}
                >
                  C
                </div>
                <div>
                  <p className="font-display text-base font-semibold tracking-wide text-[#f3ede0] leading-none">
                    Chronicle of Shadows
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400 mt-0.5">
                    {accentThemeId === "the-last-lockdown"
                      ? "The Last Lockdown · Meridian"
                      : "The Forgotten Town · Kestrel Hollow"}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {rightSlot}

            {/* User-initiated Horror Ambience Toggle (never forced autoplay) */}
            <button
              type="button"
              onClick={handleToggleMusic}
              title="Toggle atmospheric horror music"
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] transition cursor-pointer ${
                musicEnabled
                  ? "border-amber-400/45 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25"
                  : "border-white/15 bg-white/[0.04] text-slate-300 hover:border-white/30"
              }`}
            >
              <Music className="h-3 w-3" />
              <span className="hidden sm:inline">{musicEnabled ? "Music On" : "Music Off"}</span>
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              title="Audio & Controls Settings"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-1 text-slate-300 transition hover:border-amber-400/40 hover:text-amber-200 cursor-pointer"
            >
              <Settings2 className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={onRefreshHealth}
              title="Click to re-check multiplayer backend connection"
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px] transition cursor-pointer ${
                serverHealth.online
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/15"
                  : "border-rose-500/35 bg-rose-500/10 text-rose-300 hover:bg-rose-500/15"
              }`}
            >
              {serverHealth.online ? (
                <>
                  <Radio className="h-3 w-3 animate-pulse" />
                  <span className="hidden sm:inline">Server Online</span>
                  <span className="text-emerald-400/80">· {serverHealth.activeRooms} rooms</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="h-3 w-3" />
                  <span>Server Offline</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 animate-dossier">
        {children}
      </main>

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        musicEnabled={musicEnabled}
        sfxEnabled={sfxEnabled}
        musicVolume={musicVolume}
        sfxVolume={sfxVolume}
        onToggleMusic={handleToggleMusic}
        onToggleSfx={() => {
          const next = !sfxEnabled;
          setSfxEnabled(next);
          soundEngine.setSfxEnabled(next);
        }}
        onMusicVolumeChange={(v) => {
          setMusicVolume(v);
          soundEngine.setMusicVolume(v);
        }}
        onSfxVolumeChange={(v) => {
          setSfxVolume(v);
          soundEngine.setSfxVolume(v);
        }}
      />
    </div>
  );
}
