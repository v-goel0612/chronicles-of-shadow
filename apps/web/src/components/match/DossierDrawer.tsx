import { useState } from "react";
import { Eye, EyeOff, Lock, ShieldAlert, Target, X } from "lucide-react";
import type { PrivateDossierPayload } from "@mystery/shared";

interface DossierDrawerProps {
  dossier: PrivateDossierPayload | null;
  isOpen: boolean;
  onClose: () => void;
}

export function DossierDrawer({ dossier, isOpen, onClose }: DossierDrawerProps) {
  const [revealSecret, setRevealSecret] = useState(false);

  if (!isOpen || !dossier) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
      <div className="relative flex h-full w-full max-w-lg flex-col border-l border-white/15 bg-[#0a0e16] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div className="flex items-center gap-3">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-lg border font-mono text-xs font-bold"
              style={{
                borderColor: `${dossier.accentColor}60`,
                backgroundColor: `${dossier.accentColor}1a`,
                color: dossier.accentColor,
              }}
            >
              {dossier.archetypeCode}
            </span>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-rose-300">
                Eyes Only · Personal Dossier
              </p>
              <h2 className="font-display text-2xl font-semibold text-[#f7f2e7] leading-tight">
                {dossier.characterName}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/10 bg-white/[0.05] p-2 text-slate-300 transition hover:bg-white/[0.12] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5 text-xs">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
              Assigned Role &amp; Alibi
            </p>
            <p className="mt-1 text-sm font-medium text-amber-200">{dossier.archetypeTitle}</p>
            <p className="mt-2 leading-relaxed text-slate-300">{dossier.alibiSummary}</p>
          </div>

          {/* Private Secret */}
          <div className="rounded-xl border border-rose-500/35 bg-rose-500/[0.08] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-rose-300">
                <Lock className="h-3 w-3" />
                Private Secret
              </span>
              <button
                type="button"
                onClick={() => setRevealSecret((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded border border-rose-400/30 bg-black/30 px-2 py-0.5 font-mono text-[10px] text-rose-200 cursor-pointer"
              >
                {revealSecret ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                {revealSecret ? "Hide" : "Reveal"}
              </button>
            </div>

            {revealSecret ? (
              <div className="mt-2.5 space-y-2">
                <p className="font-display text-lg font-semibold text-rose-100">
                  {dossier.privateSecret.title}
                </p>
                <p className="leading-relaxed text-rose-100/90">{dossier.privateSecret.summary}</p>
                <p className="inline-flex items-start gap-1.5 text-[11px] text-amber-200/90">
                  <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  {dossier.privateSecret.cautionNote}
                </p>
              </div>
            ) : (
              <p className="mt-2 italic text-slate-400">
                Hidden for privacy. Click Reveal when no one is looking at your screen.
              </p>
            )}
          </div>

          {/* Personal Objective */}
          {dossier.personalObjective && (
            <div className="rounded-xl border border-amber-400/30 bg-amber-500/[0.08] p-4">
              <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-amber-300">
                <Target className="h-3 w-3" />
                Hidden Personal Objective
              </p>
              <p className="mt-1.5 font-display text-lg font-semibold text-[#f7f2e7]">
                {dossier.personalObjective.title}
              </p>
              <p className="mt-1 leading-relaxed text-slate-200">
                {dossier.personalObjective.description}
              </p>
            </div>
          )}

          {/* Starting Witnessed Knowledge */}
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400 mb-2">
              What You Personally Know
            </p>
            <div className="space-y-2.5">
              {dossier.startingKnowledge.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-white/10 bg-[#0d131f] p-3"
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-amber-300">
                    <span>{item.eraLabel}</span>
                    <span className="text-slate-400">{item.timestampLabel}</span>
                  </div>
                  <p className="mt-1 font-semibold text-slate-100">{item.title}</p>
                  <p className="mt-1 leading-relaxed text-slate-300">{item.summary}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Relationships */}
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400 mb-2">
              Key Relationships &amp; Tensions
            </p>
            <div className="space-y-2">
              {dossier.relationships.map((rel) => (
                <div
                  key={`${rel.targetSlotIndex}-${rel.publicLabel}`}
                  className="rounded-lg border border-white/10 bg-[#0d131f] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-slate-100">
                      {rel.targetName}{" "}
                      <span className="font-normal text-slate-400">({rel.targetRole})</span>
                    </p>
                    <span
                      className={`font-mono text-[10px] ${
                        rel.initialTrust >= 0 ? "text-emerald-300" : "text-rose-300"
                      }`}
                    >
                      Trust {rel.initialTrust >= 0 ? `+${rel.initialTrust}` : rel.initialTrust}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-300">{rel.hiddenTension}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
