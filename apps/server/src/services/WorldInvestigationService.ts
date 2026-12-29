import type { WorldCluePayload, WorldClueVisualType } from "@mystery/shared";
import type { LobbySlotState, MysteryRoomState } from "../rooms/schema/RoomState.js";

interface ServerWorldClue {
  id: string;
  title: string;
  category: "document" | "physical" | "recording" | "photograph";
  eraLabel: string;
  timestampLabel: string;
  locationName: string;
  position: [number, number, number];
  interactRadius: number;
  summary: string;
  detailedContent: string;
  visualType: WorldClueVisualType;
  requiresDoorOpen?: boolean;
  grantsKeyItem?: boolean;
  opensContainer?: boolean;
}

interface BotNavigationState {
  targetIndex: number;
  pauseRemainingSec: number;
}

const RESTRICTED_DOOR_X = 2.8;
const RESTRICTED_DOOR_Z = -4.1;

/** Clean non-overlapping spawn points for all 8 slots. */
const SPAWN_POINTS: [number, number][] = [
  [-2.4, 5.4],
  [-0.8, 5.8],
  [0.8, 5.8],
  [2.4, 5.4],
  [-3.8, 4.6],
  [3.8, 4.6],
  [-2.8, 3.6],
  [2.8, 3.6],
];

/** Walkable interior waypoints validated against both 3D environments' layouts. */
const MAIN_ROOM_WAYPOINTS: [number, number][] = [
  [-4.4, 4.4],
  [-2.4, 5.0],
  [2.4, 5.0],
  [4.5, 2.2],
  [4.6, -0.5],
  [2.8, -2.3],
  [-0.2, -0.4],
  [-2.2, -0.6],
  [-4.6, -0.8],
  [-4.6, 2.2],
];

const RESTRICTED_ROOM_WAYPOINT: [number, number] = [2.8, -5.0];

const FORGOTTEN_TOWN_CLUES: ServerWorldClue[] = [
  {
    id: "clue-1986-ledger",
    title: "Torn 1986 Quarry Ledger",
    category: "document",
    eraLabel: "1986",
    timestampLabel: "Nov 04, 1986 · 23:10",
    locationName: "Archivist Study Desk",
    position: [-2.4, 1.05, -2.5],
    interactRadius: 2.3,
    summary:
      "Page 44 was cleanly torn out—leaving a faint pencil impression mentioning a hidden desk drawer and the year 2052.",
    detailedContent:
      "MUNICIPAL QUARRY REGISTRY (1986) — PAGE 43/44:\n\n\"Following tonight's acoustic tremor inside Limestone Tunnel 04, the Council voted 4–0 to bolt the outer grille. Deputy Lindholm protested the sealing order.\"\n\n[Page 44 is ripped out. Graphite rubbing reveals faint margin handwriting]:\n\"Cellar key hidden in right desk drawer. If the bell rings again in 2019, check the 2052 watch.\"",
    visualType: "ledger",
  },
  {
    id: "clue-2052-watch",
    title: "Brass Pocket Watch ('2052') & Cellar Key",
    category: "physical",
    eraLabel: "2052",
    timestampLabel: "Engraved: Nov 04, 2052",
    locationName: "Hidden Study Desk Drawer",
    position: [-1.15, 0.78, -2.15],
    interactRadius: 2.3,
    summary:
      "Inside the sliding desk drawer sits a warm brass pocket watch engraved 'Nov 04, 2052' alongside a heavy iron Cellar Vault Key.",
    detailedContent:
      "PHYSICAL ARTIFACT — DOUBLE-ESCAPEMENT POCKET WATCH:\n\nThe brass casing is worn smooth as if carried for decades, yet its inner cover bears Arthur Kemp's future serial die and the crisp engraving: 'NOV 04, 2052 — DO NOT LET THE SIREN STOP.'\n\nResting beside the watch is an iron key tagged 'CELLAR ARCHIVE ALCOVE'. You pocket the key — the locked cellar door on the north wall can now be opened.",
    visualType: "watch",
    grantsKeyItem: true,
    opensContainer: true,
  },
  {
    id: "clue-photo-1986",
    title: "1986 Quarry Survey Photograph",
    category: "photograph",
    eraLabel: "1986",
    timestampLabel: "Oct 29, 1986",
    locationName: "Study East Wall",
    position: [5.4, 1.8, -0.5],
    interactRadius: 2.6,
    summary:
      "A sepia photograph of four Kestrel Hollow elders standing outside Tunnel 04—one figure holds the exact same lantern recovered tonight.",
    detailedContent:
      "FRAMED ARCHIVE PHOTOGRAPH (OCT 29, 1986):\n\nFour town representatives stand before the freshly poured concrete frame of Cavern Gate 04. Handwritten on the back in faded blue ink:\n\"Signed Non-Disclosure Covenant — Brandt, Vance, Kemp, Lindholm. No excavations beyond marker 12.\"",
    visualType: "photo",
  },
  {
    id: "clue-cassette-tape",
    title: "Blackout Microcassette Recording",
    category: "recording",
    eraLabel: "2019",
    timestampLabel: "Nov 04, 2019 · 21:57",
    locationName: "Locked Cellar Archive Alcove",
    position: [2.8, 1.0, -6.1],
    interactRadius: 2.5,
    summary:
      "An audio recording captured 60 seconds before the storm blackout—proving the incident was deliberately staged before Gate 04 was sealed.",
    detailedContent:
      "AUDIO TRANSCRIPT — MICROCASSETTE TAPE #04 (21:57):\n\n[Low metallic groan followed by hushed footsteps]\nVOICE A: \"Forty seconds until the lights drop. Did you pull Page 44?\"\nVOICE B: \"Yes—and Lukas won't talk once the seal holds. Leave the 2052 watch outside Gate 04 so the town blames the 33-year curse.\"\n[Loud electrical relay snap — recording cuts to static.]",
    visualType: "cassette",
    requiresDoorOpen: true,
  },
];

