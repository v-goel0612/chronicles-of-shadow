export interface PrototypeClue {
  id: string;
  title: string;
  category: "document" | "physical" | "recording" | "photograph";
  eraLabel: string;
  timestampLabel: string;
  locationName: string;
  promptLabel: string;
  position: [number, number, number];
  interactRadius: number;
  summary: string;
  detailedContent: string;
  visualType: "ledger" | "watch" | "cassette" | "photo";
  requiresUnlockKey?: boolean;
  grantsCellarKey?: boolean;
}

export const PROTOTYPE_CLUES: PrototypeClue[] = [
  {
    id: "clue-1986-ledger",
    title: "Torn 1986 Quarry Ledger",
    category: "document",
    eraLabel: "1986",
    timestampLabel: "Nov 04, 1986 · 23:10",
    locationName: "Archivist Study Desk",
    promptLabel: "Inspect 1986 Ledger",
    position: [-2.4, 1.05, -2.5],
    interactRadius: 2.3,
    summary: "Page 44 was cleanly torn out—leaving a faint pencil impression mentioning a hidden desk drawer and the year 2052.",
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
    promptLabel: "Open Desk Drawer & Inspect Watch",
    position: [-1.15, 0.78, -2.15],
    interactRadius: 2.3,
    summary: "Inside the sliding desk drawer sits a warm brass pocket watch engraved 'Nov 04, 2052' alongside a heavy iron Cellar Vault Key.",
    detailedContent:
      "PHYSICAL ARTIFACT — DOUBLE-ESCAPEMENT POCKET WATCH:\n\nThe brass casing is worn smooth as if carried for decades, yet its inner cover bears Arthur Kemp's future serial die and the crisp engraving: 'NOV 04, 2052 — DO NOT LET THE SIREN STOP.'\n\nResting beside the watch is an iron key tagged 'CELLAR ARCHIVE ALCOVE'. You pocket the key — the locked cellar door on the north wall can now be opened.",
    visualType: "watch",
    grantsCellarKey: true,
  },
  {
    id: "clue-photo-1986",
    title: "1986 Quarry Survey Photograph",
    category: "photograph",
    eraLabel: "1986",
    timestampLabel: "Oct 29, 1986",
    locationName: "Study East Wall",
    promptLabel: "Examine Framed 1986 Photograph",
    position: [5.4, 1.8, -0.5],
    interactRadius: 2.4,
    summary: "A sepia photograph of four Kestrel Hollow elders standing outside Tunnel 04—one figure holds the exact same lantern recovered tonight.",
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
    promptLabel: "Play Microcassette Recorder",
    position: [2.8, 1.0, -6.1],
    interactRadius: 2.4,
    summary: "An audio recording captured 60 seconds before the storm blackout—proving the turbine valves were manually shut before Gate 04 was locked.",
    detailedContent:
      "AUDIO TRANSCRIPT — MICROCASSETTE TAPE #04 (21:57):\n\n[Low metallic groan of a subterranean turbine valve closing]\nVOICE A: \"The siren drops in forty seconds. Did you pull Page 44?\"\nVOICE B: \"Yes—and Lukas won't talk once the bulkhead seals. Drop the 2052 watch outside Gate 04 so the town blames the 33-year curse.\"\n[Loud electrical relay snap — recording cuts to static.]",
    visualType: "cassette",
    requiresUnlockKey: true,
  },
];
