import { Client, type Room } from "colyseus.js";
import {
  ROOM_MESSAGES,
  type AvatarTransformPayload,
  type ConnectionStatus,
  type GameMode,
  type LobbySlotView,
  type MatchPhase,
  type MatchRegion,
  type RoomSettings,
  type SlotControlType,
} from "@mystery/shared";

const WS_URL = import.meta.env.VITE_SERVER_WS_URL ?? "ws://localhost:2567";
const HTTP_URL = import.meta.env.VITE_SERVER_HTTP_URL ?? "http://localhost:2567";

export interface RoomSnapshot {
  roomId: string;
  sessionId: string;
  roomCode: string;
  gameMode: GameMode;
  phase: MatchPhase;
  themeId: string;
  mysteryId: string;
  hostSessionId: string;
  maxPlayers: number;
  autoFillBots: boolean;
  botWaitSeconds: number;
  region: MatchRegion;
  language: string;
  allowHiddenAgendas: boolean;
  caseInstanceId: string;
  phaseEndsAt: number;
  statusMessage: string;
  drawerOpen: boolean;
  cellarDoorUnlocked: boolean;
  cellarDoorOpen: boolean;
  slots: LobbySlotView[];
}

export interface ServerHealthStatus {
  online: boolean;
  activeRooms: number;
  aiProvider: string;
}

interface RawSlotSchema {
  slotIndex: number;
  controlType: string;
  playerId: string;
  displayName: string;
  isHost: boolean;
  isReady: boolean;
  hasConfirmedDossier: boolean;
  connectionStatus: string;
  archetypeId: string;
  archetypeTitle: string;
  archetypeCode: string;
  accentColor: string;
  posX: number;
  posY: number;
  posZ: number;
  rotY: number;
  isMoving: boolean;
  isSprinting: boolean;
  isJumping: boolean;
}

interface RawRoomSchema {
  roomCode: string;
  gameMode: string;
  phase: string;
  themeId: string;
  mysteryId: string;
  hostSessionId: string;
  maxPlayers: number;
  autoFillBots: boolean;
  botWaitSeconds: number;
  region: string;
  language: string;
  allowHiddenAgendas: boolean;
  caseInstanceId: string;
  phaseEndsAt: number;
  statusMessage: string;
  drawerOpen: boolean;
  cellarDoorUnlocked: boolean;
  cellarDoorOpen: boolean;
  slots: Iterable<RawSlotSchema>;
}

export function extractRoomSnapshot(room: Room<RawRoomSchema>): RoomSnapshot {
  const s = room.state;
  const slots: LobbySlotView[] = [];

  if (s?.slots) {
    for (const raw of s.slots) {
      slots.push({
        slotIndex: raw.slotIndex,
        controlType: (raw.controlType as SlotControlType) || "empty",
        playerId: raw.playerId ?? "",
        displayName: raw.displayName ?? "",
        isHost: Boolean(raw.isHost),
        isReady: Boolean(raw.isReady),
        hasConfirmedDossier: Boolean(raw.hasConfirmedDossier),
        connectionStatus: (raw.connectionStatus as ConnectionStatus) || "connected",
        archetypeId: raw.archetypeId ?? "",
        archetypeTitle: raw.archetypeTitle ?? "",
        archetypeCode: raw.archetypeCode ?? "",
        accentColor: raw.accentColor || "#d99b43",
        posX: typeof raw.posX === "number" ? raw.posX : 0,
        posY: typeof raw.posY === "number" ? raw.posY : 0,
        posZ: typeof raw.posZ === "number" ? raw.posZ : 5.2,
        rotY: typeof raw.rotY === "number" ? raw.rotY : Math.PI,
        isMoving: Boolean(raw.isMoving),
        isSprinting: Boolean(raw.isSprinting),
        isJumping: Boolean(raw.isJumping),
      });
    }
  }

  return {
    roomId: room.roomId,
    sessionId: room.sessionId,
    roomCode: s?.roomCode ?? "",
    gameMode: (s?.gameMode as GameMode) || "private",
    phase: (s?.phase as MatchPhase) || "lobby",
    themeId: s?.themeId || "the-forgotten-town",
    mysteryId: s?.mysteryId || "kestrel-clockwork-vanishing",
    hostSessionId: s?.hostSessionId ?? "",
    maxPlayers: s?.maxPlayers ?? 8,
    autoFillBots: Boolean(s?.autoFillBots),
    botWaitSeconds: s?.botWaitSeconds ?? 30,
    region: (s?.region as MatchRegion) || "global",
    language: s?.language || "en",
    allowHiddenAgendas: Boolean(s?.allowHiddenAgendas),
    caseInstanceId: s?.caseInstanceId ?? "",
    phaseEndsAt: s?.phaseEndsAt ?? 0,
    statusMessage: s?.statusMessage ?? "",
    drawerOpen: Boolean(s?.drawerOpen),
    cellarDoorUnlocked: Boolean(s?.cellarDoorUnlocked),
    cellarDoorOpen: Boolean(s?.cellarDoorOpen),
    slots,
  };
}

