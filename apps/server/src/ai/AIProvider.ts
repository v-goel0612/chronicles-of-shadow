import type {
  AIProvider,
  AIProviderMode,
  BotActionDecision,
  CharacterProfile,
  CharacterTurnContext,
  CharacterTurnResult,
  InterrogationEmotionalState,
} from "@mystery/shared";

function pickEmotionalState(stress: number, trust: number, defensiveTrigger: boolean): InterrogationEmotionalState {
  if (stress >= 70) return "rattled";
  if (defensiveTrigger || stress >= 48) return "defensive";
  if (stress >= 30 || trust <= -20) return "evasive";
  if (trust >= 15 && stress < 25) return "calm";
  return "guarded";
}

/**
 * Bounded Cognitive Mock AI Provider.
 *
 * Uses strictly the target character's isolated KnowledgePartition, alibi, relationships,
 * conversation memory, trust, and stress — NEVER the global mystery solution.
 * Runs locally at zero cost so full 3D interrogation works out of the box.
 */
export class MockAIProvider implements AIProvider {
  readonly mode: AIProviderMode = "mock";

  async generateCharacterReply(context: CharacterTurnContext): Promise<CharacterTurnResult> {
    const msg = context.playerMessage.toLowerCase();
    const char = context.character;
    const prevMemories = char.memory;
    const priorAskCount = prevMemories.filter(
      (m) => m.speakerCharacterId === `char-slot-${context.askerSlotIndex}`,
    ).length;

    const alreadyAskedAlibi = prevMemories.some((m) =>
      /\b(where|alibi|blackout|night|doing|location|hour)\b/.test(m.summary.toLowerCase()),
    );
    const alreadySharedTimeline = prevMemories.some((m) =>
      /\b(saw|see|witness|timeline|1986|2010|2019|2052|day|happened|remember)\b/.test(
        m.summary.toLowerCase(),
      ),
    );

    const firstPersonAlibi = context.alibiSummary
      .replace(/^Claims to have /i, "I ")
      .replace(/^Claims to /i, "I ")
      .replace(/^Claims he /i, "I ")
      .replace(/^Claims she /i, "I ")
      .replace(/^Maintains he /i, "I ")
      .replace(/^Maintains she /i, "I ")
      .replace(/^States he /i, "I ")
      .replace(/^States she /i, "I ")
      .replace(/^Claim you /i, "I ");

    const isAccusation =
      /\b(culprit|killer|murder|did it|liar|lying|guilty|confess|framed|hiding|secret|stole|locked)\b/.test(
        msg,
      );
    const isAlibiAsk =
      /\b(where|alibi|blackout|night|doing|location|21:|22:|hour|during|when)\b/.test(msg);
    const isWitnessAsk =
      /\b(saw|see|witness|timeline|1986|2010|2019|2052|day|remember|happened|clue|evidence|know|notice)\b/.test(
        msg,
      );
    const isPolite = /\b(please|help|together|trust|understand|sorry|ally|cooperate|calm)\b/.test(msg);

    // Check if the player mentioned one of this character's known relationships by name or role
    const mentionedRel = context.relationships.find(
      (rel) =>
        msg.includes(rel.targetName.toLowerCase().split(" ")[0]) ||
        msg.includes(rel.targetRole.toLowerCase().split(" ")[0]),
    );
    const isSuspectAsk =
      Boolean(mentionedRel) || /\b(suspect|who|distrust|trust|blame|enemy|tension|other)\b/.test(msg);

    const hasPresentedClue = Boolean(context.presentedClueTitle && context.presentedClueIds.length > 0);
    const secretId = char.knowledge.secrets[0]?.id ?? "secret-0";

    // 1. PRESENTING PHYSICAL EVIDENCE (Highest dramatic impact!)
    if (hasPresentedClue) {
      const stressDelta = isAccusation ? 32 : 24;
      const trustDelta = isAccusation ? -14 : -6;
      const nextStress = Math.min(100, char.stress + stressDelta);
      const isDecisiveClue =
        context.presentedClueIds.some((id) => id.includes("cassette") || id.includes("sample-drive"));

      const breaksComposure =
        !context.secretAlreadyRevealed && (nextStress >= 62 || (isDecisiveClue && nextStress >= 45));

      if (breaksComposure) {
        return {
          replyText: `*Freezes staring at the ${context.presentedClueTitle}.* "...Fine. Put that away before someone else walks in, ${context.askerName}. You want the truth about what I've been hiding? ${context.privateSecretSummary} Just don't assume that makes me the only one with blood on their hands."`,
          emotionalState: "rattled",
          stressDelta,
          trustDelta,
          unlockedSecretIds: [secretId],
          mentionedClueIds: context.presentedClueIds,
        };
      }

      if (context.secretAlreadyRevealed) {
        return {
          replyText: `I already told you everything I know about "${context.privateSecretTitle}". Showing me the ${context.presentedClueTitle} again won't change what happened—go confront someone whose alibi actually doesn't hold up.`,
          emotionalState: "defensive",
          stressDelta: 10,
          trustDelta: -6,
          unlockedSecretIds: [],
          mentionedClueIds: context.presentedClueIds,
        };
      }

      return {
        replyText: `*Eyes dart briefly to the ${context.presentedClueTitle}.* "Where did you find that? Look, ${context.askerName}, I don't know who left it there—all I can tell you is ${context.alibiSummary.replace(/^Claims to /i, "I ").replace(/^Maintains he /i, "I ").replace(/^States she /i, "I ")}"`,
        emotionalState: pickEmotionalState(nextStress, context.currentTrust + trustDelta, true),
        stressDelta,
        trustDelta,
        unlockedSecretIds: [],
        mentionedClueIds: context.presentedClueIds,
      };
    }

    // 2. DIRECT ACCUSATION / PRESSURING FOR SECRETS
    if (isAccusation) {
      const stressDelta = 18;
      const trustDelta = -12;
      const nextStress = Math.min(100, char.stress + stressDelta);

      if (!context.secretAlreadyRevealed && nextStress >= 74) {
        return {
          replyText: `*Lowers voice, visibly shaken.* "Stop throwing accusations in the open! Alright—yes, I hid something: ${context.privateSecretSummary} That's all I'm admitting, ${context.askerName}."`,
          emotionalState: "rattled",
          stressDelta,
          trustDelta,
          unlockedSecretIds: [secretId],
          mentionedClueIds: [],
        };
      }

      const topSuspicion = [...context.relationships].sort((a, b) => a.trust - b.trust)[0];
      const deflect = topSuspicion
        ? ` If you want someone actually hiding something, ask ${topSuspicion.targetName} (${topSuspicion.targetRole}).`
        : "";

      return {
        replyText: `Watch your tone, ${context.askerName}. Throwing baseless accusations around won't solve this.${deflect} Bring real evidence if you want to challenge my word.`,
        emotionalState: pickEmotionalState(nextStress, context.currentTrust + trustDelta, true),
        stressDelta,
        trustDelta,
        unlockedSecretIds: [],
        mentionedClueIds: [],
      };
    }

    // 3. ASKING ABOUT ANOTHER SUSPECT / RELATIONSHIPS
    if (isSuspectAsk && context.relationships.length > 0) {
      const rel =
        mentionedRel ??
        [...context.relationships].sort((a, b) => a.trust - b.trust)[
          priorAskCount % context.relationships.length
        ];
      const trustDelta = isPolite ? 6 : 2;
      const stressDelta = 4;

      return {
        replyText: `You want to know about ${rel.targetName} (${rel.targetRole})? Officially we're just "${rel.publicLabel}". Between us, though—${rel.hiddenTension} Keep that in mind before you trust their version of the timeline.`,
        emotionalState: pickEmotionalState(char.stress + stressDelta, context.currentTrust + trustDelta, false),
        stressDelta,
        trustDelta,
        unlockedSecretIds: [],
        mentionedClueIds: [],
      };
    }

    // 4. ASKING ABOUT ALIBI / WHEREABOUTS
    if (isAlibiAsk) {
      const stressDelta = alreadyAskedAlibi ? 10 : 6;
      const trustDelta = alreadyAskedAlibi ? -5 : 0;
      const prefix = alreadyAskedAlibi
        ? `I already told you where I was, ${context.askerName}. Why do you keep circling back to me? `
        : "";

      return {
        replyText: `${prefix}${firstPersonAlibi}`.trim(),
        emotionalState: pickEmotionalState(char.stress + stressDelta, context.currentTrust + trustDelta, alreadyAskedAlibi),
        stressDelta,
        trustDelta,
        unlockedSecretIds: [],
        mentionedClueIds: [],
      };
    }

    // 5. ASKING WHAT THEY WITNESSED / TIMELINE EVENTS
    if (isWitnessAsk && context.witnessedEvents.length > 0) {
      const event = context.witnessedEvents[priorAskCount % context.witnessedEvents.length];
      const trustDelta = isPolite ? 8 : 3;

      // Guarded characters withhold partial details if trust is negative and stress is low
      if (context.currentTrust < -15 && char.stress < 40 && !isPolite) {
        return {
          replyText: `I saw something strange around ${event.eraLabel}—${event.title}—but I don't trust you enough yet to hand over every detail, ${context.askerName}. Show me we're on the same side or bring evidence.`,
          emotionalState: "evasive",
          stressDelta: 4,
          trustDelta: 2,
          unlockedSecretIds: [],
          mentionedClueIds: [],
        };
      }

      const memoryNote = alreadySharedTimeline
        ? "One other detail I noticed: "
        : "I'll tell you what I personally saw, nothing more: ";

      return {
        replyText: `${memoryNote}[${event.eraLabel} · ${event.timestampLabel}] ${event.title} — ${event.summary}`,
        emotionalState: pickEmotionalState(char.stress + 3, context.currentTrust + trustDelta, false),
        stressDelta: 3,
        trustDelta,
        unlockedSecretIds: [],
        mentionedClueIds: [],
      };
    }

    // 6. RAPPORT / GENERAL CONVERSATION
    const trustDelta = isPolite ? 10 : 2;
    const stressDelta = isPolite ? -6 : 2;
    const firstFact = char.publicInfo[0] ?? `I'm the ${context.archetypeTitle}.`;

    return {
      replyText: isPolite
        ? `Appreciate a calm head in all this, ${context.askerName}. ${firstFact} Ask me about where I was, what I witnessed across the timelines, or who I distrust—and I'll tell you what I can.`
        : `Everyone in this place is watching their back, ${context.askerName}. ${firstFact} If you have a real question—about my alibi, another suspect, or a clue you've found—spit it out.`,
      emotionalState: pickEmotionalState(
        Math.max(0, char.stress + stressDelta),
        context.currentTrust + trustDelta,
        false,
      ),
      stressDelta,
      trustDelta,
      unlockedSecretIds: [],
      mentionedClueIds: [],
    };
  }

