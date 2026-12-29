/**
 * Character architecture for both human-assigned roles and AI-controlled characters.
 *
 * CRITICAL SECURITY DESIGN:
 * A character's KnowledgePartition only stores facts that character witnessed,
 * discovered, or was told. The full mystery solution is NEVER stored inside
 * a character sheet or passed to an AI dialogue prompt.
 */

export interface CharacterRelationship {
  targetCharacterId: string;
  publicLabel: string;
  hiddenTruth?: string;
  initialTrust: number; // -100 (hostile) to +100 (deep trust)
}

export interface PersonalObjective {
  id: string;
  title: string;
  description: string;
  isSecret: boolean;
  status: "active" | "completed" | "failed";
}

export interface PrivateSecret {
  id: string;
  summary: string;
  /** Server-evaluated rule keys required before an AI character may reveal this secret. */
  unlockTriggerClueIds: string[];
  minStressToReveal: number;
  isRevealed: boolean;
}

export interface ConversationMemoryEntry {
  id: string;
  timestampIso: string;
  speakerCharacterId: string;
  listenerCharacterId: string;
  summary: string;
  referencedClueIds: string[];
  trustDelta: number;
}

export interface KnowledgePartition {
  knownEventIds: string[];
  knownClueIds: string[];
  /** Beliefs that may be incomplete or mistaken — creates natural conflicting testimonies. */
  partialBeliefs: string[];
  secrets: PrivateSecret[];
}

export interface CharacterProfile {
  id: string;
  slotIndex: number;
  archetypeId: string;
  name: string;
  controlledBy: "human" | "bot";
  personalityTraits: string[];
  speakingStyle: string;
  backgroundStory: string;
  publicInfo: string[];
  relationships: CharacterRelationship[];
  objectives: PersonalObjective[];
  knowledge: KnowledgePartition;
  memory: ConversationMemoryEntry[];
  /** Dynamic trust map keyed by target characterId (-100 to +100). */
  trustByCharacterId: Record<string, number>;
  /** Psychological stress level (0 to 100), affected by confrontations and evidence. */
  stress: number;
}
