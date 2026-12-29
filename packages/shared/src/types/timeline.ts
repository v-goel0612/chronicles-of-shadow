/**
 * Mystery & Multi-Timeline Engine domain contracts.
 *
 * Uses handcrafted story templates with controlled procedural variations so
 * every timeline stays logically consistent while remaining highly replayable.
 */

export type EvidenceCategory =
  | "document"
  | "letter"
  | "recording"
  | "photograph"
  | "physical"
  | "testimony";

export interface TimelineEra {
  id: string;
  label: string; // e.g., "1986", "2010", "2019", "2052" or "Day -14", "Hour +06"
  order: number;
  description: string;
}

export interface TimelineEvent {
  id: string;
  eraId: string;
  timestampLabel: string;
  locationId: string;
  title: string;
  factualSummary: string;
  involvedCharacterIds: string[];
  witnessCharacterIds: string[];
  linkedEventIds: string[];
  isRedHerring: boolean;
}

export interface EvidenceItem {
  id: string;
  title: string;
  category: EvidenceCategory;
  locationId: string;
  eraId: string;
  summary: string;
  detailedContent: string;
  supportsEventIds: string[];
  contradictsClaimIds: string[];
  isRedHerring: boolean;
  /** Whether discovering this item stays private to the finder until shared. */
  startsPrivate: boolean;
}

export interface MysteryLocation {
  id: string;
  name: string;
  eraId?: string;
  description: string;
  isRestricted: boolean;
  unlockRequirementClueId?: string;
}

export interface MysterySolution {
  culpritCharacterIds: string[];
  accompliceCharacterIds: string[];
  motiveSummary: string;
  methodSummary: string;
  coreTimelineEventIds: string[];
  hiddenTwistSummary: string;
}

export interface MysteryEnding {
  id: string;
  title: string;
  tone: "justice" | "partial_truth" | "wrongful_accusation" | "dark_twist" | "unsolved";
  epilogueText: string;
}

export interface ProceduralVariationSlot {
  id: string;
  description: string;
  allowedVariantIds: string[];
}

/**
 * Full server-side Mystery Blueprint.
 * NEVER serialized directly to browser clients.
 */
export interface MysteryBlueprint {
  id: string;
  themeId: string;
  title: string;
  version: string;
  eras: TimelineEra[];
  locations: MysteryLocation[];
  events: TimelineEvent[];
  evidence: EvidenceItem[];
  variationSlots: ProceduralVariationSlot[];
  solution: MysterySolution;
  endings: MysteryEnding[];
}
