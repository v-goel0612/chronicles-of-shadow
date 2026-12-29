import { AlertTriangle, Compass, FileSearch, Lock, MapPin, X } from "lucide-react";
import type { PublicCaseBriefing } from "@mystery/shared";

interface CaseBriefingModalProps {
  briefing: PublicCaseBriefing | null;
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Quick overlay to re-read the public Case File (incident, eras, public facts, locations)
 * directly inside the 3D Investigation view without exiting the 3D scene.
 */
export function CaseBriefingModal({ briefing, isOpen, onClose }: CaseBriefingModalProps) {
  if (!isOpen || !briefing) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-amber-400/35 bg-[#0a0e16] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-amber-300">
              <FileSearch className="h-3.5 w-3.5" />
              Official Case File · {briefing.caseInstanceId}
            </p>
            <h2 className="mt-0.5 font-display text-3xl font-semibold text-[#f7f2e7]">
              {briefing.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/10 bg-white/[0.06] p-2 text-slate-300 transition hover:bg-white/[0.12] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5 text-xs">
          <p className="text-sm leading-relaxed text-slate-200">{briefing.incitingIncident}</p>

          <div className="rounded-xl border border-rose-500/30 bg-rose-500/[0.08] p-4">
            <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-rose-300">
              <AlertTriangle className="h-3.5 w-3.5" />
              {briefing.subjectLabel}: {briefing.subjectName} ({briefing.subjectRole})
            </p>
            <p className="mt-1.5 text-slate-200">{briefing.lastSeenSummary}</p>
          </div>

          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-slate-400 mb-2">
              <Compass className="h-3.5 w-3.5 text-amber-300" />
              Connected Timeline Eras
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {briefing.eras.map((era) => (
                <div key={era.id} className="rounded-lg border border-white/10 bg-[#0d121d] p-3">
                  <span className="font-mono text-[11px] font-semibold text-amber-300">
                    {era.label}
                  </span>
                  <p className="mt-1 text-[11px] text-slate-300">{era.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400 mb-2">
              Verified Public Facts
            </p>
            <ul className="space-y-1.5">
              {briefing.publicFacts.map((fact) => (
                <li
                  key={fact}
                  className="rounded-lg border border-white/[0.07] bg-[#0d121d] px-3 py-2 text-slate-200"
                >
                  • {fact}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-slate-400 mb-2">
              <MapPin className="h-3.5 w-3.5 text-amber-300" />
              Locations
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {briefing.locations.map((loc) => (
                <div key={loc.id} className="rounded-lg border border-white/10 bg-[#0d121d] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-slate-100">{loc.name}</p>
                    {loc.isRestricted && <Lock className="h-3 w-3 text-rose-400 shrink-0" />}
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">{loc.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
