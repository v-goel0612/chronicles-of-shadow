import {
  Bot,
  Box,
  Compass,
  Globe,
  KeyRound,
  Lock,
  PlusCircle,
  Settings2,
  Sparkles,
  UserCircle2,
} from "lucide-react";
import type { ServerHealthStatus } from "../services/multiplayerClient";

interface MainMenuScreenProps {
  displayName: string;
  onDisplayNameChange: (name: string) => void;
  serverHealth: ServerHealthStatus;
  busyAction: string | null;
  errorMessage: string | null;
  onLaunch3DPrototype: () => void;
  onStartSolo: () => void;
  onGoCreateRoom: () => void;
  onGoJoinRoom: () => void;
  onGoThemeSelect: () => void;
}

export function MainMenuScreen({
  displayName,
  onDisplayNameChange,
  serverHealth,
  busyAction,
  errorMessage,
  onLaunch3DPrototype,
  onStartSolo,
  onGoCreateRoom,
  onGoJoinRoom,
  onGoThemeSelect,
}: MainMenuScreenProps) {
  return (
    <div className="space-y-10">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#101521]/95 via-[#0b0f17]/95 to-[#090c12]/95 p-7 sm:p-10 shadow-2xl">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-amber-500/10 blur-3xl" />

        <div className="relative max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/25 bg-amber-500/10 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-amber-300">
            <Sparkles className="h-3 w-3" />
            1–8 Players · AI Suspects · Multi-Timeline Deduction
          </div>

          <h1 className="mt-5 font-display text-4xl font-semibold tracking-tight text-[#f7f2e7] sm:text-6xl leading-[1.05]">
            Every Witness Remembers a Different Truth.
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
            Step into interconnected timelines, interrogate intelligent AI characters who guard
            private secrets, and piece together the true chronology with friends—or alone against
            seven unpredictable minds.
          </p>

          {/* Investigator Alias Bar */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1 max-w-sm">
              <label
                htmlFor="investigator-alias"
                className="block font-mono text-[11px] uppercase tracking-widest text-slate-400 mb-1.5"
              >
                Investigator Display Name
              </label>
              <div className="relative">
                <UserCircle2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-400/80" />
                <input
                  id="investigator-alias"
                  type="text"
                  maxLength={24}
                  value={displayName}
                  onChange={(e) => onDisplayNameChange(e.target.value)}
                  placeholder="Enter your name..."
                  className="w-full rounded-xl border border-white/15 bg-[#070a10] py-2.5 pl-10 pr-4 text-sm text-[#f3ede0] placeholder:text-slate-500 focus:border-amber-400/60 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
                />
              </div>
            </div>
            <p className="text-xs text-slate-400 pb-2">
              Saved locally for Milestone 1. Persistent profiles arrive with Supabase in Phase 6.
            </p>
          </div>
        </div>
      </section>

      {/* Offline Warning Banner (Honest status, never silently broken) */}
      {!serverHealth.online && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-5 py-4 text-sm text-rose-200">
          <p className="font-semibold text-rose-100">Multiplayer Server Not Reachable</p>
          <p className="mt-1 text-xs text-rose-200/85">
            Start the Colyseus backend from the project root with{" "}
            <code className="rounded bg-black/40 px-1.5 py-0.5 font-mono text-amber-200">
              npm run dev
            </code>{" "}
            (or{" "}
            <code className="rounded bg-black/40 px-1.5 py-0.5 font-mono text-amber-200">
              npm run dev:server
            </code>
            ), then click the status indicator in the top-right to refresh.
          </p>
        </div>
      )}

      {errorMessage && (
        <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-5 py-3.5 text-sm text-amber-200">
          {errorMessage}
        </div>
      )}

      {/* Featured 3D Horror Prototype Launch Banner (Stage 3A) */}
      <section className="flex flex-col gap-4 rounded-2xl border border-amber-400/45 bg-gradient-to-r from-amber-500/18 via-[#121725] to-rose-500/12 p-6 sm:flex-row sm:items-center sm:justify-between shadow-xl">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-amber-400/50 bg-amber-500/20 text-amber-300">
            <Box className="h-6 w-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-amber-500/25 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-amber-200">
                New · Stage 3A Playable 3D
              </span>
              <span className="font-mono text-[10px] text-slate-400">
                WASD · Mouse · Space · E Interact · N Notebook
              </span>
            </div>
            <h2 className="mt-1.5 font-display text-2xl font-semibold text-[#f7f2e7]">
              Explore 3D Horror Prototype — Kestrel Hollow Archivist House
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              Walk around in 3D with a stylized blocky detective avatar, toggle 1st/3rd-person
              camera, open drawers, unlock the cellar door, inspect rotatable clues, and record
              private notes in your 5-tab Detective Notebook.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onLaunch3DPrototype}
          className="shrink-0 rounded-xl bg-amber-500 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-950 transition hover:bg-amber-400 cursor-pointer"
        >
          Enter 3D Prototype →
        </button>
      </section>

      {/* Primary Action Cards */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={onStartSolo}
          disabled={Boolean(busyAction) || !serverHealth.online}
          className="group flex flex-col justify-between rounded-2xl border border-amber-400/30 bg-gradient-to-b from-amber-500/15 to-[#0e131d]/90 p-6 text-left transition hover:-translate-y-0.5 hover:border-amber-400/60 disabled:opacity-50 disabled:hover:translate-y-0 cursor-pointer"
        >
          <div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-500/15 text-amber-300">
              <Bot className="h-5 w-5" />
            </div>
            <h2 className="mt-4 font-display text-2xl font-semibold text-[#f7f2e7]">
              Solo Investigation
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Launch immediately with 1 human investigator and 7 thematic AI characters filled into
              the roster.
            </p>
          </div>
          <span className="mt-5 font-mono text-[11px] uppercase tracking-widest text-amber-300 group-hover:translate-x-1 transition-transform">
            {busyAction === "solo" ? "Opening Solo Room..." : "Start 1 + 7 AI Match →"}
          </span>
        </button>

        <button
          type="button"
          onClick={onGoCreateRoom}
          className="group flex flex-col justify-between rounded-2xl border border-white/12 bg-[#0e131d]/90 p-6 text-left transition hover:-translate-y-0.5 hover:border-amber-400/45 hover:bg-[#121826] cursor-pointer"
        >
          <div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/[0.05] text-amber-200">
              <PlusCircle className="h-5 w-5" />
            </div>
            <h2 className="mt-4 font-display text-2xl font-semibold text-[#f7f2e7]">
              Create Private Room
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Choose a mystery universe, configure slots and AI bot filling, and invite friends with
              a unique 6-character code.
            </p>
          </div>
          <span className="mt-5 font-mono text-[11px] uppercase tracking-widest text-slate-300 group-hover:text-amber-300 transition-colors">
            Configure Room →
          </span>
        </button>

        <button
          type="button"
          onClick={onGoJoinRoom}
          className="group flex flex-col justify-between rounded-2xl border border-white/12 bg-[#0e131d]/90 p-6 text-left transition hover:-translate-y-0.5 hover:border-sky-400/45 hover:bg-[#121826] cursor-pointer"
        >
          <div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-500/10 text-sky-300">
              <KeyRound className="h-5 w-5" />
            </div>
            <h2 className="mt-4 font-display text-2xl font-semibold text-[#f7f2e7]">
              Join Room
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Enter a host&apos;s unique room code to connect live into their 8-slot briefing lobby.
            </p>
          </div>
          <span className="mt-5 font-mono text-[11px] uppercase tracking-widest text-sky-300 transition-colors">
            Enter Room Code →
          </span>
        </button>

        <button
          type="button"
          onClick={onGoThemeSelect}
          className="group flex flex-col justify-between rounded-2xl border border-white/12 bg-[#0e131d]/90 p-6 text-left transition hover:-translate-y-0.5 hover:border-emerald-400/40 hover:bg-[#121826] cursor-pointer"
        >
          <div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-400/25 bg-emerald-500/10 text-emerald-300">
              <Compass className="h-5 w-5" />
            </div>
            <h2 className="mt-4 font-display text-2xl font-semibold text-[#f7f2e7]">
              Mystery Universes
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Explore <span className="text-amber-200">The Forgotten Town</span> and{" "}
              <span className="text-rose-300">The Last Lockdown</span> timelines, roles, and cases.
            </p>
          </div>
          <span className="mt-5 font-mono text-[11px] uppercase tracking-widest text-emerald-300 transition-colors">
            Browse Themes →
          </span>
        </button>
      </section>

      {/* Clearly Labeled Upcoming Phase Placeholders */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex items-start justify-between gap-4 rounded-xl border border-dashed border-white/10 bg-[#0a0e15]/70 p-5">
          <div className="flex items-start gap-3.5">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-slate-500">
              <Globe className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display text-lg font-semibold text-slate-300">
                  Public Worldwide Matchmaking
                </h3>
                <span className="inline-flex items-center gap-1 rounded bg-white/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  <Lock className="h-2.5 w-2.5" />
                  Phase 6 Placeholder
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Region &amp; language queue filters with configurable bot-fill countdown timers will
                unlock in Phase 6.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-start justify-between gap-4 rounded-xl border border-dashed border-white/10 bg-[#0a0e15]/70 p-5">
          <div className="flex items-start gap-3.5">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-slate-500">
              <Settings2 className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display text-lg font-semibold text-slate-300">
                  Player Profile &amp; Audio Settings
                </h3>
                <span className="inline-flex items-center gap-1 rounded bg-white/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  <Lock className="h-2.5 w-2.5" />
                  Phase 6 Placeholder
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Supabase authentication, case history stats, and ambient sound controls will plug
                into this module in Phase 6.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
