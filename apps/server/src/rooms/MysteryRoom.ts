import colyseus, { type Client, type Delayed } from "colyseus";
const { Room } = colyseus;
import {
  getDefaultTheme,
  getMysteryById,
  getThemeById,
  MAX_CHARACTER_SLOTS,
  ROOM_MESSAGES,
  type AvatarTransformPayload,
  type GameMode,
  type RoomSettings,
} from "@mystery/shared";
import { createAIProvider } from "../ai/AIProvider.js";
import { BotManager } from "../services/BotManager.js";
import { MysteryEngine } from "../services/MysteryEngine.js";
import { roomCodeService } from "../services/RoomCodeService.js";
import { WorldInvestigationService } from "../services/WorldInvestigationService.js";
import { MysteryRoomState, type LobbySlotState } from "./schema/RoomState.js";

interface CreateRoomOptions {
  displayName?: string;
  settings?: Partial<RoomSettings>;
}

interface JoinRoomOptions {
  displayName?: string;
}

const RECONNECTION_WINDOW_SECONDS = 30;
const DOSSIER_PHASE_DURATION_MS = 90_000;
const INTRODUCTION_PHASE_DURATION_MS = 60_000;
const BOT_TICK_INTERVAL_MS = 120;

export class MysteryRoom extends Room<MysteryRoomState> {
  private readonly botManager = new BotManager();
  private readonly mysteryEngine = new MysteryEngine();
  private readonly worldService = new WorldInvestigationService();
  private readonly aiProvider = createAIProvider(process.env.AI_PROVIDER);

  private phaseTimer: Delayed | null = null;
  private botSimulationInterval: Delayed | null = null;
  private readonly activeInterrogationByClient = new Map<string, number>();

  onCreate(options: CreateRoomOptions): void {
    this.maxClients = MAX_CHARACTER_SLOTS;

    const state = new MysteryRoomState();
    const incomingSettings = options.settings ?? {};

    const selectedTheme = getThemeById(incomingSettings.themeId ?? "") ?? getDefaultTheme();
    const selectedMystery =
      getMysteryById(selectedTheme.id, incomingSettings.mysteryId ?? "") ??
      selectedTheme.mysteries[0];

    const mode: GameMode =
      incomingSettings.gameMode === "solo" || incomingSettings.gameMode === "public"
        ? incomingSettings.gameMode
        : "private";

    state.roomCode = roomCodeService.generateAndRegister(this.roomId);
    state.gameMode = mode;
    state.phase = "lobby";
    state.themeId = selectedTheme.id;
    state.mysteryId = selectedMystery.id;
    state.maxPlayers = Math.min(
      MAX_CHARACTER_SLOTS,
      Math.max(1, incomingSettings.maxPlayers ?? MAX_CHARACTER_SLOTS),
    );
    state.autoFillBots = incomingSettings.autoFillBots ?? true;
    state.botWaitSeconds = incomingSettings.botWaitSeconds ?? 30;
    state.region = incomingSettings.region ?? "global";
    state.language = incomingSettings.language ?? "en";
    state.allowHiddenAgendas = incomingSettings.allowHiddenAgendas ?? true;

    this.botManager.initializeSlotsForTheme(state, selectedTheme.id);

    if (mode === "solo") {
      this.maxClients = 1;
      state.maxPlayers = 1;
      state.autoFillBots = true;
      state.statusMessage = "Solo dossier prepared. 7 AI suspects ready in the roster.";
    }

    this.setState(state);
    this.setMetadata({
      roomCode: state.roomCode,
      gameMode: state.gameMode,
      themeId: state.themeId,
      region: state.region,
      language: state.language,
    });

    this.registerMessageHandlers();
    console.log(
      `[MysteryRoom] Created room ${this.roomId} (code=${state.roomCode}, mode=${state.gameMode}, ai=${this.aiProvider.mode})`,
    );
  }

