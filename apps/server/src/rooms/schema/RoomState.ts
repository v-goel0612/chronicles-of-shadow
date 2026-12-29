import { ArraySchema, Schema, type } from "@colyseus/schema";

/**
 * Publicly synchronized representation of one of the 8 match character slots.
 *
 * SECURITY RULE:
 * Never place private secrets, hidden personal objectives, or mystery solutions
 * on Colyseus Schema classes, because Colyseus broadcasts Schema state to every
 * connected client in the room.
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
  @type([LobbySlotState]) slots = new ArraySchema<LobbySlotState>();
}
