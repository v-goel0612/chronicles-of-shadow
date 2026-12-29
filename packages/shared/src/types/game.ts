/**
 * Core multiplayer, room configuration, gameplay phase, and 3D world synchronization contracts.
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

export interface AvatarTransformPayload {
  x: number;
  y: number;
  z: number;
  rotY: number;
  isMoving: boolean;
  isSprinting: boolean;
  isJumping: boolean;
}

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
  // Synchronized 3D world avatar transform
  posX: number;
  posY: number;
  posZ: number;
  rotY: number;
  isMoving: boolean;
  isSprinting: boolean;
  isJumping: boolean;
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
 * Server-authoritative clue unlocked ONLY for players who discovered it
 * in the 3D environment or had another player deliberately share it with them.
 */
export type WorldClueVisualType = "ledger" | "watch" | "cassette" | "photo";

export interface WorldCluePayload {
  id: string;
  title: string;
  category: "document" | "physical" | "recording" | "photograph";
  eraLabel: string;
  timestampLabel: string;
  locationName: string;
  summary: string;
  detailedContent: string;
  visualType: WorldClueVisualType;
  grantsCellarKey?: boolean;
  sharedByName?: string;
  isNewDiscovery?: boolean;
}

export interface WorldFeedbackPayload {
  kind: "locked" | "unlocked" | "info" | "shared";
  message: string;
}

export type InterrogationEmotionalState =
  | "calm"
  | "guarded"
  | "evasive"
  | "rattled"
  | "defensive";

export interface InterrogationTurnMessage {
  id: string;
  speaker: "player" | "character";
  speakerName: string;
  text: string;
  presentedClueTitle?: string;
  emotionalState?: InterrogationEmotionalState;
  timestampIso: string;
}

export interface InterrogationSessionPayload {
  targetSlotIndex: number;
  characterName: string;
  archetypeTitle: string;
  archetypeCode: string;
  accentColor: string;
  emotionalState: InterrogationEmotionalState;
  trustScore: number;
  stressLevel: number;
  secretRevealed: boolean;
  history: InterrogationTurnMessage[];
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
  // Stage 3B: Live 3D multiplayer & server-controlled clue discovery
  MOVE_AVATAR: "world:move_avatar",
  INSPECT_OBJECT: "world:inspect_object",
  INTERACT_DOOR: "world:interact_door",
  SHARE_CLUE: "world:share_clue",
  CLUE_DISCOVERED: "world:clue_discovered",
  WORLD_FEEDBACK: "world:interact_feedback",
  // Stage 4: 3D AI Character Interrogation
  OPEN_INTERROGATION: "ai:open_interrogation",
  ASK_CHARACTER: "ai:ask_character",
  CLOSE_INTERROGATION: "ai:close_interrogation",
  INTERROGATION_STATE: "ai:interrogation_state",
  // Private per-player notebook sync for reconnect recovery
  SAVE_NOTEBOOK: "notebook:save",
  RESTORE_NOTEBOOK: "notebook:restore",
  SYSTEM_NOTICE: "room:system_notice",
} as const;