  onJoin(client: Client, options: JoinRoomOptions): void {
    if (this.state.phase !== "lobby") {
      client.leave(4001, "This investigation is already in progress.");
      return;
    }

    const cleanName = this.sanitizeDisplayName(options.displayName);

    let targetSlot = this.findFirstSlot("empty");
    if (!targetSlot) {
      targetSlot = this.findFirstSlot("bot");
    }

    if (!targetSlot) {
      client.leave(4000, "All 8 character slots are occupied by human players.");
      return;
    }

    const isFirstHuman = this.state.hostSessionId === "";

    targetSlot.controlType = "human";
    targetSlot.playerId = client.sessionId;
    targetSlot.displayName = cleanName;
    targetSlot.isHost = isFirstHuman;
    targetSlot.isReady = isFirstHuman;
    targetSlot.hasConfirmedDossier = false;
    targetSlot.connectionStatus = "connected";

    if (isFirstHuman) {
      this.state.hostSessionId = client.sessionId;
    }

    if (this.state.gameMode === "solo") {
      this.botManager.fillEmptySlotsWithBots(this.state);
    }

    this.state.statusMessage = `${cleanName} joined as ${targetSlot.archetypeTitle}.`;
    this.broadcast(ROOM_MESSAGES.SYSTEM_NOTICE, {
      text: `${cleanName} entered the briefing room.`,
    });
  }

  async onLeave(client: Client, consented: boolean): Promise<void> {
    const slot = this.findSlotByPlayerId(client.sessionId);
    this.releaseInterrogationForClient(client.sessionId);
    if (!slot) return;

    const departingName = slot.displayName;

    if (!consented) {
      slot.connectionStatus = "disconnected";
      slot.isMoving = false;
      this.state.statusMessage = `${departingName} lost connection. Waiting ${RECONNECTION_WINDOW_SECONDS}s for reconnection...`;

      try {
        await this.allowReconnection(client, RECONNECTION_WINDOW_SECONDS);
        slot.connectionStatus = "connected";
        this.state.statusMessage = `${departingName} reconnected to the room.`;

        // Re-deliver private dossier, public briefing, personally discovered clues & private notebook
        if (this.state.phase !== "lobby") {
          const dossier = this.mysteryEngine.getPrivateDossierForSlot(slot.slotIndex);
          const briefing = this.mysteryEngine.getPublicBriefing();
          if (dossier) client.send(ROOM_MESSAGES.PRIVATE_DOSSIER, dossier);
          if (briefing) client.send(ROOM_MESSAGES.PUBLIC_BRIEFING, briefing);

          for (const clue of this.worldService.getDiscoveredPayloadsForSlot(slot.slotIndex)) {
            client.send(ROOM_MESSAGES.CLUE_DISCOVERED, clue);
          }

          const savedNotebook = this.worldService.getPrivateNotebook(slot.slotIndex);
          if (savedNotebook) {
            client.send(ROOM_MESSAGES.RESTORE_NOTEBOOK, savedNotebook);
          }
        }
        return;
      } catch {
        // Reconnection window expired
      }
    }

    const wasHost = slot.isHost;
    slot.controlType = "empty";
    slot.playerId = "";
    slot.displayName = "";
    slot.isHost = false;
    slot.isReady = false;
    slot.hasConfirmedDossier = false;
    slot.isMoving = false;
    slot.connectionStatus = "connected";

    if (wasHost) {
      this.promoteNextHost();
    }

    this.state.statusMessage = `${departingName} left the room.`;
  }

  onDispose(): void {
    this.clearPhaseTimer();
    this.stopBotSimulation();
    roomCodeService.unregisterRoom(this.roomId);
    console.log(`[MysteryRoom] Disposed room ${this.roomId}`);
  }

