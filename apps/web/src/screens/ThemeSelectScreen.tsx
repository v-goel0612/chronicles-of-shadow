import { Check, Clock, Layers, ShieldAlert, Users } from "lucide-react";
import { THEME_CATALOG, type ThemeDefinition } from "@mystery/shared";

interface ThemeSelectScreenProps {
  selectedThemeId: string;
  onSelectTheme: (themeId: string) => void;
  onContinueToCreate: (themeId: string, mysteryId: string) => void;
}

export function ThemeSelectScreen({
  selectedThemeId,
  onSelectTheme,
  onContinueToCreate,
}: ThemeSelectScreenProps) {
  const activeTheme: ThemeDefinition =
    THEME_CATALOG.find((t) => t.id === selectedThemeId) ?? THEME_CATALOG[0];

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-amber-300/90">
          Original Mystery Universes
        </p>
        <h1 className="mt-1 font-display text-4xl font-semibold text-[#f7f2e7]">
          Select a Mystery Theme
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-300">
          Each universe defines its own timelines, atmosphere, 8-character archetype cast, and
          interlocking mysteries. New universes plug directly into the shared catalog.
        </p>
      </div>

      {/* Theme Cards */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {THEME_CATALOG.map((theme) => {
          const isSelected = theme.id === activeTheme.id;
          const isLockdown = theme.id === "the-last-lockdown";

          return (
            <button
              key={theme.id}
              type="button"
              onClick={() => onSelectTheme(theme.id)}
              className={`group relative overflow-hidden rounded-2xl border p-6 text-left transition-all cursor-pointer ${
                isSelected
                  ? isLockdown
                    ? "border-rose-400/60 bg-gradient-to-br from-rose-500/15 via-[#111520] to-[#0b0e16] shadow-[0_0_32px_rgba(239,68,68,0.14)]"
                    : "border-amber-400/60 bg-gradient-to-br from-amber-500/15 via-[#111520] to-[#0b0e16] shadow-[0_0_32px_rgba(217,155,67,0.14)]"
                  : "border-white/10 bg-[#0d121c]/85 hover:border-white/25"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span
                    className="inline-block rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider"
                    style={{
                      borderColor: `${theme.accentHex}55`,
                      backgroundColor: `${theme.accentHex}18`,
                      color: theme.accentHex,
                    }}
                  >
                    {theme.atmosphereTag}
                  </span>
                  <h2 className="mt-3 font-display text-3xl font-semibold text-[#f7f2e7]">
                    {theme.title}
                  </h2>
                  <p className="text-xs font-medium text-slate-300 mt-0.5">{theme.subtitle}</p>
                </div>

                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition ${
                    isSelected
                      ? "border-amber-300 bg-amber-400/20 text-amber-200"
                      : "border-white/15 bg-white/[0.03] text-transparent"
                  }`}
                >
                  <Check className="h-4 w-4" />
                </div>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-slate-300">{theme.description}</p>

              {/* Timeline Era Ribbon */}
              <div className="mt-5">
                <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400 mb-2">
                  Connected Timeline Eras
                </p>
                <div className="flex flex-wrap gap-2">
                  {theme.timelineEras.map((era) => (
                    <span
                      key={era}
                      className="rounded-md border border-white/10 bg-black/35 px-2.5 py-1 font-mono text-xs text-slate-200"
                    >
                      {era}
                    </span>
                  ))}
                </div>
              </div>

              {/* Key Features */}
              <ul className="mt-5 space-y-1.5 border-t border-white/10 pt-4">
                {theme.keyFeatures.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-xs text-slate-300">
                    <span
                      className="h-1.5 w-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: theme.accentHex }}
                    />
                    {feature}
                  </li>
                ))}
              </ul>
            </button>
          );
        })}
      </div>

      {/* Selected Theme Deep Dive: Mysteries + 8 Character Archetypes */}
      <section className="rounded-2xl border border-white/10 bg-[#0d121c]/90 p-6 sm:p-7 space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-white/10 pb-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
              Setting: {activeTheme.settingName}
            </p>
            <h3 className="font-display text-2xl font-semibold text-[#f7f2e7]">
              Available Mysteries in {activeTheme.title}
            </h3>
          </div>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-400">
            <Layers className="h-3.5 w-3.5 text-amber-300" />
            {activeTheme.mysteries.length} Starter Cases
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {activeTheme.mysteries.map((mystery) => (
            <div
              key={mystery.id}
              className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#090d14] p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-300">
                    {mystery.difficulty}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400">
                    <Clock className="h-3 w-3" />~{mystery.estimatedMinutes} min
                  </span>
                </div>
                <h4 className="mt-3 font-display text-2xl font-semibold text-[#f7f2e7]">
                  {mystery.title}
                </h4>
                <p className="mt-1 text-xs font-medium text-amber-200/90">{mystery.tagline}</p>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-300">{mystery.synopsis}</p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {mystery.specialMechanics.map((mech) => (
                    <span
                      key={mech}
                      className="rounded bg-white/[0.05] px-2 py-0.5 text-[11px] text-slate-300"
                    >
                      {mech}
                    </span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onContinueToCreate(activeTheme.id, mystery.id)}
                className="mt-5 w-full rounded-xl border border-amber-400/45 bg-amber-500/15 py-2.5 text-xs font-semibold uppercase tracking-wider text-amber-200 transition hover:bg-amber-500/25 cursor-pointer"
              >
                Create Room with This Case
              </button>
            </div>
          ))}
        </div>

        {/* 8-Character Archetype Cast Preview */}
        <div className="border-t border-white/10 pt-5">
          <div className="flex items-center justify-between mb-3">
            <h4 className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-slate-300">
              <Users className="h-3.5 w-3.5 text-amber-300" />
              8-Character Lobby Cast ({activeTheme.settingName})
            </h4>
            <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
              <ShieldAlert className="h-3 w-3" />
              Private secrets generated server-side
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {activeTheme.archetypes.map((role) => (
              <div
                key={role.id}
                className="rounded-lg border border-white/[0.08] bg-[#080b11] p-3"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold"
                    style={{
                      backgroundColor: `${role.accentColor}1d`,
                      color: role.accentColor,
                    }}
                  >
                    {role.code}
                  </span>
                  <p className="truncate text-xs font-semibold text-slate-100">{role.title}</p>
                </div>
                <p className="mt-1.5 text-[11px] leading-snug text-slate-400">{role.briefRole}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
