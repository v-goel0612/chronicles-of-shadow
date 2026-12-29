import colyseus, { type Client, type Delayed } from "colyseus";
const { Room } = colyseus;
import {
  getDefaultTheme,
  getMysteryById,
  getThemeById,
  MAX_CHARACTER_SLOTS,
  ROOM_MESSAGES,
  type GameMode,
  type RoomSettings,
} from "@mystery/shared";
import { createAIProvider } from "../ai/AIProvider.js";
import { BotManager } from "../services/BotManager.js";
import { MysteryEngine } from "../services/MysteryEngine.js";
import { roomCodeService } from "../services/RoomCodeService.js";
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

export class MysteryRoom extends Room<MysteryRoomState> {
  private readonly botManager = new BotManager();
  private readonly mysteryEngine = new MysteryEngine();
  private readonly aiProvider = createAIProvider(process.env.AI_PROVIDER);
  private phaseTimer: Delayed | null = null;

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

    // Solo matches lock to 1 human + 7 AI characters immediately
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

    // Prefer an empty slot first; if all remaining seats are bots, let a joining human take a bot's seat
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

    // In Solo Mode, automatically fill the remaining 7 slots with AI characters on join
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
    if (!slot) return;

    const departingName = slot.displayName;

    if (!consented) {
      slot.connectionStatus = "disconnected";
      this.state.statusMessage = `${departingName} lost connection. Waiting ${RECONNECTION_WINDOW_SECONDS}s for reconnection...`;

      try {
        await this.allowReconnection(client, RECONNECTION_WINDOW_SECONDS);
        slot.connectionStatus = "connected";
        this.state.statusMessage = `${departingName} reconnected to the room.`;

        // If reconnecting mid-match, securely re-deliver their private dossier & public briefing
        if (this.state.phase !== "lobby") {
          const dossier = this.mysteryEngine.getPrivateDossierForSlot(slot.slotIndex);
          const briefing = this.mysteryEngine.getPublicBriefing();
          if (dossier) {
            client.send(ROOM_MESSAGES.PRIVATE_DOSSIER, dossier);
          }
          if (briefing) {
            client.send(ROOM_MESSAGES.PUBLIC_BRIEFING, briefing);
          }
        }
        return;
      } catch {
        // Reconnection window expired — fall through to clean removal
      }
    }

    const wasHost = slot.isHost;
    slot.controlType = "empty";
    slot.playerId = "";
    slot.displayName = "";
    slot.isHost = false;
    slot.isReady = false;
    slot.hasConfirmedDossier = false;
    slot.connectionStatus = "connected";

    if (wasHost) {
      this.promoteNextHost();
    }