  private registerMessageHandlers(): void {
    this.onMessage(ROOM_MESSAGES.UPDATE_SETTINGS, (client, payload: Partial<RoomSettings>) => {
      if (!this.isHost(client) || this.state.phase !== "lobby") return;

      if (payload.themeId) {
        const nextTheme = getThemeById(payload.themeId);
        if (nextTheme) {
          this.state.themeId = nextTheme.id;
          const matchingMystery =
            getMysteryById(nextTheme.id, payload.mysteryId ?? this.state.mysteryId) ??
            nextTheme.mysteries[0];
          this.state.mysteryId = matchingMystery.id;
          this.botManager.initializeSlotsForTheme(this.state, nextTheme.id);
        }
      } else if (payload.mysteryId) {
        const validMystery = getMysteryById(this.state.themeId, payload.mysteryId);
        if (validMystery) {
          this.state.mysteryId = validMystery.id;
        }
      }

      if (typeof payload.autoFillBots === "boolean") {
        this.state.autoFillBots = payload.autoFillBots;
      }
      if (typeof payload.allowHiddenAgendas === "boolean") {
        this.state.allowHiddenAgendas = payload.allowHiddenAgendas;
      }
      if (typeof payload.maxPlayers === "number" && this.state.gameMode !== "solo") {
        const clamped = Math.min(MAX_CHARACTER_SLOTS, Math.max(1, Math.floor(payload.maxPlayers)));
        this.state.maxPlayers = clamped;
        this.maxClients = clamped;
      }
      if (payload.region) {
        this.state.region = payload.region;
      }
      if (payload.language) {
        this.state.language = payload.language;
      }

      this.state.statusMessage = "Host updated match configuration.";
    });

    this.onMessage(ROOM_MESSAGES.TOGGLE_READY, (client) => {
      if (this.state.phase !== "lobby") return;
      const slot = this.findSlotByPlayerId(client.sessionId);
      if (!slot) return;
      slot.isReady = !slot.isReady;
    });

    this.onMessage(ROOM_MESSAGES.TOGGLE_BOT_SLOT, (client, payload: { slotIndex: number }) => {
      if (!this.isHost(client) || this.state.phase !== "lobby") return;
      if (typeof payload?.slotIndex !== "number") return;
      this.botManager.toggleBotInSlot(this.state, payload.slotIndex);
    });

    this.onMessage(ROOM_MESSAGES.FILL_ALL_BOTS, (client) => {
      if (!this.isHost(client) || this.state.phase !== "lobby") return;
      const added = this.botManager.fillEmptySlotsWithBots(this.state);
      this.state.statusMessage =
        added > 0
          ? `Assigned ${added} AI character${added === 1 ? "" : "s"} to empty slots.`
          : "All 8 character slots are already filled.";
    });

    this.onMessage(ROOM_MESSAGES.CLEAR_ALL_BOTS, (client) => {
      if (!this.isHost(client) || this.state.phase !== "lobby") return;
      if (this.state.gameMode === "solo") return;
      const removed = this.botManager.clearAllBots(this.state);
      this.state.statusMessage = `Cleared ${removed} AI bot slot${removed === 1 ? "" : "s"}.`;
    });

    this.onMessage(ROOM_MESSAGES.START_MATCH, (client) => {
      if (!this.isHost(client) || this.state.phase !== "lobby") return;

      // Fill any empty seats with AI bots so all 8 roles are populated
      this.botManager.fillEmptySlotsWithBots(this.state);

      // Select the procedural case variant first so we know which role slot is the culprit
      const selectedVariant = this.mysteryEngine.selectRandomVariant(
        this.state.themeId,
        this.state.mysteryId,
      );

      // Randomly assign roles to all players & bots (never manually chosen in lobby).
      // In non-solo multiplayer rooms, guarantee one of the human players gets the culprit role.
      this.assignRandomRoles(selectedVariant.culpritSlotIndex);

      const activeSlots = [...this.state.slots].filter(
        (s): s is LobbySlotState => s !== undefined,
      );
      for (const slot of activeSlots) {
        slot.hasConfirmedDossier = slot.controlType === "bot";
      }

      this.worldService.initializeWorldPositions(this.state);

      const { caseInstanceId, publicBriefing } = this.mysteryEngine.startCaseSession({
        themeId: this.state.themeId,
        mysteryId: this.state.mysteryId,
        slots: activeSlots,
        allowHiddenAgendas: this.state.allowHiddenAgendas,
        preselectedVariant: selectedVariant,
      });

      this.state.caseInstanceId = caseInstanceId;
      this.enterPhase("character_assignment", DOSSIER_PHASE_DURATION_MS);

      for (const connectedClient of this.clients) {
        const slot = this.findSlotByPlayerId(connectedClient.sessionId);
        if (!slot) continue;
        const dossier = this.mysteryEngine.getPrivateDossierForSlot(slot.slotIndex);
        if (dossier) {
          connectedClient.send(ROOM_MESSAGES.PRIVATE_DOSSIER, dossier);
        }
      }

      this.broadcast(ROOM_MESSAGES.PUBLIC_BRIEFING, publicBriefing);

      const summary = this.mysteryEngine.getActiveSummary();
      if (summary) {
        const culpritSlot = this.state.slots[selectedVariant.culpritSlotIndex];
        console.log(
          `[MysteryRoom] Started ${summary.caseInstanceId} (${summary.mysteryTitle}, variant=${summary.variantId}, culpritControl=${culpritSlot?.controlType ?? "unknown"})`,
        );
      }
      this.state.statusMessage =
        "Random roles assigned and classified dossiers distributed. Review your private role and confirm when ready.";
    });

    this.onMessage(ROOM_MESSAGES.CONFIRM_DOSSIER, (client) => {
      if (this.state.phase !== "character_assignment") return;
      const slot = this.findSlotByPlayerId(client.sessionId);
      if (!slot || slot.hasConfirmedDossier) return;

      slot.hasConfirmedDossier = true;
      this.broadcast(ROOM_MESSAGES.SYSTEM_NOTICE, {
        text: `${slot.displayName} confirmed their classified dossier.`,
      });

      const allHumansConfirmed = [...this.state.slots]
        .filter((s): s is LobbySlotState => s !== undefined && s.controlType === "human")
        .every((s) => s.hasConfirmedDossier);

      if (allHumansConfirmed) {
        this.enterPhase("introduction", INTRODUCTION_PHASE_DURATION_MS);
        this.state.statusMessage =
          "All investigators confirmed. Review the case briefing before entering the 3D scene.";
      }
    });

    this.onMessage(ROOM_MESSAGES.ADVANCE_PHASE, (client) => {
      if (!this.isHost(client)) return;

      if (this.state.phase === "character_assignment") {
        this.enterPhase("introduction", INTRODUCTION_PHASE_DURATION_MS);
        this.state.statusMessage = "Host opened the Case Briefing.";
      } else if (this.state.phase === "introduction") {
        this.enterPhase("investigation", 0);
        this.state.statusMessage =
          "3D Investigation active! Explore the house, discover private clues, and watch suspects roam.";
      }
    });

    this.onMessage(ROOM_MESSAGES.RETURN_TO_LOBBY, (client) => {
      if (!this.isHost(client)) return;
      this.clearPhaseTimer();
      this.stopBotSimulation();
      this.activeInterrogationByClient.clear();
      this.mysteryEngine.reset();
      this.worldService.reset();

      this.state.phase = "lobby";
      this.state.phaseEndsAt = 0;
      this.state.caseInstanceId = "";
      this.state.drawerOpen = false;
      this.state.cellarDoorUnlocked = false;
      this.state.cellarDoorOpen = false;

      for (const slot of this.state.slots) {
        if (slot) {
          slot.hasConfirmedDossier = false;
          slot.isMoving = false;
        }
      }

      this.state.statusMessage = "Host returned the group to the briefing lobby.";
      this.broadcast(ROOM_MESSAGES.SYSTEM_NOTICE, {
        text: "Returned to the briefing lobby.",
      });
    });

    // =========================================================================
    // Stage 3B: Live 3D Avatar Transforms & Server-Authoritative Clues
    // =========================================================================

    this.onMessage(ROOM_MESSAGES.MOVE_AVATAR, (client, payload: AvatarTransformPayload) => {
      if (this.state.phase !== "investigation") return;
      const slot = this.findSlotByPlayerId(client.sessionId);
      if (!slot || !payload) return;

      // Clamp coordinates safely within interior house bounds (-7.5 .. +7.5)
      slot.posX = Math.max(-7.5, Math.min(7.5, Number(payload.x) || 0));
      slot.posY = Math.max(0, Math.min(4.0, Number(payload.y) || 0));
      slot.posZ = Math.max(-7.5, Math.min(7.5, Number(payload.z) || 0));
      slot.rotY = Number(payload.rotY) || 0;
      slot.isMoving = Boolean(payload.isMoving);
      slot.isSprinting = Boolean(payload.isSprinting);
      slot.isJumping = Boolean(payload.isJumping);
    });

    this.onMessage(ROOM_MESSAGES.INSPECT_OBJECT, (client, payload: { clueId?: string }) => {
      if (this.state.phase !== "investigation" || !payload?.clueId) return;
      const slot = this.findSlotByPlayerId(client.sessionId);
      if (!slot) return;

      const result = this.worldService.attemptInspectClue(slot, payload.clueId, this.state);
      if (!result.ok) {
        client.send(ROOM_MESSAGES.WORLD_FEEDBACK, {
          kind: "info",
          message: result.reason,
        });
        return;
      }

      // Send clue details EXCLUSIVELY to the player who physically inspected it
      client.send(ROOM_MESSAGES.CLUE_DISCOVERED, result.payload);
    });

    this.onMessage(ROOM_MESSAGES.INTERACT_DOOR, (client, payload: { doorId?: string }) => {
      if (this.state.phase !== "investigation" || !payload?.doorId) return;
      const slot = this.findSlotByPlayerId(client.sessionId);
      if (!slot) return;

      const feedback = this.worldService.attemptInteractDoor(slot, payload.doorId, this.state);
      if (feedback.kind === "unlocked") {
        this.broadcast(ROOM_MESSAGES.WORLD_FEEDBACK, feedback);
      } else {
        client.send(ROOM_MESSAGES.WORLD_FEEDBACK, feedback);
      }
    });

    this.onMessage(ROOM_MESSAGES.SHARE_CLUE, (client, payload: { clueId?: string }) => {
      if (this.state.phase !== "investigation" || !payload?.clueId) return;
      const senderSlot = this.findSlotByPlayerId(client.sessionId);
      if (!senderSlot) return;

      const otherHumanClients = this.clients.filter((c) => c.sessionId !== client.sessionId);
      const recipientSlotIndices = otherHumanClients
        .map((c) => this.findSlotByPlayerId(c.sessionId)?.slotIndex)
        .filter((idx): idx is number => idx !== undefined);

      const sharedPayload = this.worldService.shareDiscoveredClue(
        senderSlot,
        payload.clueId,
        recipientSlotIndices,
      );

      if (!sharedPayload) {
        client.send(ROOM_MESSAGES.WORLD_FEEDBACK, {
          kind: "info",
          message: "You can only share clues you have discovered.",
        });
        return;
      }

      for (const recipient of otherHumanClients) {
        recipient.send(ROOM_MESSAGES.CLUE_DISCOVERED, sharedPayload);
        recipient.send(ROOM_MESSAGES.WORLD_FEEDBACK, {
          kind: "shared",
          message: `${senderSlot.displayName} shared evidence with you: ${sharedPayload.title}`,
        });
      }

      client.send(ROOM_MESSAGES.WORLD_FEEDBACK, {
        kind: "shared",
        message:
          otherHumanClients.length > 0
            ? `Shared "${sharedPayload.title}" with ${otherHumanClients.length} investigator(s).`
            : `Marked "${sharedPayload.title}" shared (no other human investigators in room).`,
      });
    });

    this.onMessage(ROOM_MESSAGES.SAVE_NOTEBOOK, (client, notebookData: unknown) => {
      const slot = this.findSlotByPlayerId(client.sessionId);
      if (!slot || !notebookData || typeof notebookData !== "object") return;
      // Stored strictly per-slot in server memory for reconnect recovery (never broadcast!)
      this.worldService.savePrivateNotebook(slot.slotIndex, notebookData);
    });

    // =========================================================================
    // Stage 4: 3D AI Character Interrogation (Strict Knowledge Partitioning)
    // =========================================================================

    this.onMessage(ROOM_MESSAGES.OPEN_INTERROGATION, (client, payload: { targetSlotIndex?: number }) => {
      if (this.state.phase !== "investigation") return;
      if (typeof payload?.targetSlotIndex !== "number") return;

      const askerSlot = this.findSlotByPlayerId(client.sessionId);
      const targetSlot = this.state.slots[payload.targetSlotIndex];
      if (!askerSlot || !targetSlot || targetSlot.controlType !== "bot") return;

      const dist = Math.hypot(askerSlot.posX - targetSlot.posX, askerSlot.posZ - targetSlot.posZ);
      if (dist > 4.6) {
        client.send(ROOM_MESSAGES.WORLD_FEEDBACK, {
          kind: "info",
          message: `Move closer to question ${targetSlot.displayName}.`,
        });
        return;
      }

      this.releaseInterrogationForClient(client.sessionId);
      this.activeInterrogationByClient.set(client.sessionId, targetSlot.slotIndex);
      this.worldService.pauseBotForInterrogation(targetSlot, askerSlot.posX, askerSlot.posZ);

      const session = this.mysteryEngine.getInterrogationSession(
        targetSlot.slotIndex,
        askerSlot.slotIndex,
      );
      if (session) {
        client.send(ROOM_MESSAGES.INTERROGATION_STATE, session);
      }
    });

    this.onMessage(
      ROOM_MESSAGES.ASK_CHARACTER,
      async (
        client,
        payload: { targetSlotIndex?: number; question?: string; presentedClueId?: string },
      ) => {
        if (this.state.phase !== "investigation") return;
        if (typeof payload?.targetSlotIndex !== "number") return;

        const cleanQuestion = (payload.question ?? "").trim().slice(0, 280);
        if (!cleanQuestion) return;

        const askerSlot = this.findSlotByPlayerId(client.sessionId);
        const targetSlot = this.state.slots[payload.targetSlotIndex];
        if (!askerSlot || !targetSlot || targetSlot.controlType !== "bot") return;

        // Verify the player actually discovered any clue they attempt to present
        const ownedClue = payload.presentedClueId
          ? this.worldService.getOwnedCluePayload(askerSlot.slotIndex, payload.presentedClueId)
          : null;

        const context = this.mysteryEngine.buildInterrogationContext({
          targetSlotIndex: targetSlot.slotIndex,
          askerSlotIndex: askerSlot.slotIndex,
          askerName: askerSlot.displayName,
          playerMessage: cleanQuestion,
          currentPhase: this.state.phase,
          presentedClueId: ownedClue?.id,
          presentedClueTitle: ownedClue?.title,
          presentedClueSummary: ownedClue?.summary,
        });
        if (!context) return;

        const result = await this.aiProvider.generateCharacterReply(context);
        const updatedSession = this.mysteryEngine.recordInterrogationTurn({
          targetSlotIndex: targetSlot.slotIndex,
          askerSlotIndex: askerSlot.slotIndex,
          askerName: askerSlot.displayName,
          playerMessage: cleanQuestion,
          presentedClueTitle: ownedClue?.title,
          result,
        });

        if (updatedSession) {
          client.send(ROOM_MESSAGES.INTERROGATION_STATE, updatedSession);
        }
      },
    );

    this.onMessage(ROOM_MESSAGES.CLOSE_INTERROGATION, (client) => {
      this.releaseInterrogationForClient(client.sessionId);
    });
  }