const LOCKDOWN_WORLD_CLUES: ServerWorldClue[] = [
  {
    id: "clue-ll-badge-log",
    title: "Wing Zero Biometric Access Printout",
    category: "document",
    eraLabel: "Hour +06",
    timestampLabel: "Hour +06 · 00:04",
    locationName: "Security Dispatch Console",
    position: [-2.4, 1.05, -2.5],
    interactRadius: 2.3,
    summary:
      "Shows Dr. Yoon's keycard swiping OUT of Wing Zero during the blackout—yet the terminal logged a remote backdoor script 9 seconds earlier.",
    detailedContent:
      "MERIDIAN BIOMETRIC AUDIT LOG — TERMINAL #02:\n\n00:01:12 — BREAKER PANEL 2 SHORT DETECTED (MANUAL BRIDGE)\n00:03:51 — ROOT SPOOF SCRIPT EXECUTED FROM SUB-LEVEL RELAY\n00:04:00 — CARD #01 (DR. YOON) SWIPE-OUT REGISTERED\n\n[Handwritten security note taped to margin]:\n\"Master Override Keycard moved to Chemistry Containment Locker (Right Drawer) before lockdown.\"",
    visualType: "ledger",
  },
  {
    id: "clue-ll-master-card",
    title: "Master Override Keycard & Vial Case",
    category: "physical",
    eraLabel: "Day -14",
    timestampLabel: "Day -14 · 19:45",
    locationName: "Chemistry Containment Locker",
    position: [-1.15, 0.78, -2.15],
    interactRadius: 2.3,
    summary:
      "Inside the containment locker sits an empty Strain M-07 vial tray beside the missing Master Override Keycard for Wing Zero's blast door.",
    detailedContent:
      "RESTRICTED CONTAINMENT LOCKER CONTENTS:\n\n1. Cryo-Rack C tray missing Vial #07 (Strain M-07) — seal broken fourteen days prior to lockdown.\n2. Steel-rimmed MASTER OVERRIDE KEYCARD (Clearance Level 5).\n\nYou clip the Master Keycard to your belt — the motorized steel blast door into Biosafety Wing Zero can now be unlocked.",
    visualType: "watch",
    grantsKeyItem: true,
    opensContainer: true,
  },
  {
    id: "clue-ll-cctv-still",
    title: "Corrupted Hallway C CCTV Frame",
    category: "photograph",
    eraLabel: "Hour +06",
    timestampLabel: "Hour +06 · 00:11",
    locationName: "East Corridor Security Monitor",
    position: [5.4, 1.8, -0.5],
    interactRadius: 2.6,
    summary:
      "A recovered frame captured two seconds before emergency lights returned: two figures exchanging an encrypted drive outside Wing Zero.",
    detailedContent:
      "CCTV RECOVERY FRAME — CAM 04 (HALLWAY C):\n\nTimestamp 00:11:48 (Backup battery flicker). Two blurred silhouettes stand beside the Wing Zero airlock keypad. One figure hands over a blinking metallic sample drive while the other pockets a security keycard.\n\nTen seconds of subsequent footage were manually purged from the dispatch drive.",
    visualType: "photo",
  },
  {
    id: "clue-ll-sample-drive",
    title: "Strain M-07 Blackbox Radio Recorder",
    category: "recording",
    eraLabel: "Hour +06",
    timestampLabel: "Hour +06 · 00:09",
    locationName: "Sealed Cleanroom Wing Zero",
    position: [2.8, 1.0, -6.1],
    interactRadius: 2.5,
    summary:
      "An unencrypted Channel 4 transmission captured inside Wing Zero proving the quarantine lockdown was triggered five minutes early to trap Dr. Yoon.",
    detailedContent:
      "AUDIO TRANSCRIPT — EMERGENCY CHANNEL 4 BLACKBOX (00:09):\n\n[Hiss of biosafety intake dampers cycling on backup battery]\nVOICE A: \"Cleanroom Wing Zero is sealed. Did the spoof script clear her exit log?\"\nVOICE B: \"Done. Trigger the steel shutters across the east corridor now—nobody leaves Meridian with the immunity drive.\"\n[Heavy metallic blast-door lock engages.]",
    visualType: "cassette",
    requiresDoorOpen: true,
  },
];

