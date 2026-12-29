import { useState } from "react";
import { Bot, Clock, EyeOff, Globe, Loader2, ShieldCheck, Users } from "lucide-react";
import {
  MAX_CHARACTER_SLOTS,
  THEME_CATALOG,
  type GameMode,
  type MatchRegion,
  type RoomSettings,
} from "@mystery/shared";
import type { ServerHealthStatus } from "../services/multiplayerClient";

interface CreateRoomScreenProps {
  displayName: string;
  onDisplayNameChange: (name: string) => void;
  initialThemeId: string;
  initialMysteryId: string;
  onPreviewThemeChange?: (themeId: string) => void;
  serverHealth: ServerHealthStatus;
  isSubmitting: boolean;
  errorMessage: string | null;
  onCreateRoom: (settings: Partial<RoomSettings>) => void;
}

export function CreateRoomScreen({
  displayName,
  onDisplayNameChange,
  initialThemeId,
  initialMysteryId,
  onPreviewThemeChange,
  serverHealth,
  isSubmitting,
  errorMessage,
  onCreateRoom,
}: CreateRoomScreenProps) {
  const [gameMode, setGameMode] = useState<GameMode>("private");
  const [themeId, setThemeId] = useState<string>(initialThemeId);
  const [mysteryId, setMysteryId] = useState<string>(initialMysteryId);
  const [maxPlayers, setMaxPlayers] = useState<number>(MAX_CHARACTER_SLOTS);
  const [autoFillBots, setAutoFillBots] = useState<boolean>(true);
  const [allowHiddenAgendas, setAllowHiddenAgendas] = useState<boolean>(true);
  const [region, setRegion] = useState<MatchRegion>("global");
  const [language, setLanguage] = useState<string>("en");

  const activeTheme = THEME_CATALOG.find((t) => t.id === themeId) ?? THEME_CATALOG[0];
  const activeMystery =
    activeTheme.mysteries.find((m) => m.id === mysteryId) ?? activeTheme.mysteries[0];

  function handleThemeSwitch(nextThemeId: string) {
    setThemeId(nextThemeId);
    onPreviewThemeChange?.(nextThemeId);
    const nextTheme = THEME_CATALOG.find((t) => t.id === nextThemeId) ?? THEME_CATALOG[0];
    setMysteryId(nextTheme.mysteries[0].id);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onCreateRoom({
      gameMode,
      themeId: activeTheme.id,
      mysteryId: activeMystery.id,
      maxPlayers: gameMode === "solo" ? 1 : maxPlayers,
      autoFillBots: gameMode === "solo" ? true : autoFillBots,
      allowHiddenAgendas,
      region,
      language,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-7">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-amber-300/90">
          Host Configuration
        </p>
        <h1 className="mt-1 font-display text-4xl font-semibold text-[#f7f2e7]">
          Create Investigation Room
        </h1>
        <p className="mt-2 text-sm text-slate-300">
          Configure your match rules, select a mystery universe, and generate a unique room code.
          Unoccupied slots out of 8 can be filled automatically with AI characters.
        </p>
      </div>

      {errorMessage && (
        <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {errorMessage}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Core Settings */}
        <div className="space-y-6 lg:col-span-7">
          {/* Identity & Mode */}
          <div className="rounded-2xl border border-white/10 bg-[#0d121c]/90 p-6 space-y-5">
            <div>
              <label
                htmlFor="host-name"
                className="block font-mono text-[11px] uppercase tracking-widest text-slate-400 mb-2"
              >
                Host Display Name
              </label>
              <input
                id="host-name"
                type="text"
                required
                maxLength={24}
                value={displayName}
                onChange={(e) => onDisplayNameChange(e.target.value)}
                placeholder="Detective Vance"
                className="w-full rounded-xl border border-white/15 bg-[#070a10] px-4 py-2.5 text-sm text-[#f3ede0] focus:border-amber-400/60 focus:outline-none"
              />
            </div>

            <div>
              <span className="block font-mono text-[11px] uppercase tracking-widest text-slate-400 mb-2">
                Room Mode
              </span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setGameMode("private")}
                  className={`rounded-xl border p-3.5 text-left transition cursor-pointer ${
                    gameMode === "private"
                      ? "border-amber-400/60 bg-amber-500/15"
                      : "border-white/10 bg-[#080b12] hover:border-white/25"
                  }`}
                >
                  <p className="text-sm font-semibold text-[#f3ede0]">Private Room</p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    1–8 friends via unique code + optional bots
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setGameMode("solo")}
                  className={`rounded-xl border p-3.5 text-left transition cursor-pointer ${
                    gameMode === "solo"
                      ? "border-amber-400/60 bg-amber-500/15"
                      : "border-white/10 bg-[#080b12] hover:border-white/25"
                  }`}
                >
                  <p className="text-sm font-semibold text-[#f3ede0]">Solo Mode</p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    1 human investigator + 7 AI characters
                  </p>
                </button>
              </div>
            </div>

            {/* Theme Selection */}
            <div>
              <span className="block font-mono text-[11px] uppercase tracking-widest text-slate-400 mb-2">
                Mystery Universe
              </span>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {THEME_CATALOG.map((theme) => {
                  const selected = theme.id === activeTheme.id;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => handleThemeSwitch(theme.id)}
                      className={`rounded-xl border p-3.5 text-left transition cursor-pointer ${
                        selected
                          ? "border-amber-400/60 bg-amber-500/12"
                          : "border-white/10 bg-[#080b12] hover:border-white/25"
                      }`}
                    >
                      <p className="font-display text-xl font-semibold text-[#f7f2e7]">
                        {theme.title}
                      </p>
                      <p className="mt-1 font-mono text-[10px] text-slate-400">
                        {theme.timelineEras.join(" · ")}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mystery Selection */}
            <div>
              <span className="block font-mono text-[11px] uppercase tracking-widest text-slate-400 mb-2">
                Case File
              </span>
              <div className="space-y-2.5">
                {activeTheme.mysteries.map((mystery) => {
                  const selected = mystery.id === activeMystery.id;
                  return (
                    <button
                      key={mystery.id}
                      type="button"
                      onClick={() => setMysteryId(mystery.id)}
                      className={`w-full rounded-xl border p-4 text-left transition cursor-pointer ${
                        selected
                          ? "border-amber-400/55 bg-amber-500/10"
                          : "border-white/10 bg-[#080b12] hover:border-white/25"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-display text-xl font-semibold text-[#f7f2e7]">
                          {mystery.title}
                        </p>
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400">
                          <Clock className="h-3 w-3" />~{mystery.estimatedMinutes}m
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-300">{mystery.tagline}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Match Rules & Region */}
          <div className="rounded-2xl border border-white/10 bg-[#0d121c]/90 p-6 space-y-5">
            {gameMode !== "solo" && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label
                    htmlFor="max-humans"
                    className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-slate-400"
                  >
                    <Users className="h-3.5 w-3.5 text-amber-300" />
                    Max Human Slots
                  </label>
                  <span className="font-mono text-xs text-amber-300">
                    {maxPlayers} Humans + up to {MAX_CHARACTER_SLOTS - maxPlayers} AI Bots (Total 8)
                  </span>
                </div>
                <input
                  id="max-humans"
                  type="range"
                  min={1}
                  max={MAX_CHARACTER_SLOTS}
                  value={maxPlayers}
                  onChange={(e) => setMaxPlayers(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#080b12] p-3.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={gameMode === "solo" ? true : autoFillBots}
                  disabled={gameMode === "solo"}
                  onChange={(e) => setAutoFillBots(e.target.checked)}
                  className="mt-1 accent-amber-400"
                />
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-100">
                    <Bot className="h-3.5 w-3.5 text-sky-300" />
                    Auto-Fill Empty Slots with AI
                  </span>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Guarantees a full 8-character cast when the match starts.
                  </p>
                </div>
              </label>

              <label className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#080b12] p-3.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowHiddenAgendas}
                  onChange={(e) => setAllowHiddenAgendas(e.target.checked)}
                  className="mt-1 accent-amber-400"
                />
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-100">
                    <EyeOff className="h-3.5 w-3.5 text-amber-300" />
                    Hidden Personal Agendas
                  </span>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Each investigator receives a secret personal objective alongside the case.
                  </p>
                </div>
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="room-region"
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-slate-400 mb-1.5"
                >
                  <Globe className="h-3.5 w-3.5" />
                  Region Preference
                </label>
                <select
                  id="room-region"
                  value={region}
                  onChange={(e) => setRegion(e.target.value as MatchRegion)}
                  className="w-full rounded-xl border border-white/15 bg-[#070a10] px-3 py-2 text-xs text-slate-200 focus:border-amber-400/60 focus:outline-none"
                >
                  <option value="global">Global (Worldwide)</option>
                  <option value="na">North America</option>
                  <option value="eu">Europe</option>
                  <option value="asia">Asia</option>
                  <option value="sa">South America</option>
                  <option value="oce">Oceania</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="room-lang"
                  className="block font-mono text-[11px] uppercase tracking-widest text-slate-400 mb-1.5"
                >
                  Match Language
                </label>
                <select
                  id="room-lang"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#070a10] px-3 py-2 text-xs text-slate-200 focus:border-amber-400/60 focus:outline-none"
                >
                  <option value="en">English</option>
                  <option value="es">Español</option>
                  <option value="de">Deutsch</option>
                  <option value="ko">한국어</option>
                  <option value="ja">日本語</option>
                  <option value="hi">हिन्दी</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live Case Summary & Launch Button */}
        <aside className="lg:col-span-5">
          <div className="sticky top-6 rounded-2xl border border-amber-400/25 bg-[#0d121c]/95 p-6 space-y-5 shadow-xl">
            <div className="border-b border-white/10 pb-4">
              <p className="font-mono text-[10px] uppercase tracking-widest text-amber-300">
                Briefing Summary
              </p>
              <h2 className="mt-1 font-display text-3xl font-semibold text-[#f7f2e7]">
                {activeMystery.title}
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                {activeTheme.title} · {activeTheme.settingName}
              </p>
            </div>

            <p className="text-xs leading-relaxed text-slate-300">{activeMystery.synopsis}</p>

            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400 mb-2">
                Timeline Scope
              </p>
              <div className="flex flex-wrap gap-1.5">
                {activeMystery.timelineEras.map((era) => (
                  <span
                    key={era}
                    className="rounded border border-white/10 bg-black/40 px-2.5 py-1 font-mono text-[11px] text-amber-200"
                  >
                    {era}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#080b12] p-4 space-y-2 text-xs text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-400">Cast Size</span>
                <span className="font-mono text-slate-100">8 Characters</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Mode</span>
                <span className="font-mono uppercase text-amber-300">{gameMode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Auto-Fill AI Bots</span>
                <span className="font-mono text-slate-100">
                  {gameMode === "solo" || autoFillBots ? "Enabled" : "Manual"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Hidden Agendas</span>
                <span className="font-mono text-slate-100">
                  {allowHiddenAgendas ? "Active" : "Off"}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !serverHealth.online}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating Colyseus Room...
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  Open Briefing Room
                </>
              )}
            </button>

            {!serverHealth.online && (
              <p className="text-center text-[11px] text-rose-300">
                Start the backend server with <code className="font-mono">npm run dev</code> to
                create a live room.
              </p>
            )}
          </div>
        </aside>
      </div>
    </form>
  );
}