  private releaseInterrogationForClient(sessionId: string): void {
    const botSlotIdx = this.activeInterrogationByClient.get(sessionId);
    if (botSlotIdx === undefined) return;
    this.activeInterrogationByClient.delete(sessionId);

    // Only resume roaming if no other human player is currently questioning the same bot
    const stillQuestionedByOther = [...this.activeInterrogationByClient.values()].includes(
      botSlotIdx,
    );
    if (!stillQuestionedByOther) {
      this.worldService.resumeBotAfterInterrogation(botSlotIdx);
    }
  }

  private enterPhase(nextPhase: string, durationMs: number): void {
    this.clearPhaseTimer();
    this.state.phase = nextPhase;

    if (nextPhase === "investigation") {
      this.startBotSimulation();
    } else {
      this.stopBotSimulation();
    }

    if (durationMs > 0) {
      this.state.phaseEndsAt = Date.now() + durationMs;
      this.phaseTimer = this.clock.setTimeout(() => {
        if (this.state.phase === "character_assignment") {
          this.enterPhase("introduction", INTRODUCTION_PHASE_DURATION_MS);
          this.state.statusMessage = "Dossier review timer ended. Entering Case Briefing.";
        } else if (this.state.phase === "introduction") {
          this.enterPhase("investigation", 0);
          this.state.statusMessage = "Case Briefing concluded. 3D Investigation active.";
        }
      }, durationMs);
    } else {
      this.state.phaseEndsAt = 0;
    }
  }