/**
 * Server-Authoritative 3D World Investigation Manager (Dual-Theme: Forgotten Town & Last Lockdown).
 */
export class WorldInvestigationService {
  private activeThemeId: string = "the-forgotten-town";
  private readonly discoveredBySlot = new Map<number, Set<string>>();
  private readonly keysBySlot = new Map<number, Set<string>>();
  private readonly botNavBySlot = new Map<number, BotNavigationState>();
  private readonly pausedBotSlots = new Set<number>();
  private readonly privateNotebooksBySlot = new Map<number, unknown>();

  private getActiveClueSet(): ServerWorldClue[] {
    return this.activeThemeId === "the-last-lockdown"
      ? LOCKDOWN_WORLD_CLUES
      : FORGOTTEN_TOWN_CLUES;
  }

  initializeWorldPositions(state: MysteryRoomState): void {
    this.activeThemeId = state.themeId;
    this.discoveredBySlot.clear();
    this.keysBySlot.clear();
    this.botNavBySlot.clear();
    this.pausedBotSlots.clear();

    state.drawerOpen = false;
    state.cellarDoorUnlocked = false;
    state.cellarDoorOpen = false;

    for (const slot of state.slots) {
      if (!slot) continue;
      const [spawnX, spawnZ] = SPAWN_POINTS[slot.slotIndex % SPAWN_POINTS.length];
      slot.posX = spawnX;
      slot.posY = 0;
      slot.posZ = spawnZ;
      slot.rotY = Math.PI;
      slot.isMoving = false;
      slot.isSprinting = false;
      slot.isJumping = false;

      if (slot.controlType === "bot") {
        this.botNavBySlot.set(slot.slotIndex, {
          targetIndex: (slot.slotIndex * 2) % MAIN_ROOM_WAYPOINTS.length,
          pauseRemainingSec: 1.5 + (slot.slotIndex % 4) * 1.1,
        });
      }
    }
  }

