import type {
  DossierObjectiveView,
  DossierSecretView,
  DossierStartingKnowledgeItem,
  EvidenceItem,
  MysteryEnding,
  TimelineEra,
  TimelineEvent,
} from "@mystery/shared";

export interface CaseLocationTemplate {
  id: string;
  name: string;
  eraLabel: string;
  description: string;
  isRestricted: boolean;
  unlockHint?: string;
}

export interface RoleRelationshipTemplate {
  targetSlotIndex: number;
  publicLabel: string;
  hiddenTension: string;
  initialTrust: number;
}

export interface CharacterRoleTemplate {
  slotIndex: number;
  archetypeId: string;
  personalityTraits: string[];
  speakingStyle: string;
  backgroundStory: string;
  publicInfo: string[];
  baseAlibi: string;
  relationships: RoleRelationshipTemplate[];
  baseSecret: DossierSecretView;
  baseKnowledge: DossierStartingKnowledgeItem[];
  personalObjective: DossierObjectiveView;
}

export interface VariantSlotOverride {
  alibiOverride?: string;
  secretOverride?: DossierSecretView;
  extraKnowledge?: DossierStartingKnowledgeItem[];
  objectiveOverride?: DossierObjectiveView;
}

/**
 * Controlled procedural variation:
 * Keeps the mystery's 4-era timeline 100% logically consistent while changing
 * who committed the crime, who aided them, and what key witnesses noticed.
 */
export interface ProceduralCaseVariant {
  id: string;
  internalLabel: string;
  culpritSlotIndex: number;
  accompliceSlotIndex: number;
  motiveSummary: string;
  methodSummary: string;
  hiddenTwistSummary: string;
  slotOverrides: Record<number, VariantSlotOverride>;
}

export interface CaseTemplate {
  mysteryId: string;
  themeId: string;
  title: string;
  settingName: string;
  tagline: string;
  incitingIncident: string;
  subjectLabel: string;
  subjectName: string;
  subjectRole: string;
  lastSeenSummary: string;
  publicFacts: string[];
  eras: TimelineEra[];
  locations: CaseLocationTemplate[];
  baseEvents: TimelineEvent[];
  baseEvidence: EvidenceItem[];
  roles: CharacterRoleTemplate[];
  variants: ProceduralCaseVariant[];
  endings: MysteryEnding[];
}
