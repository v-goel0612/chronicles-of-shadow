/**
 * Pluggable AI character backend interfaces.
 * Supports running a zero-cost deterministic MockAIProvider during development
 * and swapping in Gemini, OpenAI, or other LLM APIs on the server later.
 */

import type { CharacterProfile } from "./character.js";

export type AIProviderMode = "mock" | "gemini" | "openai";

export interface CharacterTurnContext {
  character: CharacterProfile;
  /** Strictly filtered statements & clues the AI character is allowed to know right now. */
  permittedFacts: string[];
  /** Clues the player just presented during interrogation, if any. */
  presentedClueIds: string[];
  askerName: string;
  playerMessage: string;
  currentPhase: string;
}

export interface CharacterTurnResult {
  replyText: string;
  emotionalState: "calm" | "guarded" | "evasive" | "rattled" | "defensive";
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
