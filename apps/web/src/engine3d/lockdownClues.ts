import type { PrototypeClue } from "./prototypeClues";

/**
 * Interactive 3D clues for Theme 2: The Last Lockdown (Meridian Bio-Academy — Wing Zero).
 */
export const LOCKDOWN_CLUES: PrototypeClue[] = [
  {
    id: "clue-ll-badge-log",
    title: "Wing Zero Biometric Access Printout",
    category: "document",
    eraLabel: "Hour +06",
    timestampLabel: "Hour +06 · 00:04",
    locationName: "Security Dispatch Console",
    promptLabel: "Inspect Biometric Access Printout",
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
    promptLabel: "Open Locker & Claim Master Keycard",
    position: [-1.15, 0.78, -2.15],
    interactRadius: 2.3,
    summary:
      "Inside the containment locker sits an empty Strain M-07 vial tray beside the missing Master Override Keycard for Wing Zero's blast door.",
    detailedContent:
      "RESTRICTED CONTAINMENT LOCKER CONTENTS:\n\n1. Cryo-Rack C tray missing Vial #07 (Strain M-07) — seal broken fourteen days prior to lockdown.\n2. Steel-rimmed MASTER OVERRIDE KEYCARD (Clearance Level 5).\n\nYou clip the Master Keycard to your belt — the motorized steel blast door into Biosafety Wing Zero can now be unlocked.",
    visualType: "watch",
    grantsCellarKey: true,
  },
  {
    id: "clue-ll-cctv-still",
    title: "Corrupted Hallway C CCTV Frame",
    category: "photograph",
    eraLabel: "Hour +06",
    timestampLabel: "Hour +06 · 00:11",
    locationName: "East Corridor Security Monitor",
    promptLabel: "Inspect Security Monitor Frame",
    position: [5.4, 1.8, -0.5],
    interactRadius: 2.5,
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
    promptLabel: "Play Wing Zero Blackbox Recorder",
    position: [2.8, 1.0, -6.1],
    interactRadius: 2.4,
    summary:
      "An unencrypted Channel 4 transmission captured inside Wing Zero proving the quarantine lockdown was triggered five minutes early to trap Dr. Yoon.",
    detailedContent:
      "AUDIO TRANSCRIPT — EMERGENCY CHANNEL 4 BLACKBOX (00:09):\n\n[Hiss of biosafety intake dampers cycling on backup battery]\nVOICE A: \"Cleanroom Wing Zero is sealed. Did the spoof script clear her exit log?\"\nVOICE B: \"Done. Trigger the steel shutters across the east corridor now—nobody leaves Meridian with the immunity drive.\"\n[Heavy metallic blast-door lock engages.]",
    visualType: "cassette",
    requiresUnlockKey: true,
  },
];
