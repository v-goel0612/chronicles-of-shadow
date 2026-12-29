import crypto from "node:crypto";
import type {
  CharacterProfile,
  DossierRelationshipView,
  MysteryBlueprint,
  PrivateDossierPayload,
  PublicCaseBriefing,
  SlotControlType,
} from "@mystery/shared";
import { getCaseTemplate } from "../mysteries/caseRegistry.js";
import type { ProceduralCaseVariant } from "../mysteries/types.js";
import type { LobbySlotState } from "../rooms/schema/RoomState.js";

export interface StartCaseSessionInput {
  themeId: string;
  mysteryId: string;
  slots: LobbySlotState[];
  allowHiddenAgendas: boolean;
  preselectedVariant?: ProceduralCaseVariant;
}

/**
 * Server-Authoritative Mystery & Timeline Engine (Phase 2).
 *
 * CRITICAL DESIGN PRINCIPLE:
 * The active MysteryBlueprint, selected ProceduralCaseVariant (culprit/accomplice),
 * and full per-character KnowledgePartitions live strictly inside this private
 * server class. They are NEVER placed into Colyseus RoomState and NEVER exposed
 * in full to any client or AI dialogue prompt.
 */
export class MysteryEngine {
  private caseInstanceId: string = "";
  private activeBlueprint: MysteryBlueprint | null = null;
  private activeVariant: ProceduralCaseVariant | null = null;
  private publicBriefing: PublicCaseBriefing | null = null;
  private readonly characterProfiles = new Map<number, CharacterProfile>();
  private readonly privateDossiers = new Map<number, PrivateDossierPayload>();

  selectRandomVariant(themeId: string, mysteryId: string): ProceduralCaseVariant {
    const template = getCaseTemplate(themeId, mysteryId);
    const variantIndex = Math.floor(Math.random() * template.variants.length);
    return template.variants[variantIndex] ?? template.variants[0];
  }

