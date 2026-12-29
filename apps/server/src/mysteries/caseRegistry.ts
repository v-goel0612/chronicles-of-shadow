import { FORGOTTEN_TOWN_CASES } from "./forgottenTownCases.js";
import { LAST_LOCKDOWN_CASES } from "./lastLockdownCases.js";
import type { CaseTemplate } from "./types.js";

const ALL_CASES: CaseTemplate[] = [...FORGOTTEN_TOWN_CASES, ...LAST_LOCKDOWN_CASES];

export function getCaseTemplate(themeId: string, mysteryId: string): CaseTemplate {
  const exact = ALL_CASES.find(
    (entry) => entry.themeId === themeId && entry.mysteryId === mysteryId,
  );
  if (exact) return exact;

  const sameTheme = ALL_CASES.find((entry) => entry.themeId === themeId);
  if (sameTheme) return sameTheme;

  return ALL_CASES[0];
}