  private startBotSimulation(): void {
    this.stopBotSimulation();
    this.botSimulationInterval = this.clock.setInterval(() => {
      if (this.state.phase !== "investigation") return;
      this.worldService.stepAiBots(this.state, BOT_TICK_INTERVAL_MS / 1000);
    }, BOT_TICK_INTERVAL_MS);
  }

  private stopBotSimulation(): void {
    if (this.botSimulationInterval) {
      this.botSimulationInterval.clear();
      this.botSimulationInterval = null;
    }
  }

  private clearPhaseTimer(): void {
    if (this.phaseTimer) {
      this.phaseTimer.clear();
      this.phaseTimer = null;
    }
  }

  private isHost(client: Client): boolean {
    return client.sessionId === this.state.hostSessionId;
  }

  private findFirstSlot(controlType: "empty" | "bot" | "human"): LobbySlotState | undefined {
    for (let i = 0; i < this.state.slots.length; i++) {
      const slot = this.state.slots[i];
      if (slot && slot.controlType === controlType) {
        return slot;
      }
    }
    return undefined;
  }

  private findSlotByPlayerId(sessionId: string): LobbySlotState | undefined {
    for (let i = 0; i < this.state.slots.length; i++) {
      const slot = this.state.slots[i];
      if (slot && slot.controlType === "human" && slot.playerId === sessionId) {
        return slot;
      }
    }
    return undefined;
  }

