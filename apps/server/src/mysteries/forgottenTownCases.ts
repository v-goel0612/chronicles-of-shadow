import type { CaseTemplate, CharacterRoleTemplate } from "./types.js";

/**
 * Shared 8-character base roster for Kestrel Hollow (The Forgotten Town).
 * Each mystery and procedural variant layers bespoke secrets, alibis, and
 * witnessed events onto these 8 interconnected townspeople.
 */
const KESTREL_BASE_ROLES: CharacterRoleTemplate[] = [
  {
    slotIndex: 0,
    archetypeId: "ft-archivist",
    personalityTraits: ["meticulous", "secretive", "historically obsessed"],
    speakingStyle: "Measured, cites dates and ledger numbers with unsettling precision.",
    backgroundStory:
      "You inherited custody of the Kestrel Hollow Municipal Vault from your grandfather, who vanished in the winter of 1986 after filing an unindexed land survey.",
    publicInfo: [
      "Holds the primary brass key to the Municipal Archive Vault.",
      "Was the last person officially listed on the Archive sign-out sheet.",
    ],
    baseAlibi:
      "Claims to have spent 21:00–22:30 indexing water-damaged birth registries on the second floor of the town hall.",
    relationships: [
      {
        targetSlotIndex: 1,
        publicLabel: "Municipal Colleague",
        hiddenTension: "You discovered Henrik's signature on a redacted 2010 cavern drainage order.",
        initialTrust: -15,
      },
      {
        targetSlotIndex: 7,
        publicLabel: "Archive Patron",
        hiddenTension: "Evelyn offered to fund the archive only if the 1986 quarry maps stayed sealed.",
        initialTrust: -25,
      },
      {
        targetSlotIndex: 4,
        publicLabel: "Childhood Friend",
        hiddenTension: "You slipped Nadia an anonymous archive receipt two weeks ago—and regret it.",
        initialTrust: 35,
      },
    ],
    baseSecret: {
      id: "sec-ft-0",
      title: "The Missing 1986 Ledger Page",
      summary:
        "Three days ago, you tore Page 44 out of the 1986 Quarry Registry because it listed your own handwriting in a margin note dated '2052'.",
      cautionNote: "If others discover you altered an official ledger, they will suspect you staged the disappearance.",
    },
    baseKnowledge: [
      {
        id: "kn-ft-0-a",
        eraLabel: "1986",
        timestampLabel: "Nov 04, 1986 · 23:10",
        title: "Unindexed Quarry Seal Order",
        summary: "Town Council voted in closed session to brick over Limestone Tunnel 04 after an unexplained acoustic tremor.",
      },
      {
        id: "kn-ft-0-b",
        eraLabel: "2019",
        timestampLabel: "Nov 04, 2019 · 21:40",
        title: "Vault Key Duplication",
        summary: "You noticed fresh brass filings in the archive lock two hours before the storm siren cut out.",
      },
    ],
    personalObjective: {
      id: "obj-ft-0",
      title: "Protect the Torn Registry Page",
      description: "Uncover who triggered the disappearance without letting anyone prove you removed Page 44 from the 1986 ledger.",
      isSecret: true,
    },
  },
  {
    slotIndex: 1,
    archetypeId: "ft-engineer",
    personalityTraits: ["pragmatic", "defensive", "calculating"],
    speakingStyle: "Curt and technical; deflects emotional questions with power-grid jargon.",
    backgroundStory:
      "Chief systems engineer of the subterranean hydroelectric station carved directly beside Kestrel Hollow's limestone caverns.",
    publicInfo: [
      "Controls the turbine spillway and the subterranean cavern ventilation relays.",
      "Logged an anomalous voltage spike at 21:58 on the night of the incident.",
    ],
    baseAlibi:
      "Maintains he was resetting Substation Breaker 3 alone during the storm surge from 21:45 to 22:20.",
    relationships: [
      {
        targetSlotIndex: 6,
        publicLabel: "Perimeter Liaison",
        hiddenTension: "Tomas caught you dumping magnetic tape spools near the north ridge in 2010.",
        initialTrust: -30,
      },
      {
        targetSlotIndex: 3,
        publicLabel: "Precision Parts Supplier",
        hiddenTension: "Arthur repaired a custom bronze gear you pulled out of Turbine 2—one that doesn't match any blueprint.",
        initialTrust: 10,
      },
    ],
    baseSecret: {
      id: "sec-ft-1",
      title: "The Unlogged 21:58 Power Cut",
      summary:
        "The storm did not knock out Kestrel Hollow's siren. You manually diverted 40% of turbine output to Cavern Gate 04 for eleven minutes.",
      cautionNote: "Admitting you diverted power makes you look like the orchestrator unless you can prove who ordered it.",
    },
    baseKnowledge: [
      {
        id: "kn-ft-1-a",
        eraLabel: "2010",
        timestampLabel: "Oct 19, 2010 · 02:15",
        title: "Sub-Level Acoustic Resonance",
        summary: "During a routine drainage test in 2010, microphones inside Tunnel 04 recorded a voice reading 2019 weather warnings.",
      },
      {
        id: "kn-ft-1-b",
        eraLabel: "2019",
        timestampLabel: "Nov 04, 2019 · 21:58",
        title: "Bypass Switch Override",
        summary: "Someone used an engineer's maintenance passkey on the Cavern Airlock six minutes after your voltage spike.",
      },
    ],
    personalObjective: {
      id: "obj-ft-1",
      title: "Bury the 2010 Drainage Log",
      description: "Ensure the turbine power diversion is attributed to storm damage while identifying who misused the cavern airlock.",
      isSecret: true,
    },
  },
  {
    slotIndex: 2,
    archetypeId: "ft-detective",
    personalityTraits: ["relentless", "skeptical", "haunted"],
    speakingStyle: "Direct, interrogative, notices small contradictions in timelines.",
    backgroundStory:
      "Transferred back to Kestrel Hollow after twenty years in the capital to close the unsolved 1986 disappearance of your older brother.",
    publicInfo: [
      "Formally leads the preliminary inquiry into the deputy archivist's vanishing.",
      "Carries the original 1986 case binder wherever she goes.",
    ],
    baseAlibi:
      "Patrolled the main bridge road until 22:05 before responding to the silent-siren alarm at Town Hall.",
    relationships: [
      {
        targetSlotIndex: 5,
        publicLabel: "County Medical Contact",
        hiddenTension: "Dr. Sato refused to let you view the 2010 clinic intake sheets without a court seal.",
        initialTrust: -20,
      },
      {
        targetSlotIndex: 4,
        publicLabel: "Rival Investigator",
        hiddenTension: "Nadia beat you to the quarry perimeter by ten minutes—and pocketed something near the gate.",
        initialTrust: -10,
      },
    ],
    baseSecret: {
      id: "sec-ft-2",
      title: "Withheld Evidence Bag #09",
      summary:
        "You found a tarnished silver cufflink outside Cavern Gate 04 matching the one your brother wore in 1986—and hid it from the official log.",
      cautionNote: "Concealing physical crime-scene evidence could get you removed from the inquiry.",
    },
    baseKnowledge: [
      {
        id: "kn-ft-2-a",
        eraLabel: "1986",
        timestampLabel: "Nov 04, 1986 · 22:00",
        title: "Identical 33-Year Weather Pattern",
        summary: "Both the 1986 vanishing and tonight's incident occurred during a sudden atmospheric pressure drop at exactly 22:00.",
      },
      {
        id: "kn-ft-2-b",
        eraLabel: "2019",
        timestampLabel: "Nov 04, 2019 · 22:12",
        title: "Muddy Boot Prints at Gate 04",
        summary: "Two distinct sets of footprints entered the quarry mud, but only one set walked back toward town.",
      },
    ],
    personalObjective: {
      id: "obj-ft-2",
      title: "Connect 1986 to Tonight",
      description: "Prove whether the 1986 vanishing and tonight's disappearance share the same orchestrator.",
      isSecret: true,
    },
  },
  {
    slotIndex: 3,
    archetypeId: "ft-watchmaker",
    personalityTraits: ["cryptic", "patient", "obsessively observant"],
    speakingStyle: "Speaks in metaphors about gears, pendulums, and returning hours.",
    backgroundStory:
      "A master horologist whose shop sits at the edge of the old square. Thirty-three years ago, a stranger paid him in uncirculated coins to assemble a double-escapement brass pocket watch.",
    publicInfo: [
      "Identified the pocket watch recovered near the cavern as his own handiwork.",
      "Rarely leaves his workshop after dusk.",
    ],
    baseAlibi:
      "Was calibrating the town bell-tower regulator alone from 21:00 to 22:30.",
    relationships: [
      {
        targetSlotIndex: 0,
        publicLabel: "Old Neighbor",
        hiddenTension: "You know Clara's grandfather visited your shop the night before he vanished in 1986.",
        initialTrust: 20,
      },
      {
        targetSlotIndex: 7,
        publicLabel: "Former Creditor",
        hiddenTension: "Evelyn's family foreclosed on your original workshop in 1986—then mysteriously returned the deed in 2010.",
        initialTrust: -35,
      },
    ],
    baseSecret: {
      id: "sec-ft-3",
      title: "The Watch Engraved '2052'",
      summary:
        "You never engraved '2052' on the pocket watch—yet the serial stamp inside its casing matches a die you haven't finished carving yet.",
      cautionNote: "Telling people you possess an impossible future artifact will make them think you fabricated the entire anomaly.",
    },
    baseKnowledge: [
      {
        id: "kn-ft-3-a",
        eraLabel: "2052",
        timestampLabel: "Undated · Inscribed 'Nov 04, 2052'",
        title: "Impossible Serial Engraving",
        summary: "Microscopic inspection of the recovered pocket watch reveals wear patterns consistent with 33 years of continuous use.",
      },
      {
        id: "kn-ft-3-b",
        eraLabel: "2019",
        timestampLabel: "Nov 04, 2019 · 21:30",
        title: "The Visitor in the Raincoat",
        summary: "Someone tapped on your shop shutter at 21:30 asking for a tuning fork calibrated to 432 Hz, then fled toward the quarry.",
      },
    ],
    personalObjective: {
      id: "obj-ft-3",
      title: "Recover the Second Escapement Key",
      description: "Determine who commissioned the 432 Hz resonator without letting the pocket watch be confiscated.",
      isSecret: true,
    },
  },
  {
    slotIndex: 4,
    archetypeId: "ft-journalist",
    personalityTraits: ["bold", "inquisitive", "opportunistic"],
    speakingStyle: "Fast-paced, asks leading questions, takes relentless shorthand notes.",
    backgroundStory:
      "Born in Kestrel Hollow and left at age eighteen. You returned last week after an unsigned cassette tape arrived at your newsroom containing your own voice warning you about November 4th.",
    publicInfo: [
      "Staying at the Kestrel Inn while writing a feature on the 1986 cold cases.",
      "Carries a pocket microcassette recorder everywhere.",
    ],
    baseAlibi:
      "Interviewing locals at the tavern until 21:35, then walked toward the quarry ridge to verify a tip.",
    relationships: [
      {
        targetSlotIndex: 2,
        publicLabel: "Official Source",
        hiddenTension: "Maren threatened to arrest you for obstruction if you publish the 1986 autopsy discrepancies.",
        initialTrust: -15,
      },
      {
        targetSlotIndex: 5,
        publicLabel: "Reluctant Interviewee",
        hiddenTension: "Dr. Sato abruptly hung up when you asked about Patient Zero from the 2010 cliffside collapse.",
        initialTrust: -20,
      },
    ],
    baseSecret: {
      id: "sec-ft-4",
      title: "The Cassette From Tomorrow",
      summary:
        "You secretly recorded a two-minute argument near Cavern Gate 04 at 21:55—and recognized one of the voices as someone in this room.",
      cautionNote: "Revealing the tape too early makes you a target; withholding it too long makes you look complicit.",
    },
    baseKnowledge: [
      {
        id: "kn-ft-4-a",
        eraLabel: "2019",
        timestampLabel: "Nov 04, 2019 · 21:52",
        title: "Lantern Light Above Tunnel 04",
        summary: "From the overlook road, you saw an amber lantern signal three slow flashes toward the hydroelectric spillway.",
      },
    ],
    personalObjective: {
      id: "obj-ft-4",
      title: "Break the Story First",
      description: "Verify the identities on your covert recording and expose the full generational cover-up.",
      isSecret: true,
    },
  },
  {
    slotIndex: 5,
    archetypeId: "ft-doctor",
    personalityTraits: ["composed", "clinical", "quietly guilt-ridden"],
    speakingStyle: "Calm, soft-spoken, frames strange events in medical or psychological terms.",
    backgroundStory:
      "Moved to Kestrel Hollow in 2009 to run the valley's sole clinic. Quietly maintains a locked filing cabinet of patients who arrived disoriented and speaking of dates decades away.",
    publicInfo: [
      "Treated the deputy archivist for severe tinnitus two days before the disappearance.",
      "Has after-hours access to the town clinic and county morgue locker.",
    ],
    baseAlibi:
      "Claims to have been inventorying sedatives in the clinic dispensary between 21:30 and 22:30.",
    relationships: [
      {
        targetSlotIndex: 7,
        publicLabel: "Clinic Benefactor",
        hiddenTension: "Evelyn's trust pays for the clinic's private wing—in exchange for your silence on three patient files.",
        initialTrust: -25,
      },
      {
        targetSlotIndex: 6,
        publicLabel: "Search & Rescue Partner",
        hiddenTension: "Tomas brought an unconscious hiker to your clinic in 2010 wearing a 1986 town badge.",
        initialTrust: 25,
      },
    ],
    baseSecret: {
      id: "sec-ft-5",
      title: "Identical Fingerprints, Two Decades Apart",
      summary:
        "You quietly falsified a fingerprint comparison in 2010 because a John Doe matched the deputy archivist—only thirty-three years older.",
      cautionNote: "Medical fraud would destroy your career and paint you as part of a conspiracy.",
    },
    baseKnowledge: [
      {
        id: "kn-ft-5-a",
        eraLabel: "2010",
        timestampLabel: "Nov 04, 2010 · 04:20",
        title: "The Unlisted Clinic Patient",
        summary: "An elderly traveler arrived with limestone dust in his lungs and whispered: 'Do not let the bell ring at ten.'",
      },
    ],
    personalObjective: {
      id: "obj-ft-5",
      title: "Keep the Sealed Patient Files Out of Court",
      description: "Stop whoever harmed the deputy archivist while preventing the 2010 falsified fingerprint report from leaking.",
      isSecret: true,
    },
  },
  {
    slotIndex: 6,
    archetypeId: "ft-ranger",
    personalityTraits: ["stoic", "territorial", "protective"],
    speakingStyle: "Spare, grounded, pays attention to weather, tracks, and locked gates.",
    backgroundStory:
      "Has patrolled the pine ridges and limestone sinkholes around Kestrel Hollow for twenty-five years. Knows every unmarked footpath and flooded shaft in the valley.",
    publicInfo: [
      "Holds the forestry padlocks for the northern quarry trailheads.",
      "Discovered the deputy archivist's dropped flashlight outside Gate 04.",
    ],
    baseAlibi:
      "Checking storm-felled timber along Ridge Trail B from 21:20 until spotting the flashlight at 22:10.",
    relationships: [
      {
        targetSlotIndex: 1,
        publicLabel: "Utility Counterpart",
        hiddenTension: "Henrik installed unauthorized motion sensors along the cavern ridge without forestry approval.",
        initialTrust: -30,
      },
      {
        targetSlotIndex: 2,
        publicLabel: "Old Ally",
        hiddenTension: "You never told Maren that you found her brother's compass inside Tunnel 04 back in 1998.",
        initialTrust: 15,
      },
    ],
    baseSecret: {
      id: "sec-ft-6",
      title: "The Unlocked Back Shaft",
      summary:
        "Everyone thinks Cavern Gate 04 is the only entrance, but you left the collapsed ventilation shaft above the ridge unbolted last week.",
      cautionNote: "If investigators learn you left an entry open, they will assume you let the culprit inside.",
    },
    baseKnowledge: [
      {
        id: "kn-ft-6-a",
        eraLabel: "2019",
        timestampLabel: "Nov 04, 2019 · 21:48",
        title: "Disturbed Wildlife & Metal Clang",
        summary: "Flocks of crows bolted from the quarry cliff at 21:48—ten minutes before the town power dipped.",
      },
    ],
    personalObjective: {
      id: "obj-ft-6",
      title: "Seal the Anomaly Before Another Local Vanishes",
      description: "Identify who entered Tunnel 04 tonight without revealing your unbolted ventilation shaft.",
      isSecret: true,
    },
  },
  {
    slotIndex: 7,
    archetypeId: "ft-heiress",
    personalityTraits: ["poised", "imperious", "strategically detached"],
    speakingStyle: "Polished, composed, treats investigations like boardroom negotiations.",
    backgroundStory:
      "Sole trustee of the Brandt-Kestrel Land Trust, which owns the reservoir shoreline, the quarry mineral rights, and half the town's historic mortgages.",
    publicInfo: [
      "Hosted a private heritage committee dinner ending at 21:15.",
      "Opposed reopening the sealed 1986 quarry tunnels on safety grounds.",
    ],
    baseAlibi:
      "Returned to Brandt Manor by 21:30 and remained in her library reading legal briefs until the siren failed.",
    relationships: [
      {
        targetSlotIndex: 0,
        publicLabel: "Archive Beneficiary",
        hiddenTension: "Clara refused your generous buyout to privatize the town's pre-1990 records.",
        initialTrust: -20,
      },
      {
        targetSlotIndex: 5,
        publicLabel: "Private Donor",
        hiddenTension: "You know Dr. Sato's secret about the 2010 patient and use it as quiet leverage.",
        initialTrust: -10,
      },
    ],
    baseSecret: {
      id: "sec-ft-7",
      title: "The 1986 Covenant Deed",
      summary:
        "Your family's trust deed legally forfeits the entire valley if the 1986 cavern incident is ever formally ruled non-accidental.",
      cautionNote: "Your massive financial motive will immediately put you at the top of everyone's suspect list.",
    },
    baseKnowledge: [
      {
        id: "kn-ft-7-a",
        eraLabel: "1986",
        timestampLabel: "Nov 05, 1986 · 08:00",
        title: "Emergency Non-Disclosure Pact",
        summary: "Four founding families signed a private covenant the morning after the 1986 vanishing promising never to excavate Gate 04.",
      },
    ],
    personalObjective: {
      id: "obj-ft-7",
      title: "Preserve the Brandt Land Covenant",
      description: "Find the culprit while preventing the 1986 covenant deed from becoming public evidence.",
      isSecret: true,
    },
  },
];

