/**
 * Theme and Mystery catalog types.
 * Designed so adding a new mystery universe requires adding data,
 * never rewriting core server or UI logic.
 */

export type MysteryDifficulty = "standard" | "deep" | "complex";

export interface CharacterArchetype {
  id: string;
  code: string;
  title: string;
  defaultBotName: string;
  briefRole: string;
  accentColor: string;
}

export interface MysterySummary {
  id: string;
  themeId: string;
  title: string;
  tagline: string;
  synopsis: string;
  estimatedMinutes: number;
  difficulty: MysteryDifficulty;
  timelineEras: string[];
  specialMechanics: string[];
}

export interface ThemeDefinition {
  id: string;
  title: string;
  subtitle: string;
  atmosphereTag: string;
  description: string;
  settingName: string;
  accentHex: string;
  secondaryHex: string;
  keyFeatures: string[];
  timelineEras: string[];
  archetypes: CharacterArchetype[];
  mysteries: MysterySummary[];
}
