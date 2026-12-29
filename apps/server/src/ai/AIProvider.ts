import type {
  AIProvider,
  AIProviderMode,
  BotActionDecision,
  CharacterProfile,
  CharacterTurnContext,
  CharacterTurnResult,
} from "@mystery/shared";

/**
 * Deterministic Mock AI Provider used during local development and automated tests.
 *
 * Milestone 1 Scaffold:
 * Proves the strict knowledge-partition boundary without requiring an external LLM key.
 * In Phase 4, GeminiAIProvider / OpenAIProvider will implement this same interface.
 */
export class MockAIProvider implements AIProvider {
  readonly mode: AIProviderMode = "mock";

  async generateCharacterReply(context: CharacterTurnContext): Promise<CharacterTurnResult> {
    const knownFactCount = context.permittedFacts.length;
    return {
      replyText: `[Mock AI · ${context.character.name}] I only know what I saw myself (${knownFactCount} permitted facts). Ask me again once Phase 4 interrogation is active.`,
      emotionalState: "guarded",
      stressDelta: context.presentedClueIds.length > 0 ? 10 : 0,
      trustDelta: 0,
      unlockedSecretIds: [],
      mentionedClueIds: [],
    };
  }

  async decideBotAction(
    character: CharacterProfile,
    availableLocationIds: string[],
  ): Promise<BotActionDecision> {
    const nextLocation = availableLocationIds[character.slotIndex % Math.max(availableLocationIds.length, 1)];
    return {
      action: nextLocation ? "explore_location" : "observe",
      targetId: nextLocation,
      reasoningSummary: `Mock AI bot ${character.name} selected a routine investigative action.`,
    };
  }
}

export function createAIProvider(mode: string | undefined): AIProvider {
  // Phase 4 will instantiate live Gemini/OpenAI providers here when API keys are configured.
  const normalized = (mode ?? "mock").toLowerCase();
  if (normalized !== "mock") {
    console.warn(
      `[AIProvider] Mode "${normalized}" is planned for Phase 4. Falling back to MockAIProvider for Milestone 1.`,
    );
  }
  return new MockAIProvider();
}