export const FORGOTTEN_TOWN_CASES: CaseTemplate[] = [
  {
    mysteryId: "kestrel-clockwork-vanishing",
    themeId: "the-forgotten-town",
    title: "The 33-Year Bell",
    settingName: "Kestrel Hollow",
    tagline: "A sealed cavern, a missing archivist, and a pocket watch dated 2052.",
    incitingIncident:
      "At 21:58 on November 4, 2019—exactly thirty-three years to the minute after Kestrel Hollow's infamous 1986 disappearance—the town storm siren abruptly died. When lights flickered back on eleven minutes later, Deputy Archivist Lukas Lindholm had vanished from inside locked Limestone Tunnel 04, leaving only a warm lantern, 1986 vault keys, and a ticking brass pocket watch engraved 'Nov 04, 2052'.",
    subjectLabel: "Missing Person",
    subjectName: "Lukas Lindholm",
    subjectRole: "Deputy Town Archivist",
    lastSeenSummary: "Spotted leaving Town Hall at 21:38 carrying a sealed tin box labeled '1986–2052'.",
    publicFacts: [
      "The storm siren and streetlamps failed across Kestrel Hollow from 21:58 to 22:09.",
      "Cavern Gate 04 was bolted from the outside, yet fresh footprints led inside the tunnel.",
      "A brass pocket watch engraved 'Nov 04, 2052' was found beside Lukas's dropped flashlight.",
      "All eight people in this briefing room were within ten minutes of the quarry ridge that night.",
    ],
    eras: [
      {
        id: "era-1986",
        label: "1986",
        order: 0,
        description: "The first vanishing, the closed-session town council vote, and the sealing of Tunnel 04.",
      },
      {
        id: "era-2010",
        label: "2010",
        order: 1,
        description: "An anomalous drainage test, an unlisted clinic traveler, and quiet cover-ups.",
      },
      {
        id: "era-2019",
        label: "2019",
        order: 2,
        description: "The present night: an eleven-minute blackout and Lukas Lindholm's impossible disappearance.",
      },
      {
        id: "era-2052",
        label: "2052",
        order: 3,
        description: "Echoes from thirty-three years ahead—objects, dates, and warnings that should not exist yet.",
      },
    ],
    locations: [
      {
        id: "loc-archive",
        name: "Municipal Archive Vault",
        eraLabel: "1986 · 2019",
        description: "Rows of damp municipal ledgers, missing 1986 survey pages, and an altered sign-out desk.",
        isRestricted: false,
      },
      {
        id: "loc-gate04",
        name: "Limestone Cavern Gate 04",
        eraLabel: "1986 · 2019 · 2052",
        description: "The bolted steel grille where Lukas's flashlight and the 2052 pocket watch were recovered.",
        isRestricted: false,
      },
      {
        id: "loc-watchshop",
        name: "Kemp's Watchmaker Workshop",
        eraLabel: "1986 · 2052",
        description: "Ticking wall clocks, custom brass dies, and half-finished resonance diagrams.",
        isRestricted: false,
      },
      {
        id: "loc-clinic",
        name: "Kestrel Valley Clinic",
        eraLabel: "2010 · 2019",
        description: "Quiet exam rooms and a locked cabinet containing redacted 2010 intake charts.",
        isRestricted: false,
      },
      {
        id: "loc-hydro",
        name: "Hydro Station Sub-Level",
        eraLabel: "2010 · 2019",
        description: "Roaring subterranean turbines and power-diversion logs directly beneath the cavern.",
        isRestricted: true,
        unlockHint: "Requires Engineer passkey or power-grid audit clue.",
      },
      {
        id: "loc-ridge",
        name: "Northern Ventilation Shaft",
        eraLabel: "1986 · 2019",
        description: "A hidden cliffside access shaft bypassing Gate 04's main steel padlock.",
        isRestricted: true,
        unlockHint: "Requires Forest Warden map or quarry ridge testimony.",
      },
    ],
    baseEvents: [],
    baseEvidence: [],
    roles: KESTREL_BASE_ROLES,
    variants: [
      {
        id: "var-hydro-pact",
        internalLabel: "The Turbine Diversion Conspiracy",
        culpritSlotIndex: 1, // Hydro Station Engineer
        accompliceSlotIndex: 7, // Estate Trustee
        motiveSummary:
          "Lukas discovered the 1986 Covenant Deed proving the hydro plant's construction triggered the original cavern collapse—and threatened to go public.",
        methodSummary:
          "The Engineer lured Lukas into Tunnel 04 during the staged 21:58 power cut and locked him beyond the secondary bulkhead while the Estate Trustee planted the 2052 watch to frame it as a supernatural recurrence.",
        hiddenTwistSummary:
          "The watch genuinely came from a 2010 time-anomalous cache—the culprits weaponized a real town mystery to disguise an old-fashioned silencing.",
        slotOverrides: {
          1: {
            alibiOverride:
              "Claim you were resetting Breaker 3 alone at 21:58—in truth, you cut power intentionally to meet Lukas at Gate 04.",
            secretOverride: {
              id: "sec-ft-var1-culprit",
              title: "YOU Staged the 21:58 Vanishing",
              summary:
                "You diverted turbine power to silence the siren, locked Lukas behind the cavern bulkhead after he refused to surrender the 1986 survey, and coordinated with Evelyn Brandt to make it look like the 33-year curse.",
              cautionNote: "Keep your turbine logs obscured and cast suspicion on the Watchmaker or Archivist.",
            },
            objectiveOverride: {
              id: "obj-ft-var1-culprit",
              title: "Escape Detection",
              description: "Prevent investigators from linking the 21:58 power diversion to the secondary cavern bulkhead.",
              isSecret: true,
            },
          },
          7: {
            secretOverride: {
              id: "sec-ft-var1-accomplice",
              title: "Accomplice to the Cover-Up",
              summary:
                "You gave Henrik the '2052' pocket watch from your family vault to plant outside Gate 04 so the town would blame the 33-year anomaly instead of your land covenant.",
              cautionNote: "Protect Henrik's alibi without exposing your own connection to the watch.",
            },
          },
          4: {
            extraKnowledge: [
              {
                id: "kn-ft-var1-witness",
                eraLabel: "2019",
                timestampLabel: "Nov 04, 2019 · 21:57",
                title: "Spillway Warning Klaxon",
                summary: "One minute before the blackout, you heard a heavy steel turbine valve close beneath the quarry cliff—not storm thunder.",
              },
            ],
          },
        },
      },
      {
        id: "var-clinic-paradox",
        internalLabel: "The 2010 Fingerprint Paradox",
        culpritSlotIndex: 5, // Clinic Physician
        accompliceSlotIndex: 3, // Retired Watchmaker
        motiveSummary:
          "Lukas realized the unnamed 2010 clinic traveler was his own older self—and planned to expose Dr. Sato's falsified death certificate.",
        methodSummary:
          "Dr. Sato sedated Lukas at the clinic under the guise of treating his tinnitus, moved him to the hidden quarantine cellar, and had the Watchmaker drop the 2052 timepiece at Gate 04 as misdirection.",
        hiddenTwistSummary:
          "Lukas is still alive—hidden inside the clinic's old subterranean cellar while everyone searches the limestone caverns.",
        slotOverrides: {
          5: {
            alibiOverride:
              "Claim you were doing dispensary inventory alone—in reality, Lukas came to your clinic at 21:40 and never walked back out.",
            secretOverride: {
              id: "sec-ft-var2-culprit",
              title: "YOU Hid Lukas in the Clinic Cellar",
              summary:
                "When Lukas confronted you with the 2010 fingerprint file, you sedated him to buy time and enlisted Arthur Kemp to stage the scene at Cavern Gate 04.",
              cautionNote: "Deflect all attention toward the quarry caverns and keep investigators away from the clinic dispensary logs.",
            },
            objectiveOverride: {
              id: "obj-ft-var2-culprit",
              title: "Keep the Clinic Cellar Undiscovered",
              description: "Convince the group Lukas vanished inside Tunnel 04 before anyone audits your sedative inventory.",
              isSecret: true,
            },
          },
          3: {
            secretOverride: {
              id: "sec-ft-var2-accomplice",
              title: "Staged Artifact at Gate 04",
              summary:
                "Dr. Sato promised to protect the temporal anomaly if you placed the '2052' pocket watch outside Cavern Gate 04 during the blackout.",
              cautionNote: "If anyone checks your muddy boots against Gate 04, your alibi at the bell tower collapses.",
            },
          },
          0: {
            extraKnowledge: [
              {
                id: "kn-ft-var2-witness",
                eraLabel: "2019",
                timestampLabel: "Nov 04, 2019 · 21:39",
                title: "Clinic Appointment Slip",
                summary: "Lukas left an appointment reminder on his archive desk: 'Clinic side entrance — 21:40 sharp. Bring 2010 prints.'",
              },
            ],
          },
        },
      },
      {
        id: "var-warden-seal",
        internalLabel: "The Unbolted Ridge Shaft",
        culpritSlotIndex: 6, // Forest Warden
        accompliceSlotIndex: 0, // Town Archivist
        motiveSummary:
          "Lukas intended to activate the acoustic chamber inside Tunnel 04 to test the 33-year loop—risking another town-wide catastrophe like 1986.",
        methodSummary:
          "The Forest Warden intercepted Lukas via the unbolted northern ventilation shaft, confiscated his tin box, and sealed him inside the old ranger bunker while the Archivist removed Page 44 to erase the coordinates.",
        hiddenTwistSummary:
          "The culprit acted out of grim conviction to save Kestrel Hollow from repeating 1986, believing Lukas had gone too far.",
        slotOverrides: {
          6: {
            alibiOverride:
              "Claim you were clearing storm timber on Ridge Trail B—actually you entered Tunnel 04 through the top shaft to intercept Lukas.",
            secretOverride: {
              id: "sec-ft-var3-culprit",
              title: "YOU Intercepted Lukas in Tunnel 04",
              summary:
                "You couldn't let Lukas trigger another 1986 disaster. You dropped in via the ventilation shaft, locked him in the old forestry bunker, and had Clara erase the shaft coordinates from the 1986 ledger.",
              cautionNote: "Hide the existence of the northern ventilation shaft at all costs.",
            },
            objectiveOverride: {
              id: "obj-ft-var3-culprit",
              title: "Keep the Tunnel Coordinates Buried",
              description: "Avoid conviction while ensuring nobody learns how to reopen the acoustic chamber.",
              isSecret: true,
            },
          },
          0: {
            secretOverride: {
              id: "sec-ft-var3-accomplice",
              title: "Erasing the Shaft Coordinates",
              summary:
                "Tomas warned you Lukas was about to trigger the 1986 anomaly again. You tore out Page 44 of the quarry ledger so nobody else could find the northern shaft.",
              cautionNote: "Protect Tomas without exposing your tampered 1986 ledger.",
            },
          },
          2: {
            extraKnowledge: [
              {
                id: "kn-ft-var3-witness",
                eraLabel: "2019",
                timestampLabel: "Nov 04, 2019 · 22:14",
                title: "Pine Resin on the Steel Lock",
                summary: "Gate 04's padlock was dry on the outside, yet fresh pine-resin boot marks led downhill from the cliff ridge above.",
              },
            ],
          },
        },
      },
    ],
    endings: [
      {
        id: "end-ft-justice",
        title: "The Bell Falls Silent",
        tone: "justice",
        epilogueText:
          "The investigators expose both the culprit and the generational cover-up across 1986, 2010, and 2019—breaking Kestrel Hollow's silence.",
      },
      {
        id: "end-ft-wrongful",
        title: "Echoes of 1986",
        tone: "wrongful_accusation",
        epilogueText:
          "An innocent local takes the blame while the real orchestrator walks free—and the brass pocket watch ticks steadily toward 2052.",
      },
    ],
  },
  {
    mysteryId: "kestrel-sunken-chapel",
    themeId: "the-forgotten-town",
    title: "Ashes of the Sunken Chapel",
    settingName: "Kestrel Hollow Reservoir",
    tagline: "When the reservoir recedes, a flooded study reveals an impossible autopsy.",
    incitingIncident:
      "After an unprecedented autumn drought lowers Kestrel Reservoir by forty feet, the stone belfry of Old Kestrel emerges from the mud. Inside its dry iron vault lies a waterproof dossier stamped 1986—containing a signed autopsy report for Estate Counsel Martin Brandt, who attended last night's town dinner alive before turning up dead on the reservoir steps at dawn.",
    subjectLabel: "Murder Victim",
    subjectName: "Martin Brandt",
    subjectRole: "Brandt Estate Legal Counsel",
    lastSeenSummary: "Left the heritage dinner at 21:20 after receiving a water-stained envelope from 1986.",
    publicFacts: [
      "The drought exposed the sunken chapel vault for the first time since the valley was flooded in 1987.",
      "The 1986 autopsy report lists the exact cause of death Martin suffered this morning.",
      "Only one rowboat left the north dock between midnight and 04:00.",
      "Every investigator present had a financial, medical, or archival tie to Old Kestrel.",
    ],
    eras: [
      {
        id: "era-1986",
        label: "1986",
        order: 0,
        description: "The final weeks before Old Kestrel was flooded to build the hydroelectric reservoir.",
      },
      {
        id: "era-2019",
        label: "2019",
        order: 1,
        description: "The drought exposes the sunken belfry—and Martin Brandt's dawn murder mirrors a 33-year-old file.",
      },
      {
        id: "era-2052",
        label: "2052",
        order: 2,
        description: "Future-dated marginalia discovered inside the waterproof chapel dossier.",
      },
    ],
    locations: [
      {
        id: "loc-belfry",
        name: "Sunken Chapel Belfry",
        eraLabel: "1986 · 2019",
        description: "Silt-caked pews and the dry iron vault holding the impossible 1986 autopsy dossier.",
        isRestricted: false,
      },
      {
        id: "loc-dock",
        name: "North Reservoir Boathouse",
        eraLabel: "2019",
        description: "A damp cedar rowboat with fresh mud on its oars and a torn coat button under the bench.",
        isRestricted: false,
      },
      {
        id: "loc-manor",
        name: "Brandt Manor Library",
        eraLabel: "1986 · 2019",
        description: "Wall-to-wall property deeds, burnt fireplace ash, and Martin's unlocked leather briefcase.",
        isRestricted: false,
      },
      {
        id: "loc-clinic-morgue",
        name: "Clinic Cold Locker",
        eraLabel: "1986 · 2019",
        description: "Contains both today's toxicology swabs and archived 1986 ink stamps.",
        isRestricted: true,
        unlockHint: "Requires Physician authorization or Detective warrant.",
      },
    ],
    baseEvents: [],
    baseEvidence: [],
    roles: KESTREL_BASE_ROLES,
    variants: [
      {
        id: "var-chapel-trustee",
        internalLabel: "The Forged 1986 Inheritance",
        culpritSlotIndex: 7,
        accompliceSlotIndex: 5,
        motiveSummary:
          "Martin discovered the original 1986 chapel deed naming another family as rightful owner of the reservoir—and threatened to dissolve the Brandt Trust.",
        methodSummary:
          "Evelyn met Martin at the boathouse, staged his death to match a planted 1986 autopsy file drafted with Dr. Sato's vintage ink stamp.",
        hiddenTwistSummary:
          "The 1986 file's '2052' stamp wasn't forged by Evelyn—someone else added it inside the vault before she arrived.",
        slotOverrides: {
          7: {
            secretOverride: {
              id: "sec-ch-var1-culprit",
              title: "YOU Planted the Chapel Dossier",
              summary:
                "You arranged Martin's death at the reservoir steps and used Dr. Sato's 1986 clinic stamp to make the autopsy file look like a temporal impossibility.",
              cautionNote: "Keep attention focused on the supernatural date rather than the boathouse mud.",
            },
          },
          5: {
            secretOverride: {
              id: "sec-ch-var1-accomplice",
              title: "The Vintage 1986 Clinic Stamp",
              summary:
                "You lent Evelyn your predecessor's 1986 rubber seal to clear your clinic's debt—never realizing she would use it to stage a murder.",
              cautionNote: "If anyone inspects the clinic ink pad, your involvement will surface.",
            },
          },
        },
      },
      {
        id: "var-chapel-watchmaker",
        internalLabel: "The Foreclosed Belfry",
        culpritSlotIndex: 3,
        accompliceSlotIndex: 1,
        motiveSummary:
          "Martin engineered the 1986 flooding that destroyed Arthur's original home and killed his sister—and the drought finally exposed the proof.",
        methodSummary:
          "Arthur rowed Martin out to the exposed belfry with Henrik's spillway timing chart and left him trapped as the dawn intake gate opened.",
        hiddenTwistSummary:
          "Henrik deliberately delayed the spillway warning horn by four minutes to give Arthur time to row back unseen.",
        slotOverrides: {
          3: {
            secretOverride: {
              id: "sec-ch-var2-culprit",
              title: "YOU Lured Martin to the Belfry",
              summary:
                "You sent Martin the water-stained 1986 letter knowing he would row out to destroy the deed—and waited for him inside the sunken vault.",
              cautionNote: "Ensure no one matches the torn wool thread in the boathouse to your coat.",
            },
          },
          1: {
            secretOverride: {
              id: "sec-ch-var2-accomplice",
              title: "Delayed Spillway Horn",
              summary:
                "You gave Arthur the dawn spillway schedule and silenced the intake warning klaxon for four minutes.",
              cautionNote: "Hide the spillway telemetry printout from the Detective.",
            },
          },
        },
      },
    ],
    endings: [
      {
        id: "end-ch-justice",
        title: "Waters Recede",
        tone: "justice",
        epilogueText: "The forged 1986 autopsy is unmasked and the true murderer of Martin Brandt is brought to light.",
      },
    ],
  },
];