  async decideBotAction(
    character: CharacterProfile,
    availableLocationIds: string[],
  ): Promise<BotActionDecision> {
    const nextLocation =
      availableLocationIds[character.slotIndex % Math.max(availableLocationIds.length, 1)];
    return {
      action: nextLocation ? "explore_location" : "observe",
      targetId: nextLocation,
      reasoningSummary: `AI character ${character.name} continues patrolling the scene.`,
    };
  }
}

/**
 * Live Google Gemini AI Provider (activates when AI_PROVIDER=gemini and LLM_API_KEY is configured).
 * Strictly enforces server-side knowledge isolation: the mystery solution is NEVER sent to the LLM.
 */
export class GeminiAIProvider implements AIProvider {
  readonly mode: AIProviderMode = "gemini";
  private readonly fallback = new MockAIProvider();

  constructor(private readonly apiKey: string) {}

  async generateCharacterReply(context: CharacterTurnContext): Promise<CharacterTurnResult> {
    if (!this.apiKey) {
      return this.fallback.generateCharacterReply(context);
    }

    const secretId = context.character.knowledge.secrets[0]?.id ?? "secret-0";
    const allowSecretReveal =
      context.secretAlreadyRevealed ||
      context.character.stress >= 55 ||
      Boolean(context.presentedClueTitle);

    const systemInstruction = [
      `You are roleplaying "${context.character.name}", the ${context.archetypeTitle} in a dark investigative murder mystery.`,
      `Personality: ${context.character.personalityTraits.join(", ")}.`,
      `Speaking style: ${context.character.speakingStyle}`,
      `Background: ${context.character.backgroundStory}`,
      `Your alibi: ${context.alibiSummary}`,
      `Public info others know: ${context.character.publicInfo.join(" | ")}`,
      `Events ONLY you witnessed: ${context.witnessedEvents.map((e) => `[${e.eraLabel} ${e.timestampLabel}] ${e.title}: ${e.summary}`).join(" ; ")}`,
      `Your relationships & suspicions: ${context.relationships.map((r) => `${r.targetName} (${r.targetRole}, trust ${r.trust}): ${r.hiddenTension}`).join(" ; ")}`,
      `Recent conversation memory: ${context.character.memory.slice(-5).map((m) => m.summary).join(" | ") || "None yet"}`,
      `Your current stress: ${context.character.stress}/100. Trust toward ${context.askerName}: ${context.currentTrust}.`,
      allowSecretReveal
        ? `GATED SECRET (you MAY reveal this ONLY if the player's evidence or pressure genuinely corners you): "${context.privateSecretTitle}" — ${context.privateSecretSummary}`
        : `GATED SECRET (STRICTLY FORBIDDEN to reveal yet — deflect or evade if asked): [LOCKED]`,
      `CRITICAL RULES:`,
      `- You do NOT know who committed the crime unless your own secret explicitly states it. Never invent clues or locations not listed above.`,
      `- Reply concisely (2-4 sentences) in character.`,
      `- Return valid JSON with keys: replyText (string), emotionalState ("calm"|"guarded"|"evasive"|"rattled"|"defensive"), stressDelta (number -10..30), trustDelta (number -15..15), revealedSecret (boolean).`,
    ].join("\n");

    const userPrompt = context.presentedClueTitle
      ? `${context.askerName} presents evidence "${context.presentedClueTitle}" (${context.presentedClueSummary ?? ""}) and asks: "${context.playerMessage}"`
      : `${context.askerName} asks: "${context.playerMessage}"`;

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(this.apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemInstruction }] },
            contents: [{ role: "user", parts: [{ text: userPrompt }] }],
            generationConfig: {
              temperature: 0.7,
              responseMimeType: "application/json",
            },
          }),
        },
      );

      if (!response.ok) {
        throw new Error(`Gemini HTTP ${response.status}`);
      }

      const data = (await response.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
      };
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) throw new Error("Empty Gemini response");

      const parsed = JSON.parse(rawText) as {
        replyText?: string;
        emotionalState?: InterrogationEmotionalState;
        stressDelta?: number;
        trustDelta?: number;
        revealedSecret?: boolean;
      };

      const validStates: InterrogationEmotionalState[] = [
        "calm",
        "guarded",
        "evasive",
        "rattled",
        "defensive",
      ];
      const emotionalState = validStates.includes(parsed.emotionalState as InterrogationEmotionalState)
        ? (parsed.emotionalState as InterrogationEmotionalState)
        : "guarded";

      return {
        replyText: parsed.replyText?.trim() || "I have nothing further to say right now.",
        emotionalState,
        stressDelta: Math.max(-10, Math.min(30, Number(parsed.stressDelta) || 0)),
        trustDelta: Math.max(-15, Math.min(15, Number(parsed.trustDelta) || 0)),
        unlockedSecretIds: allowSecretReveal && parsed.revealedSecret ? [secretId] : [],
        mentionedClueIds: context.presentedClueIds,
      };
    } catch (err) {
      console.warn("[GeminiAIProvider] Falling back to MockAIProvider:", err);
      return this.fallback.generateCharacterReply(context);
    }
  }

  async decideBotAction(
    character: CharacterProfile,
    availableLocationIds: string[],
  ): Promise<BotActionDecision> {
    return this.fallback.decideBotAction(character, availableLocationIds);
  }
}

export function createAIProvider(mode: string | undefined): AIProvider {
  const normalized = (mode ?? "mock").toLowerCase();
  const apiKey = process.env.LLM_API_KEY ?? process.env.GEMINI_API_KEY ?? "";

  if (normalized === "gemini" && apiKey) {
    console.log("[AIProvider] Initialized live GeminiAIProvider (strict knowledge gating active).");
    return new GeminiAIProvider(apiKey);
  }

  if (normalized !== "mock") {
    console.warn(
      `[AIProvider] Mode "${normalized}" requested without API key. Using bounded cognitive MockAIProvider.`,
    );
  }
  return new MockAIProvider();
}