    this.state.statusMessage = `${departingName} left the room.`;
  }

  onDispose(): void {
    this.clearPhaseTimer();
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

    this.onMessage(ROOM_MESSAGES.CLAIM_SLOT, (client, payload: { slotIndex: number }) => {
      if (this.state.phase !== "lobby") return;
      if (typeof payload?.slotIndex !== "number") return;
      const currentSlot = this.findSlotByPlayerId(client.sessionId);
      const targetSlot = this.state.slots[payload.slotIndex];
      if (!currentSlot || !targetSlot || currentSlot.slotIndex === targetSlot.slotIndex) return;
      if (targetSlot.controlType === "human") return;

      const wasTargetBot = targetSlot.controlType === "bot";

      // Move human into target slot
      targetSlot.controlType = "human";
      targetSlot.playerId = currentSlot.playerId;
      targetSlot.displayName = currentSlot.displayName;
      targetSlot.isHost = currentSlot.isHost;
      targetSlot.isReady = currentSlot.isReady;
      targetSlot.hasConfirmedDossier = false;
      targetSlot.connectionStatus = "connected";

      // Restore previous slot to empty (or bot if swapping with a bot)
      currentSlot.controlType = "empty";
      currentSlot.playerId = "";
      currentSlot.displayName = "";
      currentSlot.isHost = false;
      currentSlot.isReady = false;
      currentSlot.hasConfirmedDossier = false;
      currentSlot.connectionStatus = "connected";

      if (wasTargetBot) {
        this.botManager.toggleBotInSlot(this.state, currentSlot.slotIndex);
      }

      this.state.statusMessage = `${targetSlot.displayName} claimed ${targetSlot.archetypeTitle}.`;
    });

    this.onMessage(ROOM_MESSAGES.START_MATCH, (client) => {
      if (!this.isHost(client)) return;
      if (this.state.phase !== "lobby") return;

      // Always ensure all 8 roles are filled so every mystery relationship has an active character
      this.botManager.fillEmptySlotsWithBots(this.state);

      const activeSlots = [...this.state.slots].filter(
        (s): s is LobbySlotState => Boolean(s),
      );
      for (const slot of activeSlots) {
        slot.hasConfirmedDossier = slot.controlType === "bot";
      }

      const { caseInstanceId, publicBriefing } = this.mysteryEngine.startCaseSession({
        themeId: this.state.themeId,
        mysteryId: this.state.mysteryId,
        slots: activeSlots,
        allowHiddenAgendas: this.state.allowHiddenAgendas,
      });

      this.state.caseInstanceId = caseInstanceId;
      this.enterPhase("character_assignment", DOSSIER_PHASE_DURATION_MS);

      // Deliver each human's PRIVATE dossier exclusively over their individual socket
      for (const connectedClient of this.clients) {
        const slot = this.findSlotByPlayerId(connectedClient.sessionId);
        if (!slot) continue;
        const dossier = this.mysteryEngine.getPrivateDossierForSlot(slot.slotIndex);
        if (dossier) {
          connectedClient.send(ROOM_MESSAGES.PRIVATE_DOSSIER, dossier);
        }
      }

      // Broadcast the public, spoiler-free case briefing to the room
      this.broadcast(ROOM_MESSAGES.PUBLIC_BRIEFING, publicBriefing);

      const summary = this.mysteryEngine.getActiveSummary();
      if (summary) {
        console.log(
          `[MysteryRoom] Started ${summary.caseInstanceId} (${summary.mysteryTitle}, variant=${summary.variantId})`,
        );
      }
      this.state.statusMessage =
        "Classified dossiers distributed. Review your private role and confirm when ready.";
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
          "All investigators confirmed. Review the case briefing before exploration opens.";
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
          "Investigation Hub active. Interactive location search & timeline board activate in Phase 3.";
      }
    });

    this.onMessage(ROOM_MESSAGES.RETURN_TO_LOBBY, (client) => {
      if (!this.isHost(client)) return;
      this.clearPhaseTimer();
      this.mysteryEngine.reset();
      this.state.phase = "lobby";
      this.state.phaseEndsAt = 0;
      this.state.caseInstanceId = "";

      for (const slot of this.state.slots) {
        if (slot) slot.hasConfirmedDossier = false;
      }

      this.state.statusMessage = "Host returned the group to the briefing lobby.";
      this.broadcast(ROOM_MESSAGES.SYSTEM_NOTICE, {
        text: "Returned to the briefing lobby.",
      });
    });
  }

  private enterPhase(nextPhase: string, durationMs: number): void {
    this.clearPhaseTimer();
    this.state.phase = nextPhase;

    if (durationMs > 0) {
      this.state.phaseEndsAt = Date.now() + durationMs;
      this.phaseTimer = this.clock.setTimeout(() => {
        if (this.state.phase === "character_assignment") {
          this.enterPhase("introduction", INTRODUCTION_PHASE_DURATION_MS);
          this.state.statusMessage = "Dossier review timer ended. Entering Case Briefing.";
        } else if (this.state.phase === "introduction") {
          this.enterPhase("investigation", 0);
          this.state.statusMessage = "Case Briefing concluded. Investigation Hub opened.";
        }
      }, durationMs);
    } else {
      this.state.phaseEndsAt = 0;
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

  private sanitizeDisplayName(rawName?: string): string {
    const trimmed = (rawName ?? "").trim().replace(/\s+/g, " ");
    if (trimmed.length === 0) {
      return `Investigator ${Math.floor(100 + Math.random() * 899)}`;
    }
    return trimmed.slice(0, 24);
  }
}
