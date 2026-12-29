import { useState } from "react";
import { KeyRound, Loader2, LogIn } from "lucide-react";
import type { ServerHealthStatus } from "../services/multiplayerClient";

interface JoinRoomScreenProps {
  displayName: string;
  onDisplayNameChange: (name: string) => void;
  serverHealth: ServerHealthStatus;
  isJoining: boolean;
  errorMessage: string | null;
  onJoinRoom: (roomCode: string) => void;
}

export function JoinRoomScreen({
  displayName,
  onDisplayNameChange,
  serverHealth,
  isJoining,
  errorMessage,
  onJoinRoom,
}: JoinRoomScreenProps) {
  const [roomCode, setRoomCode] = useState("");

  function handleCodeChange(value: string) {
    const cleaned = value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
    setRoomCode(cleaned);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (roomCode.length !== 6) return;
    onJoinRoom(roomCode);
  }

  return (
    <div className="mx-auto max-w-lg">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-white/10 bg-[#0d121c]/95 p-7 sm:p-9 space-y-6 shadow-2xl"
      >
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-sky-400/35 bg-sky-500/15 text-sky-300">
            <KeyRound className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-display text-4xl font-semibold text-[#f7f2e7]">
            Join Private Room
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">
            Enter the 6-character invitation code shared by the room host to connect live into their
            8-character briefing lobby.
          </p>
        </div>

        {errorMessage && (
          <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
            {errorMessage}
          </div>
        )}

        <div>
          <label
            htmlFor="join-display-name"
            className="block font-mono text-[11px] uppercase tracking-widest text-slate-400 mb-2"
          >
            Your Investigator Name
          </label>
          <input
            id="join-display-name"
            type="text"
            required
            maxLength={24}
            value={displayName}
            onChange={(e) => onDisplayNameChange(e.target.value)}
            placeholder="Inspector Sato"
            className="w-full rounded-xl border border-white/15 bg-[#070a10] px-4 py-2.5 text-sm text-[#f3ede0] focus:border-sky-400/60 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="room-code-input"
            className="block font-mono text-[11px] uppercase tracking-widest text-slate-400 mb-2"
          >
            6-Character Room Code
          </label>
          <input
            id="room-code-input"
            type="text"
            required
            maxLength={6}
            value={roomCode}
            onChange={(e) => handleCodeChange(e.target.value)}
            placeholder="K7M9QX"
            className="w-full rounded-xl border border-white/15 bg-[#070a10] px-4 py-3.5 text-center font-mono text-2xl font-semibold tracking-[0.35em] text-amber-300 uppercase placeholder:text-slate-600 focus:border-amber-400/60 focus:outline-none"
          />
          <p className="mt-2 text-center text-[11px] text-slate-400">
            Tip: Open a second browser tab to test live 8-slot multiplayer synchronization locally.
          </p>
        </div>

        <button
          type="submit"
          disabled={isJoining || roomCode.length !== 6 || !serverHealth.online}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-400 px-5 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-300 disabled:opacity-45 cursor-pointer"
        >
          {isJoining ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Connecting to Room...
            </>
          ) : (
            <>
              <LogIn className="h-4 w-4" />
              Enter Briefing Lobby
            </>
          )}
        </button>

        {!serverHealth.online && (
          <p className="text-center text-[11px] text-rose-300">
            Backend server appears offline. Run <code className="font-mono">npm run dev</code> first.
          </p>
        )}
      </form>
    </div>
  );
}
