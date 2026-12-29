import {
  getDefaultTheme,
  getThemeById,
  MAX_CHARACTER_SLOTS,
  type CharacterArchetype,
  type CharacterProfile,
  type ThemeDefinition,
} from "@mystery/shared";
import { LobbySlotState, type MysteryRoomState } from "../rooms/schema/RoomState.js";

/**
 * Manages AI bot slot assignment in the lobby and prepares isolated
 * server-side CharacterProfile objects for upcoming gameplay phases.
 */
export class BotManager {
  /**
   * Ensures the room always has exactly 8 slots mapped to the selected theme's archetypes.
   */
  initializeSlotsForTheme(state: MysteryRoomState, themeId: string): ThemeDefinition {
    const theme = getThemeById(themeId) ?? getDefaultTheme();

    if (state.slots.length === 0) {
      for (let i = 0; i < MAX_CHARACTER_SLOTS; i++) {
        const slot = new LobbySlotState();
        slot.slotIndex = i;
        this.applyArchetypeToSlot(slot, theme.archetypes[i]);
        state.slots.push(slot);
      }
    } else {
      for (let i = 0; i < MAX_CHARACTER_SLOTS; i++) {
        const slot = state.slots[i];
        const archetype = theme.archetypes[i];
        if (!slot || !archetype) continue;
        this.applyArchetypeToSlot(slot, archetype);
        // Keep AI bot names aligned with the active theme when the host switches themes
        if (slot.controlType === "bot") {
          slot.displayName = archetype.defaultBotName;
        }
      }
    }

    return theme;
  }

  toggleBotInSlot(state: MysteryRoomState, slotIndex: number): boolean {
    const slot = state.slots[slotIndex];
    if (!slot || slot.controlType === "human") {
      return false;
    }

    const theme = getThemeById(state.themeId) ?? getDefaultTheme();
    const archetype = theme.archetypes[slotIndex];

    if (slot.controlType === "empty") {
      this.assignBotToSlot(slot, archetype);
    } else {
      this.clearSlotToEmpty(slot);
    }
    return true;
  }

  fillEmptySlotsWithBots(state: MysteryRoomState): number {
    const theme = getThemeById(state.themeId) ?? getDefaultTheme();
    let addedCount = 0;

    for (let i = 0; i < state.slots.length; i++) {
      const slot = state.slots[i];
      if (slot && slot.controlType === "empty") {
        this.assignBotToSlot(slot, theme.archetypes[i]);
        addedCount++;
      }
    }

    return addedCount;
  }

  clearAllBots(state: MysteryRoomState): number {
    let removedCount = 0;
    for (let i = 0; i < state.slots.length; i++) {
      const slot = state.slots[i];
      if (slot && slot.controlType === "bot") {
        this.clearSlotToEmpty(slot);
        removedCount++;
      }
    }
    return removedCount;
  }

  /**
   * Architecture scaffold for Phase 2 & Phase 4:
   * Hydrates a server-only CharacterProfile whose KnowledgePartition strictly excludes
   * the mystery solution.
   */
  createPrivateCharacterStub(slot: LobbySlotState): CharacterProfile {
    return {
      id: `char-slot-${slot.slotIndex}`,
      slotIndex: slot.slotIndex,
      archetypeId: slot.archetypeId,
      name: slot.displayName || slot.archetypeTitle,
      controlledBy: slot.controlType === "human" ? "human" : "bot",
      personalityTraits: ["observant", "guarded"],
      speakingStyle: "Measured and cautious under pressure.",
      backgroundStory: `Assigned as ${slot.archetypeTitle}. Full procedural backstory activates in Phase 2.`,
      publicInfo: [`Role: ${slot.archetypeTitle}`],
      relationships: [],
      objectives: [
        {
          id: `obj-slot-${slot.slotIndex}`,
          title: "Uncover the Chronology",
          description: "Piece together the true sequence of events without exposing your own secret.",
          isSecret: true,
          status: "active",
        },
      ],
      knowledge: {
        knownEventIds: [],
        knownClueIds: [],
        partialBeliefs: [],
        secrets: [],
      },
      memory: [],
      trustByCharacterId: {},
      stress: 10,
    };
  }

  private assignBotToSlot(slot: LobbySlotState, archetype?: CharacterArchetype): void {
    slot.controlType = "bot";
    slot.playerId = `bot-${slot.slotIndex}`;
    slot.displayName = archetype?.defaultBotName ?? `AI Suspect ${slot.slotIndex + 1}`;
    slot.isHost = false;
    slot.isReady = true;
    slot.connectionStatus = "ai";
  }

  private clearSlotToEmpty(slot: LobbySlotState): void {
    slot.controlType = "empty";
    slot.playerId = "";
    slot.displayName = "";
    slot.isHost = false;
    slot.isReady = false;
    slot.connectionStatus = "connected";
  }

  private applyArchetypeToSlot(slot: LobbySlotState, archetype?: CharacterArchetype): void {
    if (!archetype) return;
    slot.archetypeId = archetype.id;
    slot.archetypeTitle = archetype.title;
    slot.archetypeCode = archetype.code;
    slot.accentColor = archetype.accentColor;
  }
}
