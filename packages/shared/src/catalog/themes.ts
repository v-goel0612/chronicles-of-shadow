import type { ThemeDefinition } from "../types/theme.js";

/**
 * Original mystery universes shipped in Milestone 1.
 * All characters, locations, events, and titles are 100% original creations.
 * New themes can be added simply by appending to THEME_CATALOG.
 */
export const THEME_CATALOG: ThemeDefinition[] = [
  {
    id: "the-forgotten-town",
    title: "The Forgotten Town",
    subtitle: "Four Eras. One Cyclical Disappearance.",
    atmosphereTag: "Temporal Noir · Small-Town Conspiracy",
    description:
      "Nestled beside a mist-choked reservoir and decommissioned limestone caverns, the isolated town of Kestrel Hollow hides generational pacts, vanished residents, and impossible artifacts echoing across decades.",
    settingName: "Kestrel Hollow",
    accentHex: "#d99b43",
    secondaryHex: "#3b82f6",
    keyFeatures: [
      "Four connected timelines (1986, 2010, 2019, 2052)",
      "Intertwined multi-generational family secrets",
      "Time-anomalous physical artifacts & town archives",
      "Cyclical missing-person cases with hidden echoes",
    ],
    timelineEras: ["1986", "2010", "2019", "2052"],
    archetypes: [
      {
        id: "ft-archivist",
        code: "ARC",
        title: "Town Archivist",
        defaultBotName: "Clara Lindholm",
        briefRole: "Keeper of Kestrel Hollow's sealed municipal ledgers.",
        accentColor: "#d99b43",
      },
      {
        id: "ft-engineer",
        code: "ENG",
        title: "Hydro Station Engineer",
        defaultBotName: "Henrik Vance",
        briefRole: "Monitors the underground turbines beneath the cavern wall.",
        accentColor: "#60a5fa",
      },
      {
        id: "ft-detective",
        code: "DET",
        title: "District Investigator",
        defaultBotName: "Maren Solberg",
        briefRole: "Reopened the 1986 cold file after the latest vanishing.",
        accentColor: "#f59e0b",
      },
      {
        id: "ft-watchmaker",
        code: "CLK",
        title: "Retired Watchmaker",
        defaultBotName: "Arthur Kemp",
        briefRole: "Claims someone brought him a brass watch built thirty years early.",
        accentColor: "#c084fc",
      },
      {
        id: "ft-journalist",
        code: "JRN",
        title: "Investigative Reporter",
        defaultBotName: "Nadia Mercer",
        briefRole: "Returned home after receiving an unsigned cassette tape.",
        accentColor: "#34d399",
      },
      {
        id: "ft-doctor",
        code: "MED",
        title: "Clinic Physician",
        defaultBotName: "Dr. Kenji Sato",
        briefRole: "Signed two death certificates with identical fingerprints.",
        accentColor: "#f87171",
      },
      {
        id: "ft-ranger",
        code: "RNG",
        title: "Forest Warden",
        defaultBotName: "Tomas Halvorsen",
        briefRole: "Mapped every locked cavern entrance north of the ridge.",
        accentColor: "#a3e635",
      },
      {
        id: "ft-heiress",
        code: "EST",
        title: "Estate Trustee",
        defaultBotName: "Evelyn Brandt",
        briefRole: "Controls the land deeds the town council wants buried.",
        accentColor: "#f472b6",
      },
    ],
    mysteries: [
      {
        id: "kestrel-clockwork-vanishing",
        themeId: "the-forgotten-town",
        title: "The 33-Year Bell",
        tagline: "A sealed cavern, a missing archivist, and a pocket watch dated 2052.",
        synopsis:
          "On the exact night Kestrel Hollow's storm siren fails, the town's deputy archivist vanishes inside a locked limestone tunnel—leaving behind keys from 1986 and an engraved timepiece that should not exist yet.",
        estimatedMinutes: 45,
        difficulty: "deep",
        timelineEras: ["1986", "2010", "2019", "2052"],
        specialMechanics: [
          "Cross-Era Timeline Linking",
          "Generational Family Tree Clues",
          "Hidden Personal Agendas",
        ],
      },
      {
        id: "kestrel-sunken-chapel",
        themeId: "the-forgotten-town",
        title: "Ashes of the Sunken Chapel",
        tagline: "When the reservoir recedes, a flooded study reveals an impossible autopsy.",
        synopsis:
          "An autumn drought exposes the bell tower of Old Kestrel beneath the reservoir. Inside its dry vault sits a water-sealed dossier naming a murder victim who is standing in the room with you.",
        estimatedMinutes: 60,
        difficulty: "complex",
        timelineEras: ["1986", "2019", "2052"],
        specialMechanics: [
          "Contradictory Records",
          "Flooded Vault Unlock Sequence",
          "Multiple Temporal Endings",
        ],
      },
    ],
  },
  {
    id: "the-last-lockdown",
    title: "The Last Lockdown",
    subtitle: "Sealed Wings. Failing Power. Someone Let It In.",
    atmosphereTag: "Quarantine Thriller · High-Stakes Survival",
    description:
      "When automated blast doors seal Meridian Bio-Academy and its annexed research complex, eight survivors are trapped inside with falsified access logs, missing researchers, and a lethal secret buried in Wing Zero.",
    settingName: "Meridian Bio-Academy",
    accentHex: "#ef4444",
    secondaryHex: "#14b8a6",
    keyFeatures: [
      "Restricted campus & research wings with badge logs",
      "Hidden identities and covert internal agendas",
      "Emergency blackout events & survival decisions",
      "Conflicting survivor testimonies and redacted lab files",
    ],
    timelineEras: ["Day -14", "Day 0", "Hour +06", "Hour +18"],
    archetypes: [
      {
        id: "ll-president",
        code: "STU",
        title: "Student Council Chair",
        defaultBotName: "Ji-Hoon Park",
        briefRole: "Knows every shortcut and locked stairwell in the academy.",
        accentColor: "#ef4444",
      },
      {
        id: "ll-intern",
        code: "BIO",
        title: "Virology Research Intern",
        defaultBotName: "Hana Seo",
        briefRole: "Assisted in Wing Zero hours before containment triggered.",
        accentColor: "#14b8a6",
      },
      {
        id: "ll-security",
        code: "SEC",
        title: "Night Security Officer",
        defaultBotName: "Marcus Cole",
        briefRole: "Carried the master override card—until it went missing.",
        accentColor: "#f59e0b",
      },
      {
        id: "ll-teacher",
        code: "FAC",
        title: "Chemistry Instructor",
        defaultBotName: "Min-Jae Kwon",
        briefRole: "Reported missing lab reagents two weeks before the lockdown.",
        accentColor: "#38bdf8",
      },
      {
        id: "ll-nurse",
        code: "INF",
        title: "Infirmary Nurse",
        defaultBotName: "Dr. Elena Morales",
        briefRole: "Treated the first patient—whose chart vanished overnight.",
        accentColor: "#fb7185",
      },
      {
        id: "ll-transfer",
        code: "TRF",
        title: "Transfer Student",
        defaultBotName: "Devon Brooks",
        briefRole: "Arrived three days ago under an unusually sealed transcript.",
        accentColor: "#a78bfa",
      },
      {
        id: "ll-technician",
        code: "SYS",
        title: "Facility Systems Tech",
        defaultBotName: "Sora Takahashi",
        briefRole: "Maintains the backup generators and biometric door relays.",
        accentColor: "#34d399",
      },
      {
        id: "ll-inspector",
        code: "AUD",
        title: "Safety Compliance Auditor",
        defaultBotName: "Rachel Sterling",
        briefRole: "Arrived unannounced to inspect the annex forty minutes before lockdown.",
        accentColor: "#fbbf24",
      },
    ],
    mysteries: [
      {
        id: "lockdown-wing-zero",
        themeId: "the-last-lockdown",
        title: "Protocol Wing Zero",
        tagline: "A locked biosafety chamber, a dead lead scientist, and a forged keycard sweep.",
        synopsis:
          "Minutes after containment sirens lock the academy down, the chief researcher is discovered dead inside a sealed cleanroom—yet the access terminal logs her own badge swiping out from the outside.",
        estimatedMinutes: 40,
        difficulty: "standard",
        timelineEras: ["Day -14", "Day 0", "Hour +06", "Hour +18"],
        specialMechanics: [
          "Biometric Access Log Audit",
          "Hidden Identity Verification",
          "Emergency Containment Clocks",
        ],
      },
      {
        id: "lockdown-seventh-keycard",
        themeId: "the-last-lockdown",
        title: "The Seventh Keycard",
        tagline: "Twelve minutes of darkness. Six contradictory radio transcripts.",
        synopsis:
          "During a sudden backup generator failure, a quarantined witness disappears from the infirmary wing and every emergency radio channel records a different version of who unlocked the roof stairwell.",
        estimatedMinutes: 55,
        difficulty: "deep",
        timelineEras: ["Day -14", "Day 0", "Hour +06", "Hour +18"],
        specialMechanics: [
          "Blackout Timeline Reconstruction",
          "Conflicting Radio Recordings",
          "Survival Trade-off Decisions",
        ],
      },
    ],
  },
];

export function getThemeById(themeId: string): ThemeDefinition | undefined {
  return THEME_CATALOG.find((theme) => theme.id === themeId);
}

export function getDefaultTheme(): ThemeDefinition {
  return THEME_CATALOG[0];
}

export function getMysteryById(themeId: string, mysteryId: string) {
  const theme = getThemeById(themeId);
  return theme?.mysteries.find((mystery) => mystery.id === mysteryId);
}