  private promoteNextHost(): void {
    const nextHuman = this.findFirstSlot("human");
    if (nextHuman) {
      nextHuman.isHost = true;
      nextHuman.isReady = true;
      this.state.hostSessionId = nextHuman.playerId;
      this.broadcast(ROOM_MESSAGES.SYSTEM_NOTICE, {
        text: `${nextHuman.displayName} is now the room host.`,
      });
    } else {
      this.state.hostSessionId = "";
    }
  }

  /**
   * Randomly shuffles all 8 occupants (humans + AI bots) across the 8 character role slots.
   *
   * Rule:
   * - In non-solo multiplayer matches (`gameMode !== "solo"`), one randomly chosen human player
   *   is guaranteed to be placed into `culpritSlotIndex` so the culprit is always a real player
   *   rather than an AI bot filler.
   * - In Solo Investigation (`gameMode === "solo"`), all 8 occupants shuffle freely without
   *   forcing the human player to be the culprit.
   */
  private assignRandomRoles(culpritSlotIndex: number): void {
    const theme = getThemeById(this.state.themeId) ?? getDefaultTheme();

    interface OccupantSnapshot {
      controlType: "human" | "bot";
      playerId: string;
      displayName: string;
      isHost: boolean;
      isReady: boolean;
      connectionStatus: string;
    }

    const occupants: OccupantSnapshot[] = [];
    for (const slot of this.state.slots) {
      if (!slot || slot.controlType === "empty") continue;
      occupants.push({
        controlType: slot.controlType === "human" ? "human" : "bot",
        playerId: slot.playerId,
        displayName: slot.displayName,
        isHost: slot.isHost,
        isReady: slot.isReady,
        connectionStatus: slot.connectionStatus,
      });
    }

    const shuffle = <T,>(arr: T[]): T[] => {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };

    const assignmentBySlot = new Map<number, OccupantSnapshot>();
    const allSlotIndices = [0, 1, 2, 3, 4, 5, 6, 7];
    const humans = occupants.filter((o) => o.controlType === "human");
    const bots = occupants.filter((o) => o.controlType === "bot");

    const enforceHumanCulprit = this.state.gameMode !== "solo" && humans.length > 0;
    const isSoloWithBots = this.state.gameMode === "solo" && bots.length > 0;

    if (enforceHumanCulprit && culpritSlotIndex >= 0 && culpritSlotIndex < MAX_CHARACTER_SLOTS) {
      // Multiplayer rule: guarantee one randomly chosen human player gets the culprit role
      const chosenHuman = humans[Math.floor(Math.random() * humans.length)];
      assignmentBySlot.set(culpritSlotIndex, chosenHuman);

      const remainingOccupants = shuffle(occupants.filter((o) => o !== chosenHuman));
      const remainingSlots = allSlotIndices.filter((idx) => idx !== culpritSlotIndex);

      remainingSlots.forEach((slotIdx, i) => {
        const occ = remainingOccupants[i];
        if (occ) assignmentBySlot.set(slotIdx, occ);
      });
    } else if (isSoloWithBots && culpritSlotIndex >= 0 && culpritSlotIndex < MAX_CHARACTER_SLOTS) {
      // Solo Investigation: keep an AI bot as the culprit so the solo player investigates the mystery,
      // while randomly assigning the human to one of the other 7 roles
      const chosenBot = bots[Math.floor(Math.random() * bots.length)];
      assignmentBySlot.set(culpritSlotIndex, chosenBot);

      const remainingOccupants = shuffle(occupants.filter((o) => o !== chosenBot));
      const remainingSlots = allSlotIndices.filter((idx) => idx !== culpritSlotIndex);

      remainingSlots.forEach((slotIdx, i) => {
        const occ = remainingOccupants[i];
        if (occ) assignmentBySlot.set(slotIdx, occ);
      });
    } else {
      const shuffled = shuffle(occupants);
      allSlotIndices.forEach((slotIdx, i) => {
        const occ = shuffled[i];
        if (occ) assignmentBySlot.set(slotIdx, occ);
      });
    }

    // Write final random role assignments back onto the 8 Colyseus slots
    for (let i = 0; i < this.state.slots.length; i++) {
      const slot = this.state.slots[i];
      const occ = assignmentBySlot.get(i);
      const archetype = theme.archetypes[i];
      if (!slot || !occ) continue;

      slot.controlType = occ.controlType;
      slot.playerId = occ.controlType === "bot" ? `bot-${i}` : occ.playerId;
      slot.displayName =
        occ.controlType === "bot"
          ? (archetype?.defaultBotName ?? `AI Suspect ${i + 1}`)
          : occ.displayName;
      slot.isHost = occ.isHost;
      slot.isReady = occ.isReady;
      slot.connectionStatus = occ.connectionStatus;
    }
  }

  private sanitizeDisplayName(rawName?: string): string {
    const trimmed = (rawName ?? "").trim().replace(/\s+/g, " ");
    if (trimmed.length === 0) {
      return `Investigator ${Math.floor(100 + Math.random() * 899)}`;
    }
    return trimmed.slice(0, 24);
  }
}