class MultiplayerClientService {
  private readonly client = new Client(WS_URL);
  private activeRoom: Room<RawRoomSchema> | null = null;

  async checkServerHealth(): Promise<ServerHealthStatus> {
    try {
      const response = await fetch(`${HTTP_URL}/api/health`);
      if (!response.ok) {
        return { online: false, activeRooms: 0, aiProvider: "unknown" };
      }
      const data = (await response.json()) as { activeRooms?: number; aiProvider?: string };
      return {
        online: true,
        activeRooms: data.activeRooms ?? 0,
        aiProvider: data.aiProvider ?? "mock",
      };
    } catch {
      return { online: false, activeRooms: 0, aiProvider: "offline" };
    }
  }

  async createRoom(
    displayName: string,
    settings: Partial<RoomSettings>,
  ): Promise<Room<RawRoomSchema>> {
    await this.leaveRoom();
    const room = await this.client.create<RawRoomSchema>("mystery_room", {
      displayName,
      settings,
    });
    this.activeRoom = room;
    return room;
  }

  async joinRoomByCode(displayName: string, rawCode: string): Promise<Room<RawRoomSchema>> {
    const cleanCode = rawCode.trim().toUpperCase();
    if (cleanCode.length !== 6) {
      throw new Error("Room codes must be exactly 6 characters.");
    }

    const resolveRes = await fetch(`${HTTP_URL}/api/rooms/resolve/${encodeURIComponent(cleanCode)}`);
    if (!resolveRes.ok) {
      const errBody = (await resolveRes.json().catch(() => ({}))) as { error?: string };
      throw new Error(errBody.error ?? `Room "${cleanCode}" was not found.`);
    }

    const { roomId } = (await resolveRes.json()) as { roomId: string };
    await this.leaveRoom();
    const room = await this.client.joinById<RawRoomSchema>(roomId, { displayName });
    this.activeRoom = room;
    return room;
  }

  async leaveRoom(): Promise<void> {
    if (this.activeRoom) {
      try {
        await this.activeRoom.leave(true);
      } catch {
        // Ignore leave errors on already closed sockets
      }
      this.activeRoom = null;
    }
  }

  updateSettings(settings: Partial<RoomSettings>): void {
    this.activeRoom?.send(ROOM_MESSAGES.UPDATE_SETTINGS, settings);
  }

  toggleReady(): void {
    this.activeRoom?.send(ROOM_MESSAGES.TOGGLE_READY);
  }

  toggleBotSlot(slotIndex: number): void {
    this.activeRoom?.send(ROOM_MESSAGES.TOGGLE_BOT_SLOT, { slotIndex });
  }

  fillAllBots(): void {
    this.activeRoom?.send(ROOM_MESSAGES.FILL_ALL_BOTS);
  }

  clearAllBots(): void {
    this.activeRoom?.send(ROOM_MESSAGES.CLEAR_ALL_BOTS);
  }

  claimSlot(slotIndex: number): void {
    this.activeRoom?.send(ROOM_MESSAGES.CLAIM_SLOT, { slotIndex });
  }

  startMatch(): void {
    this.activeRoom?.send(ROOM_MESSAGES.START_MATCH);
  }

  confirmDossier(): void {
    this.activeRoom?.send(ROOM_MESSAGES.CONFIRM_DOSSIER);
  }

  advancePhase(): void {
    this.activeRoom?.send(ROOM_MESSAGES.ADVANCE_PHASE);
  }

  returnToLobby(): void {
    this.activeRoom?.send(ROOM_MESSAGES.RETURN_TO_LOBBY);
  }

  sendAvatarTransform(transform: AvatarTransformPayload): void {
    this.activeRoom?.send(ROOM_MESSAGES.MOVE_AVATAR, transform);
  }

  inspectObject(clueId: string): void {
    this.activeRoom?.send(ROOM_MESSAGES.INSPECT_OBJECT, { clueId });
  }

  interactDoor(doorId: string): void {
    this.activeRoom?.send(ROOM_MESSAGES.INTERACT_DOOR, { doorId });
  }

  shareClue(clueId: string): void {
    this.activeRoom?.send(ROOM_MESSAGES.SHARE_CLUE, { clueId });
  }

  saveNotebookBackup(notebookData: unknown): void {
    this.activeRoom?.send(ROOM_MESSAGES.SAVE_NOTEBOOK, notebookData);
  }

  openInterrogation(targetSlotIndex: number): void {
    this.activeRoom?.send(ROOM_MESSAGES.OPEN_INTERROGATION, { targetSlotIndex });
  }

  askCharacter(targetSlotIndex: number, question: string, presentedClueId?: string): void {
    this.activeRoom?.send(ROOM_MESSAGES.ASK_CHARACTER, {
      targetSlotIndex,
      question,
      presentedClueId,
    });
  }

  closeInterrogation(): void {
    this.activeRoom?.send(ROOM_MESSAGES.CLOSE_INTERROGATION);
  }
}

export const multiplayerClient = new MultiplayerClientService();
