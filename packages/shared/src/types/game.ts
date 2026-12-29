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
  hasConfirmedDossier: boolean;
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
 * Private character dossier delivered exclusively to ONE player over their socket.
 * Never broadcast in Colyseus RoomState.
 */
export interface DossierRelationshipView {
  targetSlotIndex: number;
  targetName: string;
  targetRole: string;
  publicLabel: string;
  hiddenTension: string;
  initialTrust: number;
}

export interface DossierSecretView {
  id: string;
  title: string;
  summary: string;
  cautionNote: string;
}

export interface DossierStartingKnowledgeItem {
  id: string;
  eraLabel: string;
  timestampLabel: string;
  title: string;
  summary: string;
}

export interface DossierObjectiveView {
  id: string;
  title: string;
  description: string;
  isSecret: boolean;
}

export interface PrivateDossierPayload {
  caseInstanceId: string;
  characterId: string;
  slotIndex: number;
  archetypeId: string;
  archetypeTitle: string;
  archetypeCode: string;
  accentColor: string;
  characterName: string;
  personalityTraits: string[];
  speakingStyle: string;
  backgroundStory: string;
  publicInfo: string[];
  alibiSummary: string;
  relationships: DossierRelationshipView[];
  privateSecret: DossierSecretView;
  startingKnowledge: DossierStartingKnowledgeItem[];
  personalObjective: DossierObjectiveView | null;
}

/**
 * Public case briefing shared with all investigators once a match starts.
 * Contains zero culprit spoilers and zero private character secrets.
 */
export interface PublicBriefingLocation {
  id: string;
  name: string;
  eraLabel: string;
  description: string;
  isRestricted: boolean;
  unlockHint?: string;
}

export interface PublicBriefingCastMember {
  slotIndex: number;
  characterName: string;
  archetypeTitle: string;
  archetypeCode: string;
  accentColor: string;
  controlType: SlotControlType;
  publicSummary: string;
}

export interface PublicCaseBriefing {
  caseInstanceId: string;
  themeId: string;
  mysteryId: string;
  title: string;
  settingName: string;
  tagline: string;
  incitingIncident: string;
  subjectLabel: string;
  subjectName: string;
  subjectRole: string;
  lastSeenSummary: string;
  publicFacts: string[];
  eras: {
    id: string;
    label: string;
    order: number;
    description: string;
  }[];
  locations: PublicBriefingLocation[];
  cast: PublicBriefingCastMember[];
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
  CONFIRM_DOSSIER: "match:confirm_dossier",
  ADVANCE_PHASE: "match:advance_phase",
  RETURN_TO_LOBBY: "match:return_to_lobby",
  PRIVATE_DOSSIER: "match:private_dossier",
  PUBLIC_BRIEFING: "match:public_briefing",
  SYSTEM_NOTICE: "room:system_notice",
} as const;
