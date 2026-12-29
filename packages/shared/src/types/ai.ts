/**
 * Pluggable AI character backend interfaces.
 * Supports a rich bounded-cognitive MockAIProvider during development
 * and live Gemini / OpenAI adapters on the server with strict knowledge gating.
 */

import type { CharacterProfile } from "./character.js";
import type { InterrogationEmotionalState } from "./game.js";

export type AIProviderMode = "mock" | "gemini" | "openai";

export interface CharacterRelationshipContext {
  targetName: string;
  targetRole: string;
  publicLabel: string;
  hiddenTension: string;
  trust: number;
}

export interface CharacterKnowledgeContext {
  eraLabel: string;
  timestampLabel: string;
  title: string;
  summary: string;
}

export interface CharacterTurnContext {
  character: CharacterProfile;
  archetypeTitle: string;
  alibiSummary: string;
  /** Strictly filtered facts & witnessed events ONLY this character knows. */
  permittedFacts: string[];
  witnessedEvents: CharacterKnowledgeContext[];
  relationships: CharacterRelationshipContext[];
  privateSecretTitle: string;
  privateSecretSummary: string;
  secretAlreadyRevealed: boolean;
  /** Clue the player just presented during interrogation, if any. */
  presentedClueIds: string[];
  presentedClueTitle?: string;
  presentedClueSummary?: string;
  askerSlotIndex: number;
  askerName: string;
  currentTrust: number;
  playerMessage: string;
  currentPhase: string;
}

export interface CharacterTurnResult {
  replyText: string;
  emotionalState: InterrogationEmotionalState;
  stressDelta: number;
  trustDelta: number;
  unlockedSecretIds: string[];
  mentionedClueIds: string[];
}

export interface BotActionDecision {
  action: "explore_location" | "question_character" | "share_clue" | "withhold_clue" | "observe";
  targetId?: string;
  reasoningSummary: string;
}

export interface AIProvider {
  readonly mode: AIProviderMode;
  generateCharacterReply(context: CharacterTurnContext): Promise<CharacterTurnResult>;
  decideBotAction(character: CharacterProfile, availableLocationIds: string[]): Promise<BotActionDecision>;
}