  stepAiBots(state: MysteryRoomState, dtSec: number): void {
    const waypoints = state.cellarDoorOpen
      ? [...MAIN_ROOM_WAYPOINTS, RESTRICTED_ROOM_WAYPOINT]
      : MAIN_ROOM_WAYPOINTS;

    const botSpeed = 1.85;

    for (const slot of state.slots) {
      if (!slot || slot.controlType !== "bot") continue;

      if (this.pausedBotSlots.has(slot.slotIndex)) {
        slot.isMoving = false;
        slot.isSprinting = false;
        continue;
      }

      let nav = this.botNavBySlot.get(slot.slotIndex);
      if (!nav) {
        nav = {
          targetIndex: slot.slotIndex % waypoints.length,
          pauseRemainingSec: 2,
        };
        this.botNavBySlot.set(slot.slotIndex, nav);
      }

      if (nav.pauseRemainingSec > 0) {
        nav.pauseRemainingSec -= dtSec;
        slot.isMoving = false;
        slot.isSprinting = false;
        continue;
      }

      const [tx, tz] = waypoints[nav.targetIndex % waypoints.length];
      const dx = tx - slot.posX;
      const dz = tz - slot.posZ;
      const dist = Math.hypot(dx, dz);

      if (dist < 0.35) {
        slot.isMoving = false;
        nav.pauseRemainingSec = 3 + Math.random() * 4.5;
        nav.targetIndex = Math.floor(Math.random() * waypoints.length);
        continue;
      }

      const step = Math.min(dist, botSpeed * dtSec);
      slot.posX += (dx / dist) * step;
      slot.posZ += (dz / dist) * step;
      slot.rotY = Math.atan2(dx, dz);
      slot.isMoving = true;
      slot.isSprinting = false;
      slot.isJumping = false;
    }
  }

  attemptInspectClue(
    slot: LobbySlotState,
    clueId: string,
    state: MysteryRoomState,
  ):
    | { ok: true; payload: WorldCluePayload; isNew: boolean }
    | { ok: false; reason: string } {
    const clue = this.getActiveClueSet().find((c) => c.id === clueId);
    if (!clue) {
      return { ok: false, reason: "Unknown evidence object." };
    }

    const isLockdown = this.activeThemeId === "the-last-lockdown";

    if (clue.requiresDoorOpen && !state.cellarDoorOpen && slot.posZ > -4.2) {
      return {
        ok: false,
        reason: isLockdown
          ? "Wing Zero's motorized blast door is sealed."
          : "The Cellar Archive Door is closed.",
      };
    }

    const dist = Math.hypot(slot.posX - clue.position[0], slot.posZ - clue.position[2]);
    if (dist > clue.interactRadius + 1.6) {
      return { ok: false, reason: "Move closer to inspect this object." };
    }

    if (clue.opensContainer) {
      state.drawerOpen = true;
    }

    let discovered = this.discoveredBySlot.get(slot.slotIndex);
    if (!discovered) {
      discovered = new Set<string>();
      this.discoveredBySlot.set(slot.slotIndex, discovered);
    }

    const isNew = !discovered.has(clue.id);
    discovered.add(clue.id);

    if (clue.grantsKeyItem) {
      let keys = this.keysBySlot.get(slot.slotIndex);
      if (!keys) {
        keys = new Set<string>();
        this.keysBySlot.set(slot.slotIndex, keys);
      }
      keys.add("restricted-door-key");
    }

    return {
      ok: true,
      isNew,
      payload: this.toPayload(clue, isNew),
    };
  }

