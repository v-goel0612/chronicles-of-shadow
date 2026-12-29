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
  requiresCellarOpen?: boolean;
  grantsCellarKey?: boolean;
  opensDeskDrawer?: boolean;
}

interface BotNavigationState {
  targetIndex: number;
  pauseRemainingSec: number;
}

const CELLAR_DOOR_X = 2.8;
const CELLAR_DOOR_Z = -4.1;

/** Clean non-overlapping spawn points in the Archivist House foyer for all 8 slots. */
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

/** Walkable interior waypoints validated against the Archivist House furniture layout. */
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

const CELLAR_WAYPOINT: [number, number] = [2.8, -5.0];

const SERVER_HOUSE_CLUES: ServerWorldClue[] = [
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
    grantsCellarKey: true,
    opensDeskDrawer: true,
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
    requiresCellarOpen: true,
  },
];

/**
 * Server-Authoritative 3D World Investigation Manager.
 *
 * SECURITY RULE:
 * - Clue details and per-player discovery sets stay strictly inside this server class.
 * - A player only receives a WorldCluePayload after the server validates proximity &
 *   door/key rules, or when another player deliberately shares that clue.
 * - Private player notebooks are stored per-slot exclusively for reconnect recovery.
 */
export class WorldInvestigationService {
  private readonly discoveredBySlot = new Map<number, Set<string>>();
  private readonly keysBySlot = new Map<number, Set<string>>();
  private readonly botNavBySlot = new Map<number, BotNavigationState>();
  private readonly privateNotebooksBySlot = new Map<number, unknown>();

  initializeWorldPositions(state: MysteryRoomState): void {
    this.discoveredBySlot.clear();
    this.keysBySlot.clear();
    this.botNavBySlot.clear();

    state.drawerOpen = false;
    state.cellarDoorUnlocked = false;
    state.cellarDoorOpen = false;

    for (const slot of state.slots) {
      if (!slot) continue;
      const [spawnX, spawnZ] = SPAWN_POINTS[slot.slotIndex % SPAWN_POINTS.length];
      slot.posX = spawnX;
      slot.posY = 0;
      slot.posZ = spawnZ;
      slot.rotY = Math.PI; // Face into the room (-Z)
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

  /**
   * Advances all AI bots smoothly along interior waypoints during the Investigation phase.
   */
  stepAiBots(state: MysteryRoomState, dtSec: number): void {
    const waypoints = state.cellarDoorOpen
      ? [...MAIN_ROOM_WAYPOINTS, CELLAR_WAYPOINT]
      : MAIN_ROOM_WAYPOINTS;

    const botSpeed = 1.85;

    for (const slot of state.slots) {
      if (!slot || slot.controlType !== "bot") continue;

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
    const clue = SERVER_HOUSE_CLUES.find((c) => c.id === clueId);
    if (!clue) {
      return { ok: false, reason: "Unknown evidence object." };
    }

    if (clue.requiresCellarOpen && !state.cellarDoorOpen && slot.posZ > -4.2) {
      return { ok: false, reason: "The Cellar Archive Door is closed." };
    }

    const dist = Math.hypot(slot.posX - clue.position[0], slot.posZ - clue.position[2]);
    // Generous +1.6m latency tolerance while still enforcing physical proximity on the server
    if (dist > clue.interactRadius + 1.6) {
      return { ok: false, reason: "Move closer to inspect this object." };
    }

    if (clue.opensDeskDrawer) {
      state.drawerOpen = true;
    }

    let discovered = this.discoveredBySlot.get(slot.slotIndex);
    if (!discovered) {
      discovered = new Set<string>();
      this.discoveredBySlot.set(slot.slotIndex, discovered);
    }

    const isNew = !discovered.has(clue.id);
    discovered.add(clue.id);

    if (clue.grantsCellarKey) {
      let keys = this.keysBySlot.get(slot.slotIndex);
      if (!keys) {
        keys = new Set<string>();
        this.keysBySlot.set(slot.slotIndex, keys);
      }
      keys.add("cellar-key");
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

    const dist = Math.hypot(slot.posX - CELLAR_DOOR_X, slot.posZ - CELLAR_DOOR_Z);
    if (dist > 3.6) {
      return { kind: "info", message: "Move closer to the Cellar Archive Door." };
    }

    if (!state.cellarDoorUnlocked) {
      const hasKey = this.keysBySlot.get(slot.slotIndex)?.has("cellar-key") ?? false;
      if (!hasKey) {
        return {
          kind: "locked",
          message: "The Cellar Archive Door is bolted shut. Search the Archivist's desk.",
        };
      }

      state.cellarDoorUnlocked = true;
      state.cellarDoorOpen = true;
      return {
        kind: "unlocked",
        message: `${slot.displayName} unlocked the Cellar Archive Door!`,
      };
    }

    state.cellarDoorOpen = !state.cellarDoorOpen;
    return {
      kind: "info",
      message: state.cellarDoorOpen ? "Cellar Archive Door opened." : "Cellar Archive Door closed.",
    };
  }

  /**
   * Allows a player to deliberately share a clue they personally discovered with other players.
   */
  shareDiscoveredClue(
    senderSlot: LobbySlotState,
    clueId: string,
    recipientSlotIndices: number[],
  ): WorldCluePayload | null {
    const senderFound = this.discoveredBySlot.get(senderSlot.slotIndex)?.has(clueId) ?? false;
    if (!senderFound) return null;

    const clue = SERVER_HOUSE_CLUES.find((c) => c.id === clueId);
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

  getDiscoveredPayloadsForSlot(slotIndex: number): WorldCluePayload[] {
    const ids = this.discoveredBySlot.get(slotIndex);
    if (!ids) return [];
    return SERVER_HOUSE_CLUES.filter((c) => ids.has(c.id)).map((c) => this.toPayload(c, false));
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
      grantsCellarKey: clue.grantsCellarKey,
      isNewDiscovery,
    };
  }
}
