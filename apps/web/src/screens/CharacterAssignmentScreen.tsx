import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  ShieldAlert,
  Target,
  Users,
} from "lucide-react";
import type { LobbySlotView, PrivateDossierPayload } from "@mystery/shared";

interface CharacterAssignmentScreenProps {
  dossier: PrivateDossierPayload | null;
  slots: LobbySlotView[];
  currentSessionId: string;
  isHost: boolean;
  onConfirmDossier: () => void;
  onAdvancePhase: () => void;
}

export function CharacterAssignmentScreen({
  dossier,
  slots,
  currentSessionId,
  isHost,
  onConfirmDossier,
  onAdvancePhase,
}: CharacterAssignmentScreenProps) {
  const [secretVisible, setSecretVisible] = useState(true);

  const mySlot = slots.find(
    (s) => s.controlType === "human" && s.playerId === currentSessionId,
  );
  const humanSlots = slots.filter((s) => s.controlType === "human");
  const confirmedHumans = humanSlots.filter((s) => s.hasConfirmedDossier).length;

  if (!dossier) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#0d121c]/90 p-10 text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-amber-300">
          Decrypting Classified Packet...
        </p>
        <p className="mt-2 text-sm text-slate-400">
          Waiting for the server to deliver your private character dossier.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Classified Header Stamp */}
      <section className="relative overflow-hidden rounded-2xl border border-amber-400/35 bg-gradient-to-br from-[#131926] via-[#0d121c] to-[#080b12] p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border-2 font-mono text-lg font-bold tracking-wider shadow-lg"
              style={{
                borderColor: `${dossier.accentColor}80`,
                backgroundColor: `${dossier.accentColor}1c`,
                color: dossier.accentColor,
              }}
            >
              {dossier.archetypeCode}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded bg-rose-500/20 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-rose-300">
                  <Lock className="h-3 w-3" />
                  Eyes Only · Private Socket Delivery
                </span>
                <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                  Slot 0{dossier.slotIndex + 1}
                </span>
              </div>

              <h1 className="mt-2 font-display text-4xl font-semibold text-[#f7f2e7] leading-none">
                {dossier.archetypeTitle}
              </h1>
              <p className="mt-1.5 text-sm text-amber-200/90">
                Played by <strong>{dossier.characterName}</strong>
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {dossier.personalityTraits.map((trait) => (
                  <span
                    key={trait}
                    className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-300"
                  >
                    {trait}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-black/35 px-4 py-3 text-xs text-slate-300 md:max-w-xs">
            <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
              Voice &amp; Mannerism
            </p>
            <p className="mt-1 italic leading-relaxed text-slate-200">
              &ldquo;{dossier.speakingStyle}&rdquo;
            </p>
          </div>
        </div>
      </section>

      {/* Two-Column Classified Dossier Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Background, Alibi & Starting Knowledge */}
        <div className="space-y-5 lg:col-span-7">
          <div className="rounded-2xl border border-white/10 bg-[#0d121c]/95 p-6 space-y-4">
            <h2 className="inline-flex items-center gap-2 font-display text-2xl font-semibold text-[#f7f2e7]">
              <BookOpen className="h-5 w-5 text-amber-300" />
              Character Background &amp; Alibi
            </h2>

            <p className="text-sm leading-relaxed text-slate-200">{dossier.backgroundStory}</p>

            <div className="rounded-xl border border-amber-400/20 bg-amber-500/[0.06] p-4">
              <p className="font-mono text-[10px] uppercase tracking-widest text-amber-300">
                Your Alibi Statement
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                {dossier.alibiSummary}
              </p>
            </div>

            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400 mb-2">
                Public Facts Others Already Know About You
              </p>
              <ul className="space-y-1.5">
                {dossier.publicInfo.map((fact) => (
                  <li key={fact} className="flex items-start gap-2 text-xs text-slate-300">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0" />
                    {fact}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Private Starting Knowledge */}
          <div className="rounded-2xl border border-white/10 bg-[#0d121c]/95 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold text-[#f7f2e7]">
                Events You Personally Witnessed
              </h2>
              <span className="font-mono text-[10px] uppercase tracking-widest text-sky-300">
                Unique Knowledge Partition
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Only your character begins the match knowing these details. Share them carefully—or
              hold them back until the right moment.
            </p>

            <div className="space-y-3">
              {dossier.startingKnowledge.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-xl border border-sky-400/20 bg-[#090d16] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded bg-sky-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-sky-300">
                      Era · {entry.eraLabel}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">
                      {entry.timestampLabel}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-xl font-semibold text-[#f7f2e7]">
                    {entry.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">{entry.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Private Secret, Hidden Agenda, Relationships */}
        <div className="space-y-5 lg:col-span-5">
          {/* Private Secret */}
          <div className="rounded-2xl border border-rose-500/40 bg-gradient-to-b from-rose-500/15 to-[#120d14] p-6 space-y-3 shadow-lg">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-rose-300">
                <Lock className="h-3.5 w-3.5" />
                Confidential Secret
              </span>
              <button
                type="button"
                onClick={() => setSecretVisible((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded-md border border-rose-400/35 bg-black/35 px-2.5 py-1 font-mono text-[10px] text-rose-200 transition hover:bg-black/55 cursor-pointer"
              >
                {secretVisible ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                {secretVisible ? "Mask" : "Reveal"}
              </button>
            </div>

            {secretVisible ? (
              <>
                <h2 className="font-display text-2xl font-semibold text-rose-100">
                  {dossier.privateSecret.title}
                </h2>
                <p className="text-xs leading-relaxed text-rose-100/90">
                  {dossier.privateSecret.summary}
                </p>
                <div className="flex items-start gap-2 rounded-lg border border-amber-400/25 bg-black/35 p-3 text-[11px] text-amber-200/90">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                  <span>{dossier.privateSecret.cautionNote}</span>
                </div>
              </>
            ) : (
              <p className="py-4 text-center font-mono text-xs text-rose-200/60">
                [ SECRET MASKED — CLICK REVEAL TO VIEW ]
              </p>
            )}
          </div>

          {/* Personal Objective */}
          {dossier.personalObjective && (
            <div className="rounded-2xl border border-amber-400/35 bg-amber-500/[0.08] p-6 space-y-2">
              <p className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-amber-300">
                <Target className="h-3.5 w-3.5" />
                Hidden Personal Objective
              </p>
              <h2 className="font-display text-2xl font-semibold text-[#f7f2e7]">
                {dossier.personalObjective.title}
              </h2>
              <p className="text-xs leading-relaxed text-slate-200">
                {dossier.personalObjective.description}
              </p>
            </div>
          )}

          {/* Relationships */}
          <div className="rounded-2xl border border-white/10 bg-[#0d121c]/95 p-6 space-y-3">
            <h2 className="inline-flex items-center gap-2 font-display text-2xl font-semibold text-[#f7f2e7]">
              <Users className="h-5 w-5 text-amber-300" />
              Known Relationships
            </h2>

            <div className="space-y-3">
              {dossier.relationships.map((rel) => (
                <div
                  key={`${rel.targetSlotIndex}-${rel.publicLabel}`}
                  className="rounded-xl border border-white/10 bg-[#080c13] p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-slate-100">{rel.targetName}</p>
                      <p className="text-[11px] text-slate-400">
                        {rel.targetRole} · {rel.publicLabel}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                        rel.initialTrust >= 0
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-rose-500/15 text-rose-300"
                      }`}
                    >
                      Trust {rel.initialTrust >= 0 ? `+${rel.initialTrust}` : rel.initialTrust}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">{rel.hiddenTension}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Action Footer */}
      <section className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#0d121c]/95 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
            Investigator Confirmation
          </p>
          <p className="mt-1 text-sm text-slate-200">
            <strong>{confirmedHumans}</strong> of <strong>{humanSlots.length}</strong> human
            investigators ready to hear the Case Briefing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={Boolean(mySlot?.hasConfirmedDossier)}
            onClick={onConfirmDossier}
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-semibold uppercase tracking-wider transition cursor-pointer ${
              mySlot?.hasConfirmedDossier
                ? "border border-emerald-400/40 bg-emerald-500/20 text-emerald-200 cursor-default"
                : "bg-amber-500 text-slate-950 hover:bg-amber-400"
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            {mySlot?.hasConfirmedDossier ? "Dossier Confirmed" : "Confirm Dossier & Continue"}
          </button>

          {isHost && (
            <button
              type="button"
              onClick={onAdvancePhase}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3 text-xs font-semibold text-slate-100 transition hover:bg-white/[0.12] cursor-pointer"
            >
              Skip Wait (Host)
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
