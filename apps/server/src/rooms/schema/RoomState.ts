import { ArraySchema, Schema, type } from "@colyseus/schema";

/**
 * Publicly synchronized representation of one of the 8 match character slots,
 * including live 3D world position, facing yaw, and locomotion flags.
 *
 * SECURITY RULE:
 * Never place private secrets, hidden personal objectives, discovered clue lists,
 * private notebooks, or mystery solutions on Colyseus Schema classes.
 */
export class LobbySlotState extends Schema {
  @type("number") slotIndex: number = 0;
  @type("string") controlType: string = "empty"; // "empty" | "human" | "bot"
  @type("string") playerId: string = "";
  @type("string") displayName: string = "";
  @type("boolean") isHost: boolean = false;
  @type("boolean") isReady: boolean = false;
  @type("boolean") hasConfirmedDossier: boolean = false;
  @type("string") connectionStatus: string = "connected"; // "connected" | "disconnected" | "ai"
  @type("string") archetypeId: string = "";
  @type("string") archetypeTitle: string = "";
  @type("string") archetypeCode: string = "";
  @type("string") accentColor: string = "#d99b43";

  // Synchronized 3D world avatar transform
  @type("number") posX: number = 0;
  @type("number") posY: number = 0;
  @type("number") posZ: number = 5.2;
  @type("number") rotY: number = Math.PI;
  @type("boolean") isMoving: boolean = false;
  @type("boolean") isSprinting: boolean = false;
  @type("boolean") isJumping: boolean = false;
}

/**
 * Authoritative public room state synced to all players in a MysteryRoom.
 */
export class MysteryRoomState extends Schema {
  @type("string") roomCode: string = "";
  @type("string") gameMode: string = "private"; // "solo" | "private" | "public"
  @type("string") phase: string = "lobby";
  @type("string") themeId: string = "the-forgotten-town";
  @type("string") mysteryId: string = "kestrel-clockwork-vanishing";
  @type("string") hostSessionId: string = "";
  @type("number") maxPlayers: number = 8;
  @type("boolean") autoFillBots: boolean = true;
  @type("number") botWaitSeconds: number = 30;
  @type("string") region: string = "global";
  @type("string") language: string = "en";
  @type("boolean") allowHiddenAgendas: boolean = true;
  @type("string") caseInstanceId: string = "";
  @type("number") phaseEndsAt: number = 0;
  @type("string") statusMessage: string = "Waiting for investigators to assemble.";

  // Shared physical 3D world states (never contain clue text or private secrets)
  @type("boolean") drawerOpen: boolean = false;
  @type("boolean") cellarDoorUnlocked: boolean = false;
  @type("boolean") cellarDoorOpen: boolean = false;

  @type([LobbySlotState]) slots = new ArraySchema<LobbySlotState>();
}