  attemptInteractDoor(
    slot: LobbySlotState,
    doorId: string,
    state: MysteryRoomState,
  ): { kind: "locked" | "unlocked" | "info"; message: string } {
    if (doorId !== "cellar-door") {
      return { kind: "info", message: "Unknown door." };
    }

    const isLockdown = this.activeThemeId === "the-last-lockdown";
    const doorName = isLockdown ? "Wing Zero Blast Door" : "Cellar Archive Door";

    const dist = Math.hypot(slot.posX - RESTRICTED_DOOR_X, slot.posZ - RESTRICTED_DOOR_Z);
    if (dist > 3.6) {
      return { kind: "info", message: `Move closer to the ${doorName}.` };
    }

    if (!state.cellarDoorUnlocked) {
      const hasKey = this.keysBySlot.get(slot.slotIndex)?.has("restricted-door-key") ?? false;
      if (!hasKey) {
        return {
          kind: "locked",
          message: isLockdown
            ? "Wing Zero Blast Door requires Level 5 Master Override Keycard. Check the Containment Locker."
            : "The Cellar Archive Door is bolted shut. Search the Archivist's desk.",
        };
      }

      state.cellarDoorUnlocked = true;
      state.cellarDoorOpen = true;
      return {
        kind: "unlocked",
        message: `${slot.displayName} unlocked the ${doorName}!`,
      };
    }

    state.cellarDoorOpen = !state.cellarDoorOpen;
    return {
      kind: "info",
      message: state.cellarDoorOpen ? `${doorName} opened.` : `${doorName} closed.`,
    };
  }

  shareDiscoveredClue(
    senderSlot: LobbySlotState,
    clueId: string,
    recipientSlotIndices: number[],
  ): WorldCluePayload | null {
    const senderFound = this.discoveredBySlot.get(senderSlot.slotIndex)?.has(clueId) ?? false;
    if (!senderFound) return null;

    const clue = this.getActiveClueSet().find((c) => c.id === clueId);
    if (!clue) return null;

    for (const targetSlotIndex of recipientSlotIndices) {
      let set = this.discoveredBySlot.get(targetSlotIndex);
      if (!set) {
        set = new Set<string>();
        this.discoveredBySlot.set(targetSlotIndex, set);
      }
      set.add(clue.id);
    }

    return {
      ...this.toPayload(clue, true),
      sharedByName: senderSlot.displayName,
    };
  }

  pauseBotForInterrogation(botSlot: LobbySlotState, askerX: number, askerZ: number): void {
    this.pausedBotSlots.add(botSlot.slotIndex);
    botSlot.isMoving = false;
    botSlot.isSprinting = false;
    botSlot.rotY = Math.atan2(askerX - botSlot.posX, askerZ - botSlot.posZ);
  }

  resumeBotAfterInterrogation(botSlotIndex: number): void {
    this.pausedBotSlots.delete(botSlotIndex);
  }

  getOwnedCluePayload(slotIndex: number, clueId: string): WorldCluePayload | null {
    const owned = this.discoveredBySlot.get(slotIndex)?.has(clueId) ?? false;
    if (!owned) return null;
    const clue = this.getActiveClueSet().find((c) => c.id === clueId);
    return clue ? this.toPayload(clue, false) : null;
  }

  getDiscoveredPayloadsForSlot(slotIndex: number): WorldCluePayload[] {
    const ids = this.discoveredBySlot.get(slotIndex);
    if (!ids) return [];
    return this.getActiveClueSet()
      .filter((c) => ids.has(c.id))
      .map((c) => this.toPayload(c, false));
  }

  savePrivateNotebook(slotIndex: number, notebookPayload: unknown): void {
    this.privateNotebooksBySlot.set(slotIndex, notebookPayload);
  }

  getPrivateNotebook(slotIndex: number): unknown | undefined {
    return this.privateNotebooksBySlot.get(slotIndex);
  }

  reset(): void {
    this.discoveredBySlot.clear();
    this.keysBySlot.clear();
    this.botNavBySlot.clear();
    this.pausedBotSlots.clear();
    this.privateNotebooksBySlot.clear();
  }

  private toPayload(clue: ServerWorldClue, isNewDiscovery: boolean): WorldCluePayload {
    return {
      id: clue.id,
      title: clue.title,
      category: clue.category,
      eraLabel: clue.eraLabel,
      timestampLabel: clue.timestampLabel,
      locationName: clue.locationName,
      summary: clue.summary,
      detailedContent: clue.detailedContent,
      visualType: clue.visualType,
      grantsCellarKey: clue.grantsKeyItem,
      isNewDiscovery,
    };
  }
}
