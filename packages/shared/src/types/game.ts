/**
 * Core multiplayer, room configuration, and gameplay phase contracts.
 * Shared between the Colyseus server and React web client.
 */

export const MAX_CHARACTER_SLOTS = 8;
export const MIN_HUMAN_PLAYERS = 1;

export type GameMode = "solo" | "private" | "public";

export type MatchRegion = "global" | "na" | "eu" | "asia" | "sa" | "oce";

export type MatchPhase =
  | "lobby"
  | "character_assignment"
  | "introduction"
  | "mystery_begins"
  | "investigation"
  | "interrogation"
  | "timeline_reconstruction"
  | "final_discussion"
  | "accusation_voting"
  | "solution_reveal"
  | "scoring_ending";

export type SlotControlType = "empty" | "human" | "bot";

export type ConnectionStatus = "connected" | "disconnected" | "ai";

export interface LobbySlotView {
  slotIndex: number;
  controlType: SlotControlType;
  playerId: string;
  displayName: string;
  isHost: boolean;
  isReady: boolean;
  connectionStatus: ConnectionStatus;
  archetypeId: string;
  archetypeTitle: string;
  archetypeCode: string;
  accentColor: string;
}

export interface RoomSettings {
  gameMode: GameMode;
  themeId: string;
  mysteryId: string;
  maxPlayers: number;
  autoFillBots: boolean;
  botWaitSeconds: number;
  region: MatchRegion;
  language: string;
  allowHiddenAgendas: boolean;
}

export interface CreateRoomPayload {
  displayName: string;
  settings: Partial<RoomSettings>;
}

export interface JoinRoomPayload {
  displayName: string;
  roomCode: string;
}

/**
 * Strongly-typed message names exchanged between client and Colyseus MysteryRoom.
 */
export const ROOM_MESSAGES = {
  UPDATE_SETTINGS: "lobby:update_settings",
  TOGGLE_READY: "lobby:toggle_ready",
  TOGGLE_BOT_SLOT: "lobby:toggle_bot_slot",
  FILL_ALL_BOTS: "lobby:fill_all_bots",
  CLEAR_ALL_BOTS: "lobby:clear_all_bots",
  CLAIM_SLOT: "lobby:claim_slot",
  START_MATCH: "lobby:start_match",
  SYSTEM_NOTICE: "room:system_notice",
} as const;