  startCaseSession(input: StartCaseSessionInput): {
    caseInstanceId: string;
    publicBriefing: PublicCaseBriefing;
  } {
    const template = getCaseTemplate(input.themeId, input.mysteryId);
    const variant =
      input.preselectedVariant ?? this.selectRandomVariant(input.themeId, input.mysteryId);

    this.caseInstanceId = `CASE-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
    this.activeVariant = variant;
    this.characterProfiles.clear();
    this.privateDossiers.clear();

    // Build slot lookup for resolving live player/bot names inside relationship tables
    const slotByIndex = new Map<number, LobbySlotState>();
    for (const slot of input.slots) {
      slotByIndex.set(slot.slotIndex, slot);
    }

    // Hydrate each of the 8 character profiles + private dossiers using the chosen variant
    for (const role of template.roles) {
      const slot = slotByIndex.get(role.slotIndex);
      if (!slot) continue;

      const override = variant.slotOverrides[role.slotIndex];
      const characterName = slot.displayName || slot.archetypeTitle;
      const alibiSummary = override?.alibiOverride ?? role.baseAlibi;
      const privateSecret = override?.secretOverride ?? role.baseSecret;
      const startingKnowledge = [
        ...role.baseKnowledge,
        ...(override?.extraKnowledge ?? []),
      ];
      const personalObjective = input.allowHiddenAgendas
        ? (override?.objectiveOverride ?? role.personalObjective)
        : null;

      const resolvedRelationships: DossierRelationshipView[] = role.relationships.map((rel) => {
        const targetSlot = slotByIndex.get(rel.targetSlotIndex);
        return {
          targetSlotIndex: rel.targetSlotIndex,
          targetName: targetSlot?.displayName || targetSlot?.archetypeTitle || `Slot ${rel.targetSlotIndex + 1}`,
          targetRole: targetSlot?.archetypeTitle || "Investigator",
          publicLabel: rel.publicLabel,
          hiddenTension: rel.hiddenTension,
          initialTrust: rel.initialTrust,
        };
      });

      const trustByCharacterId: Record<string, number> = {};
      for (const rel of resolvedRelationships) {
        trustByCharacterId[`char-slot-${rel.targetSlotIndex}`] = rel.initialTrust;
      }

      const characterId = `char-slot-${role.slotIndex}`;

      // Private server-side CharacterProfile (used by future Phase 4 AI characters)
      const profile: CharacterProfile = {
        id: characterId,
        slotIndex: role.slotIndex,
        archetypeId: role.archetypeId,
        name: characterName,
        controlledBy: slot.controlType === "human" ? "human" : "bot",
        personalityTraits: role.personalityTraits,
        speakingStyle: role.speakingStyle,
        backgroundStory: role.backgroundStory,
        publicInfo: role.publicInfo,
        relationships: resolvedRelationships.map((r) => ({
          targetCharacterId: `char-slot-${r.targetSlotIndex}`,
          publicLabel: r.publicLabel,
          hiddenTruth: r.hiddenTension,
          initialTrust: r.initialTrust,
        })),
        objectives: personalObjective
          ? [
              {
                id: personalObjective.id,
                title: personalObjective.title,
                description: personalObjective.description,
                isSecret: personalObjective.isSecret,
                status: "active",
              },
            ]
          : [],
        knowledge: {
          knownEventIds: startingKnowledge.map((k) => k.id),
          knownClueIds: [],
          partialBeliefs: [alibiSummary],
          secrets: [
            {
              id: privateSecret.id,
              summary: privateSecret.summary,
              unlockTriggerClueIds: [],
              minStressToReveal: 70,
              isRevealed: false,
            },
          ],
        },
        memory: [],
        trustByCharacterId,
        stress: role.slotIndex === variant.culpritSlotIndex ? 28 : 12,
      };

      this.characterProfiles.set(role.slotIndex, profile);

      // Private dossier payload sent ONLY to the human controlling this slot
      const dossier: PrivateDossierPayload = {
        caseInstanceId: this.caseInstanceId,
        characterId,
        slotIndex: role.slotIndex,
        archetypeId: slot.archetypeId,
        archetypeTitle: slot.archetypeTitle,
        archetypeCode: slot.archetypeCode,
        accentColor: slot.accentColor,
        characterName,
        personalityTraits: role.personalityTraits,
        speakingStyle: role.speakingStyle,
        backgroundStory: role.backgroundStory,
        publicInfo: role.publicInfo,
        alibiSummary,
        relationships: resolvedRelationships,
        privateSecret,
        startingKnowledge,
        personalObjective,
      };

      this.privateDossiers.set(role.slotIndex, dossier);
    }

    // Build authoritative server-only MysteryBlueprint (solution never leaves the server!)
    this.activeBlueprint = {
      id: template.mysteryId,
      themeId: template.themeId,
      title: template.title,
      version: "0.2.0",
      eras: template.eras,
      locations: template.locations.map((loc) => ({
        id: loc.id,
        name: loc.name,
        description: loc.description,
        isRestricted: loc.isRestricted,
      })),
      events: template.baseEvents,
      evidence: template.baseEvidence,
      variationSlots: [
        {
          id: "culprit-branch",
          description: "Selected culprit & accomplice timeline branch",
          allowedVariantIds: template.variants.map((v) => v.id),
        },
      ],
      solution: {
        culpritCharacterIds: [`char-slot-${variant.culpritSlotIndex}`],
        accompliceCharacterIds: [`char-slot-${variant.accompliceSlotIndex}`],
        motiveSummary: variant.motiveSummary,
        methodSummary: variant.methodSummary,
        coreTimelineEventIds: [],
        hiddenTwistSummary: variant.hiddenTwistSummary,
      },
      endings: template.endings,
    };

    // Build safe PublicCaseBriefing (zero secrets, zero culprit hints)
    this.publicBriefing = {
      caseInstanceId: this.caseInstanceId,
      themeId: template.themeId,
      mysteryId: template.mysteryId,
      title: template.title,
      settingName: template.settingName,
      tagline: template.tagline,
      incitingIncident: template.incitingIncident,
      subjectLabel: template.subjectLabel,
      subjectName: template.subjectName,
      subjectRole: template.subjectRole,
      lastSeenSummary: template.lastSeenSummary,
      publicFacts: template.publicFacts,
      eras: template.eras,
      locations: template.locations,
      cast: input.slots.map((slot) => {
        const role = template.roles.find((r) => r.slotIndex === slot.slotIndex);
        return {
          slotIndex: slot.slotIndex,
          characterName: slot.displayName || slot.archetypeTitle,
          archetypeTitle: slot.archetypeTitle,
          archetypeCode: slot.archetypeCode,
          accentColor: slot.accentColor,
          controlType: (slot.controlType as SlotControlType) || "bot",
          publicSummary: role?.publicInfo[0] ?? `Assigned as ${slot.archetypeTitle}.`,
        };
      }),
    };

    return {
      caseInstanceId: this.caseInstanceId,
      publicBriefing: this.publicBriefing,
    };
  }

  getPublicBriefing(): PublicCaseBriefing | null {
    return this.publicBriefing;
  }

  getPrivateDossierForSlot(slotIndex: number): PrivateDossierPayload | null {
    return this.privateDossiers.get(slotIndex) ?? null;
  }

  getActiveSummary(): {
    caseInstanceId: string;
    mysteryTitle: string;
    variantId: string;
    eraCount: number;
    castCount: number;
  } | null {
    if (!this.activeBlueprint || !this.activeVariant) return null;
    return {
      caseInstanceId: this.caseInstanceId,
      mysteryTitle: this.activeBlueprint.title,
      variantId: this.activeVariant.id,
      eraCount: this.activeBlueprint.eras.length,
      castCount: this.characterProfiles.size,
    };
  }

  reset(): void {
    this.caseInstanceId = "";
    this.activeBlueprint = null;
    this.activeVariant = null;
    this.publicBriefing = null;
    this.characterProfiles.clear();
    this.privateDossiers.clear();
  }
}
