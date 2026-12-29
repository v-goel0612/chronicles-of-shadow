import type { ReactNode } from "react";
import { ArrowLeft, Radio, ShieldAlert } from "lucide-react";
import type { ServerHealthStatus } from "../../services/multiplayerClient";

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
  const isLockdown = accentThemeId === "the-last-lockdown";

  return (
    <div className="relative min-h-screen bg-[#07090d] text-[#ece6d8] overflow-hidden">
      {/* Adaptive atmospheric spotlight gradients */}
      <div
        className={`pointer-events-none fixed inset-0 transition-opacity duration-700 ${
          isLockdown
            ? "bg-[radial-gradient(ellipse_at_top,_rgba(239,68,68,0.14),_transparent_58%),radial-gradient(ellipse_at_bottom_right,_rgba(20,184,166,0.09),_transparent_50%)]"
            : "bg-[radial-gradient(ellipse_at_top,_rgba(217,155,67,0.14),_transparent_58%),radial-gradient(ellipse_at_bottom_left,_rgba(59,130,246,0.09),_transparent_50%)]"
        }`}
      />
      <div className="pointer-events-none fixed inset-0 noir-grain opacity-70" />

      {/* Top Navigation Bar */}
      <header className="relative z-10 border-b border-white/10 bg-[#090c12]/80 backdrop-blur-md">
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
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-amber-400/35 bg-amber-500/10 font-display text-lg font-bold text-amber-300">
                  C
                </div>
                <div>
                  <p className="font-display text-base font-semibold tracking-wide text-[#f3ede0] leading-none">
                    Chronicle of Shadows
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400 mt-0.5">
                    Milestone 01 · Foundation
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            {rightSlot}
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
    </div>
  );
}
