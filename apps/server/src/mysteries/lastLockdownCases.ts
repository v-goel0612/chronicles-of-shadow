import type { CaseTemplate, CharacterRoleTemplate } from "./types.js";

/**
 * Shared 8-character base roster for Meridian Bio-Academy (The Last Lockdown).
 * 100% original characters, relationships, and survival-mystery secrets.
 */
const LOCKDOWN_BASE_ROLES: CharacterRoleTemplate[] = [
  {
    slotIndex: 0,
    archetypeId: "ll-president",
    personalityTraits: ["decisive", "protective", "image-conscious"],
    speakingStyle: "Authoritative and urgent; tries to organize survivors while hiding panic.",
    backgroundStory:
      "Student Council Chair who discovered last month that the academy's east annex was running classified virology trials funded by a private defense board.",
    publicInfo: [
      "Holds the campus master floorplan and student dormitory roster.",
      "Sounded the intercom evacuation alert two minutes after lockdown began.",
    ],
    baseAlibi:
      "Claims to have been locking the auditorium stairwell doors from Hour +05:40 to Hour +06:15.",
    relationships: [
      {
        targetSlotIndex: 1,
        publicLabel: "Classmate & Lab Partner",
        hiddenTension: "Hana warned you two weeks ago not to enter Wing Zero—then stopped answering your texts.",
        initialTrust: 15,
      },
      {
        targetSlotIndex: 5,
        publicLabel: "New Transfer Student",
        hiddenTension: "You noticed Devon's student ID barcode has an admin-level clearance prefix.",
        initialTrust: -30,
      },
    ],
    baseSecret: {
      id: "sec-ll-0",
      title: "The Stolen Annex Keycard Copy",
      summary:
        "Three days ago, you cloned the chemistry lab access card so you could photograph Wing Zero's funding binders for the student paper.",
      cautionNote: "Admitting you cloned a badge immediately puts you in the frame for the Wing Zero breach.",
    },
    baseKnowledge: [
      {
        id: "kn-ll-0-a",
        eraLabel: "Day 0",
        timestampLabel: "Day 0 · 09:12",
        title: "Premature Steel Shutter Drop",
        summary: "Wing Zero's blast doors sealed four minutes BEFORE the campus-wide pathogen alarm actually triggered.",
      },
    ],
    personalObjective: {
      id: "obj-ll-0",
      title: "Protect the Remaining Students",
      description: "Expose who triggered the Wing Zero incident without revealing your cloned annex badge.",
      isSecret: true,
    },
  },
  {
    slotIndex: 1,
    archetypeId: "ll-intern",
    personalityTraits: ["brilliant", "anxious", "guarded"],
    speakingStyle: "Precise scientific vocabulary; hesitates when asked about Sample 07.",
    backgroundStory:
      "Top senior student selected as Chief Virologist Dr. Yoon's sole research intern inside Biosafety Wing Zero.",
    publicInfo: [
      "Worked directly beside Dr. Yoon up until twenty minutes before lockdown.",
      "Knows the sterilization sequence for the cleanroom airlock.",
    ],
    baseAlibi:
      "States she was washing glassware in Prep Room B when the containment alarm trapped her outside Wing Zero.",
    relationships: [
      {
        targetSlotIndex: 3,
        publicLabel: "Faculty Mentor",
        hiddenTension: "Instructor Kwon confronted Dr. Yoon on Day -14 over missing cryo-reagents.",
        initialTrust: -20,
      },
      {
        targetSlotIndex: 4,
        publicLabel: "Infirmary Contact",
        hiddenTension: "Nurse Morales secretly asked you for an antiviral dosage chart six hours before lockdown.",
        initialTrust: 10,
      },
    ],
    baseSecret: {
      id: "sec-ll-1",
      title: "Deleted Cold-Storage Audit",
      summary:
        "On Day -14, you accidentally logged a freezer temperature failure and deleted the alert rather than lose your scholarship.",
      cautionNote: "If anyone finds out you wiped lab telemetry, they'll assume you caused the outbreak or covered up a murder.",
    },
    baseKnowledge: [
      {
        id: "kn-ll-1-a",
        eraLabel: "Day -14",
        timestampLabel: "Day -14 · 19:45",
        title: "Missing Vial from Rack C",
        summary: "One sealed vial of Strain M-07 vanished two weeks ago—and only three people knew the manual override PIN.",
      },
      {
        id: "kn-ll-1-b",
        eraLabel: "Hour +06",
        timestampLabel: "Hour +06 · 00:04",
        title: "Ghost Badge Swipe",
        summary: "Dr. Yoon's badge swiped OUT of Wing Zero while her body was already locked inside the cleanroom.",
      },
    ],
    personalObjective: {
      id: "obj-ll-1",
      title: "Clear Your Lab Record",
      description: "Prove who stole Dr. Yoon's credentials while keeping your Day -14 telemetry deletion hidden.",
      isSecret: true,
    },
  },
  {
    slotIndex: 2,
    archetypeId: "ll-security",
    personalityTraits: ["vigilant", "blunt", "distrustful"],
    speakingStyle: "Clipped radio-style phrasing; watches doors and timestamps obsessively.",
    backgroundStory:
      "Former hospital security lead hired to guard Meridian Bio-Academy's night shift and oversee the electronic keycard dispatch console.",
    publicInfo: [
      "Controls the security camera archive and corridor lockdown console.",
      "Reported his own master override card missing at Hour +05:30.",
    ],
    baseAlibi:
      "Monitoring the main security booth until the Hour +06 blackout forced him to manually bolt Hallway C.",
    relationships: [
      {
        targetSlotIndex: 6,
        publicLabel: "Tech Counterpart",
        hiddenTension: "Sora has remote root access to the badge server and ran an unexplained patch during the blackout.",
        initialTrust: -25,
      },
      {
        targetSlotIndex: 7,
        publicLabel: "External Oversight",
        hiddenTension: "Auditor Sterling arrived unannounced and demanded the unedited CCTV hard drives.",
        initialTrust: -15,
      },
    ],
    baseSecret: {
      id: "sec-ll-2",
      title: "The Unlogged Side-Gate Entry",
      summary:
        "You accepted a cash payout two weeks ago to disable the east delivery gate camera for twenty minutes on Day -14.",
      cautionNote: "Admitting you took a bribe to blind a camera destroys your credibility.",
    },
    baseKnowledge: [
      {
        id: "kn-ll-2-a",
        eraLabel: "Hour +06",
        timestampLabel: "Hour +06 · 00:08",
        title: "Manual Airlock Reset",
        summary: "During the 12-minute blackout, Wing Zero's airlock ran on its independent battery—meaning someone manually cycled it in the dark.",
      },
    ],
    personalObjective: {
      id: "obj-ll-2",
      title: "Recover the Master Override Card",
      description: "Find who stole your master keycard without exposing your Day -14 camera blind-spot.",
      isSecret: true,
    },
  },
  {
    slotIndex: 3,
    archetypeId: "ll-teacher",
    personalityTraits: ["methodical", "cynical", "bitter"],
    speakingStyle: "Measured, sharp-tongued, lectures when cornered.",
    backgroundStory:
      "Veteran chemistry instructor who originally co-authored the research paper that Dr. Yoon later patented under Meridian Bio-Academy's private wing.",
    publicInfo: [
      "Filed two formal safety complaints against Wing Zero before lockdown.",
      "Has chemical stockroom keys adjacent to the research annex.",
    ],
    baseAlibi:
      "Claims he sheltered in Chemistry Lab 204 sealing air vents with wet towels during the blackout.",
    relationships: [
      {
        targetSlotIndex: 1,
        publicLabel: "Former Top Student",
        hiddenTension: "Hana chose Dr. Yoon's secretive Wing Zero fellowship over your ethics warning.",
        initialTrust: -15,
      },
      {
        targetSlotIndex: 7,
        publicLabel: "Whistleblower Contact",
        hiddenTension: "You were the anonymous source who tipped off Auditor Sterling—and now you're trapped with the fallout.",
        initialTrust: 20,
      },
    ],
    baseSecret: {
      id: "sec-ll-3",
      title: "Neutralizing Agent in Your Coat",
      summary:
        "You synthesized an unauthorized chemical sedative in Lab 204 yesterday—identical to traces found near Wing Zero's ventilation duct.",
      cautionNote: "You made it for emergency defense, but it looks damning next to a locked-room murder.",
    },
    baseKnowledge: [
      {
        id: "kn-ll-3-a",
        eraLabel: "Day -14",
        timestampLabel: "Day -14 · 16:30",
        title: "Missing Halothane Cylinders",
        summary: "Two canisters of rapid-onset sedative gas vanished from the chemistry annex exactly fourteen days ago.",
      },
    ],
    personalObjective: {
      id: "obj-ll-3",
      title: "Expose Wing Zero's True Purpose",
      description: "Bring down the culprit and publish Dr. Yoon's redacted research logs without getting framed for the sedative.",
      isSecret: true,
    },
  },
  {
    slotIndex: 4,
    archetypeId: "ll-nurse",
    personalityTraits: ["compassionate", "resilient", "quietly calculating"],
    speakingStyle: "Steady triage tone; observes physical telltale signs like pulse and bruising.",
    backgroundStory:
      "Head infirmary clinician who treated the academy's first fever case—an unnamed night courier whose intake chart disappeared overnight.",
    publicInfo: [
      "Pronounced Dr. Yoon dead through the cleanroom observation glass at Hour +18.",
      "Maintains the locked infirmary medicine cabinet.",
    ],
    baseAlibi:
      "Attending quarantined students in Infirmary Ward B throughout the blackout.",
    relationships: [
      {
        targetSlotIndex: 0,
        publicLabel: "Student Liaison",
        hiddenTension: "Ji-Hoon knows you locked Ward B from the inside during the blackout while someone pounded on the door.",
        initialTrust: -10,
      },
      {
        targetSlotIndex: 2,
        publicLabel: "Emergency Partner",
        hiddenTension: "Marcus refused to tell you who authorized moving Patient Zero out of the infirmary.",
        initialTrust: -20,
      },
    ],
    baseSecret: {
      id: "sec-ll-4",
      title: "The Hidden Quarantine Chart",
      summary:
        "You hid Patient Zero's blood panel under a floor tile because it showed the patient was immune—meaning someone engineered a cure before the outbreak.",
      cautionNote: "Revealing the immunity chart could trigger a violent scramble among desperate survivors.",
    },
    baseKnowledge: [
      {
        id: "kn-ll-4-a",
        eraLabel: "Hour +18",
        timestampLabel: "Hour +18 · 00:15",
        title: "Time-of-Death Discrepancy",
        summary: "Lividity visible through the cleanroom glass suggests Dr. Yoon died during the Hour +06 blackout—hours before her badge swiped out.",
      },
    ],
    personalObjective: {
      id: "obj-ll-4",
      title: "Keep the Immunity Data Safe",
      description: "Identify Dr. Yoon's killer so the real antidote protocol reaches outside authorities intact.",
      isSecret: true,
    },
  },
  {
    slotIndex: 5,
    archetypeId: "ll-transfer",
    personalityTraits: ["adaptable", "aloof", "hyper-alert"],
    speakingStyle: "Casual on the surface, but notices exits, camera angles, and lies instantly.",
    backgroundStory:
      "Arrived at Meridian Bio-Academy only three days ago with a sealed transfer transcript signed directly by the board chairman.",
    publicInfo: [
      "Has no prior history with Dr. Yoon—at least on paper.",
      "Was found near the east stairwell minutes after the blackout ended.",
    ],
    baseAlibi:
      "Claims to have gotten lost looking for the rooftop emergency signal kit during the power outage.",
    relationships: [
      {
        targetSlotIndex: 7,
        publicLabel: "Supposed Stranger",
        hiddenTension: "Rachel recognized you instantly—because you both worked for the same private bio-audit agency.",
        initialTrust: -25,
      },
      {
        targetSlotIndex: 0,
        publicLabel: "Suspicious Classmate",
        hiddenTension: "Ji-Hoon is close to uncovering that your student enrollment papers are fabricated.",
        initialTrust: -20,
      },
    ],
    baseSecret: {
      id: "sec-ll-5",
      title: "Undercover Corporate Investigator",
      summary:
        "You are not a high school transfer student. You were planted at Meridian three days ago to locate a stolen research drive before external inspectors arrived.",
      cautionNote: "If survivors learn you are using a fake identity, you become prime suspect number one.",
    },
    baseKnowledge: [
      {
        id: "kn-ll-5-a",
        eraLabel: "Hour +06",
        timestampLabel: "Hour +06 · 00:09",
        title: "Voice on Emergency Channel 4",
        summary: "Your covert earpiece picked up an unencrypted burst on Channel 4: 'Cleanroom sealed. Wipe the secondary badge log now.'",
      },
    ],
    personalObjective: {
      id: "obj-ll-5",
      title: "Maintain Your Cover Identity",
      description: "Solve Dr. Yoon's murder while preventing the group from exposing your undercover agency badge.",
      isSecret: true,
    },
  },
  {
    slotIndex: 6,
    archetypeId: "ll-technician",
    personalityTraits: ["analytical", "quiet", "pragmatic"],
    speakingStyle: "Minimal words, cites system logs, timestamps, and circuit relays.",
    backgroundStory:
      "Maintains Meridian's backup diesel generators, HVAC dampers, and biometric door servers across the subterranean service tunnels.",
    publicInfo: [
      "Restored emergency generator power after the 12-minute blackout at Hour +06.",
      "Has diagnostic terminal access to all facility door relays.",
    ],
    baseAlibi:
      "Working inside Generator Sub-Level B trying to restart Relay 4 during the blackout.",
    relationships: [
      {
        targetSlotIndex: 2,
        publicLabel: "Security Colleague",
        hiddenTension: "Marcus blames you for the 12-minute blackout, even though the trip command came from his booth.",
        initialTrust: -20,
      },
      {
        targetSlotIndex: 1,
        publicLabel: "Lab Contact",
        hiddenTension: "Hana asked you two days ago how long Wing Zero's airlock logs stay cached before overwriting.",
        initialTrust: -10,
      },
    ],
    baseSecret: {
      id: "sec-ll-6",
      title: "Unpatched Biometric Backdoor",
      summary:
        "You left a maintenance spoof script on the door server so you wouldn't have to walk upstairs to reset jammed keypads—and someone ran it at Hour +06.",
      cautionNote: "Your shortcut handed the killer the exact tool to forge Dr. Yoon's badge swipe.",
    },
    baseKnowledge: [
      {
        id: "kn-ll-6-a",
        eraLabel: "Hour +06",
        timestampLabel: "Hour +06 · 00:01",
        title: "Deliberate Breaker Short",
        summary: "The Hour +06 power failure wasn't a generator fault—a copper wire bridged Breaker Panel 2 on the ground floor.",
      },
    ],
    personalObjective: {
      id: "obj-ll-6",
      title: "Trace Who Used Your Backdoor",
      description: "Catch whoever exploited your biometric maintenance script before security blames you.",
      isSecret: true,
    },
  },
  {
    slotIndex: 7,
    archetypeId: "ll-inspector",
    personalityTraits: ["commanding", "skeptical", "unflinching"],
    speakingStyle: "Formal, legalistic, presses hard on procedural violations.",
    backgroundStory:
      "Federal biosafety compliance auditor who arrived forty minutes before lockdown after receiving an anonymous dossier warning of illegal human trials inside Wing Zero.",
    publicInfo: [
      "Ordered Wing Zero sealed pending immediate federal inspection.",
      "Was arguing loudly with Dr. Yoon twenty minutes before containment triggered.",
    ],
    baseAlibi:
      "Reviewing redacted compliance binders in the Administration Office until the emergency shutters dropped.",
    relationships: [
      {
        targetSlotIndex: 3,
        publicLabel: "Faculty Witness",
        hiddenTension: "Instructor Kwon sent you the anonymous whistleblower packet—yet he's hiding something about Day -14.",
        initialTrust: 15,
      },
      {
        targetSlotIndex: 5,
        publicLabel: "Unlisted Operative",
        hiddenTension: "You know Devon Brooks is an unregistered corporate plant sent to bury evidence ahead of your audit.",
        initialTrust: -35,
      },
    ],
    baseSecret: {
      id: "sec-ll-7",
      title: "Unauthorized Lockdown Override",
      summary:
        "You secretly entered the quarantine code five minutes early to prevent anyone from smuggling Strain M-07 off campus—trapping everyone inside.",
      cautionNote: "If panicked survivors learn you locked the doors early, they will turn on you.",
    },
    baseKnowledge: [
      {
        id: "kn-ll-7-a",
        eraLabel: "Day 0",
        timestampLabel: "Day 0 · 09:05",
        title: "Dr. Yoon's Final Warning",
        summary: "Minutes before lockdown, Dr. Yoon whispered to you: 'Don't trust the badge logs—someone inside Wing Zero has a seventh card.'",
      },
    ],
    personalObjective: {
      id: "obj-ll-7",
      title: "Secure Evidence for Federal Prosecution",
      description: "Identify Dr. Yoon's killer and keep your early lockdown override confidential until rescue arrives.",
      isSecret: true,
    },
  },
];

export const LAST_LOCKDOWN_CASES: CaseTemplate[] = [
  {
    mysteryId: "lockdown-wing-zero",
    themeId: "the-last-lockdown",
    title: "Protocol Wing Zero",
    settingName: "Meridian Bio-Academy",
    tagline: "A locked biosafety chamber, a dead lead scientist, and a forged keycard sweep.",
    incitingIncident:
      "Eighteen hours after automated steel shutters sealed Meridian Bio-Academy under emergency bio-containment, Chief Virologist Dr. Soo-Jin Yoon was discovered dead inside Cleanroom Wing Zero—locked from the inside, with her own biometric keycard still clipped to her lab coat. Yet the facility server recorded her badge swiping OUT of the chamber during the Hour +06 blackout.",
    subjectLabel: "Deceased Researcher",
    subjectName: "Dr. Soo-Jin Yoon",
    subjectRole: "Chief Virologist, Biosafety Wing Zero",
    lastSeenSummary: "Entered Cleanroom Wing Zero alone at Hour +05:45 carrying an encrypted sample drive.",
    publicFacts: [
      "Wing Zero's steel blast shutters remain sealed until external hazmat clearance arrives.",
      "A 12-minute backup generator blackout hit the entire east wing at Hour +06.",
      "Dr. Yoon's badge still sat inside her pocket when her body was spotted through the observation glass.",
      "Facility records show a contradictory swipe-out using Dr. Yoon's ID during the blackout.",
    ],
    eras: [
      {
        id: "era-d14",
        label: "Day -14",
        order: 0,
        description: "Missing lab reagents, an unlogged delivery gate blind-spot, and a vanished Strain M-07 vial.",
      },
      {
        id: "era-d0",
        label: "Day 0",
        order: 1,
        description: "Auditor Sterling's surprise arrival, a heated confrontation, and automated steel shutters dropping early.",
      },
      {
        id: "era-h06",
        label: "Hour +06",
        order: 2,
        description: "Twelve minutes of total darkness, a bridged ground-floor breaker, and the impossible badge swipe.",
      },
      {
        id: "era-h18",
        label: "Hour +18",
        order: 3,
        description: "Present hour: Dr. Yoon discovered inside Cleanroom Wing Zero with conflicting witness testimonies.",
      },
    ],
    locations: [
      {
        id: "loc-wing-zero",
        name: "Biosafety Wing Zero Glass Gallery",
        eraLabel: "Day 0 · Hour +18",
        description: "Reinforced observation corridor overlooking the sealed cleanroom and biometric keypad.",
        isRestricted: false,
      },
      {
        id: "loc-security",
        name: "Security Dispatch Booth",
        eraLabel: "Day -14 · Hour +06",
        description: "Banks of frozen CCTV feeds, missing master keycard hook, and door-swipe audit printers.",
        isRestricted: false,
      },
      {
        id: "loc-infirmary",
        name: "Infirmary Ward B",
        eraLabel: "Day 0 · Hour +18",
        description: "Quarantine cots, missing Patient Zero intake folder, and locked medical supply cabinets.",
        isRestricted: false,
      },
      {
        id: "loc-chem-lab",
        name: "Chemistry Annex 204",
        eraLabel: "Day -14 · Hour +06",
        description: "Fume hoods, empty sedative cylinder racks, and vent shafts connecting toward Wing Zero.",
        isRestricted: false,
      },
      {
        id: "loc-generator",
        name: "Generator Sub-Level B",
        eraLabel: "Hour +06",
        description: "Diesel relays, a scorched copper jumper wire on Panel 2, and biometric server diagnostics.",
        isRestricted: true,
        unlockHint: "Requires Facility Tech access or breaker-panel clue.",
      },
      {
        id: "loc-rooftop",
        name: "Rooftop Emergency Radio Shack",
        eraLabel: "Hour +06 · Hour +18",
        description: "Holds the recorded emergency Channel 4 radio loops and stairwell swipe timestamps.",
        isRestricted: true,
        unlockHint: "Requires Master Override Card or stairwell unlock code.",
      },
    ],
    baseEvents: [],
    baseEvidence: [],
    roles: LOCKDOWN_BASE_ROLES,
    variants: [
      {
        id: "var-ll-tech-spoof",
        internalLabel: "The Biometric Backdoor Murder",
        culpritSlotIndex: 6, // Facility Systems Tech
        accompliceSlotIndex: 2, // Night Security Officer
        motiveSummary:
          "Dr. Yoon discovered Sora and Marcus had sold Strain M-07 telemetry through the blinded Day -14 delivery gate and was preparing to hand the encrypted drive to Auditor Sterling.",
        methodSummary:
          "Sora shorted Breaker Panel 2 to start the Hour +06 blackout, flooded Wing Zero's ventilation duct with missing halothane sedative, and used the biometric backdoor script to forge Dr. Yoon's swipe-out while Marcus wiped the corridor cameras.",
        hiddenTwistSummary:
          "Marcus's 'stolen' master override card was never stolen—he handed it to Sora to seal the rooftop radio logs.",
        slotOverrides: {
          6: {
            alibiOverride:
              "Claim you were restarting Relay 4 during the blackout—in reality, you triggered the short yourself to run the Wing Zero vent release and forge the badge swipe.",
            secretOverride: {
              id: "sec-ll-var1-culprit",
              title: "YOU Triggered the Blackout & Forged the Swipe",
              summary:
                "Dr. Yoon found out you and Marcus leaked Wing Zero data on Day -14. You bridged Breaker Panel 2, released sedative into the cleanroom duct, and ran your backdoor script to falsify her badge log.",
              cautionNote: "Blame the blackout on an overload and steer suspicion onto the Transfer Student or Chemistry Instructor.",
            },
            objectiveOverride: {
              id: "obj-ll-var1-culprit",
              title: "Keep the Door Server Clean",
              description: "Avoid conviction by pinning the forged badge log on the cloned student card or undercover operative.",
              isSecret: true,
            },
          },
          2: {
            secretOverride: {
              id: "sec-ll-var1-accomplice",
              title: "The 'Missing' Master Override Card",
              summary:
                "Nobody stole your master card—you gave it to Sora and deleted ten minutes of Hallway C footage so Dr. Yoon couldn't expose our Day -14 payout.",
              cautionNote: "Back up Sora's generator timeline without exposing the deleted CCTV gap.",
            },
          },
          1: {
            extraKnowledge: [
              {
                id: "kn-ll-var1-witness",
                eraLabel: "Hour +06",
                timestampLabel: "Hour +06 · 00:03",
                title: "HVAC Damper Whine",
                summary: "Three minutes into the blackout, Wing Zero's intake damper opened on manual maintenance power—something only the basement terminal can command.",
              },
            ],
          },
        },
      },
      {
        id: "var-ll-intern-coverup",
        internalLabel: "The Frozen Vial Cover-Up",
        culpritSlotIndex: 1, // Virology Intern
        accompliceSlotIndex: 3, // Chemistry Instructor
        motiveSummary:
          "Dr. Yoon discovered Hana's deleted Day -14 freezer alert and realized Instructor Kwon had secretly helped her hide the degraded Strain M-07 batch.",
        methodSummary:
          "Instructor Kwon supplied the missing Lab 204 sedative canister; Hana vented it through Prep Room B's pass-through hatch during the blackout and ran a spoofed badge replay from the prep terminal.",
        hiddenTwistSummary:
          "Kwon originally reported Wing Zero to Auditor Sterling hoping to force an evacuation—only turning lethal when Dr. Yoon threatened to implicate both of them.",
        slotOverrides: {
          1: {
            alibiOverride:
              "Claim you were trapped in Prep Room B—you actually used Prep Room B's pass-through hatch to lock Dr. Yoon inside Wing Zero during the blackout.",
            secretOverride: {
              id: "sec-ll-var2-culprit",
              title: "YOU Sealed Dr. Yoon in Wing Zero",
              summary:
                "When Dr. Yoon uncovered your Day -14 telemetry cover-up, you and Instructor Kwon used the Lab 204 sedative canister through the prep hatch and spoofed her exit swipe.",
              cautionNote: "Keep everyone focused on the Transfer Student's fake ID and Auditor Sterling's argument with Dr. Yoon.",
            },
            objectiveOverride: {
              id: "obj-ll-var2-culprit",
              title: "Survive the Inquiry Unmasked",
              description: "Prevent anyone from connecting Prep Room B's pass-through hatch to the sedative traces.",
              isSecret: true,
            },
          },
          3: {
            secretOverride: {
              id: "sec-ll-var2-accomplice",
              title: "Supplied the Lab 204 Sedative",
              summary:
                "You provided Hana the sedative canister from Chemistry Annex 204 to incapacitate Dr. Yoon before she destroyed both your careers—and now you're in far too deep.",
              cautionNote: "Deny any access to Wing Zero's prep corridor during the blackout.",
            },
          },
          4: {
            extraKnowledge: [
              {
                id: "kn-ll-var2-witness",
                eraLabel: "Hour +18",
                timestampLabel: "Hour +18 · 00:20",
                title: "Prep Hatch Condensation",
                summary: "Through the glass gallery, you noticed faint chemical frost along the Prep Room B sample pass-through—not the main airlock.",
              },
            ],
          },
        },
      },
      {
        id: "var-ll-corporate-cleanup",
        internalLabel: "The Undercover Extraction",
        culpritSlotIndex: 5, // Transfer Student (Undercover Operative)
        accompliceSlotIndex: 7, // Safety Compliance Auditor
        motiveSummary:
          "Dr. Yoon refused to hand over the immunity cure drive to the private consortium behind the outbreak—and threatened to broadcast the raw genome from the rooftop radio.",
        methodSummary:
          "Devon intercepted Dr. Yoon in the Wing Zero airlock during the blackout, seized the encrypted drive, and used Rachel's federal lockdown override to seal the corridor.",
        hiddenTwistSummary:
          "Rachel wasn't here to prosecute the consortium—she was compromised to contain the leak before real federal teams arrived.",
        slotOverrides: {
          5: {
            alibiOverride:
              "Claim you were lost near the east stairwell—in truth, you neutralized Dr. Yoon at Wing Zero's airlock and pocketed her encrypted drive.",
            secretOverride: {
              id: "sec-ll-var3-culprit",
              title: "YOU Seized the Encrypted Drive",
              summary:
                "Your real extraction order was to silence Dr. Yoon before she reached the rooftop radio. You trapped her inside Wing Zero during the blackout and forged her swipe-out using Sora's open terminal.",
              cautionNote: "Never let anyone link you to Auditor Sterling or inspect your covert earpiece.",
            },
            objectiveOverride: {
              id: "obj-ll-var3-culprit",
              title: "Extract the Drive Unnoticed",
              description: "Deflect blame onto the academy staff until quarantine lifts.",
              isSecret: true,
            },
          },
          7: {
            secretOverride: {
              id: "sec-ll-var3-accomplice",
              title: "Compromised Federal Override",
              summary:
                "You triggered the lockdown five minutes early specifically to prevent Dr. Yoon from reaching the rooftop radio while Devon retrieved the drive.",
              cautionNote: "Use your federal authority to shut down questions about the early shutter drop.",
            },
          },
          0: {
            extraKnowledge: [
              {
                id: "kn-ll-var3-witness",
                eraLabel: "Hour +06",
                timestampLabel: "Hour +06 · 00:11",
                title: "Silent Hand-Off in the Dark",
                summary: "Just before backup lights flickered back on, you saw two silhouettes near Administration—one passing a blinking metal drive to the other.",
              },
            ],
          },
        },
      },
    ],
    endings: [
      {
        id: "end-ll-justice",
        title: "Containment Broken",
        tone: "justice",
        epilogueText:
          "The true killer and their accomplice are unmasked before hazmat teams breach the east shutters, preserving the real cure records.",
      },
      {
        id: "end-ll-wrongful",
        title: "Wing Zero Redacted",
        tone: "wrongful_accusation",
        epilogueText:
          "The wrong survivor is locked in quarantine while the real conspirators walk out with the encrypted drive.",
      },
    ],
  },
  {
    mysteryId: "lockdown-seventh-keycard",
    themeId: "the-last-lockdown",
    title: "The Seventh Keycard",
    settingName: "Meridian Bio-Academy East Wing",
    tagline: "Twelve minutes of darkness. Six contradictory radio transcripts.",
    incitingIncident:
      "During a sudden twelve-minute backup generator failure at Hour +06, quarantined witness Min-Seo Choi vanished from Infirmary Ward B. When emergency power returned, six different handheld radios had recorded six conflicting reports of who unlocked the rooftop stairwell using an unregistered seventh keycard.",
    subjectLabel: "Missing Witness",
    subjectName: "Min-Seo Choi",
    subjectRole: "Quarantined Student Witness (Ward B)",
    lastSeenSummary: "Heard warning Nurse Morales on Channel 2 that someone was climbing the service ladder.",
    publicFacts: [
      "Only six official East Wing keycards exist—yet the stairwell logged Card #07 at Hour +06:07.",
      "Every radio channel contains a 40-second static gap during the blackout.",
      "Ward B's window latches were intact, meaning Min-Seo exited through a badge-locked corridor.",
      "Survivors must decide which witness accounts are genuine and which were deliberately staged.",
    ],
    eras: [
      { id: "era-d14", label: "Day -14", order: 0, description: "Printing of an undocumented prototype keycard." },
      { id: "era-d0", label: "Day 0", order: 1, description: "Min-Seo witnesses the initial breach and is placed in Ward B." },
      { id: "era-h06", label: "Hour +06", order: 2, description: "Twelve minutes of blackout, Card #07 swipes the roof, and Min-Seo vanishes." },
      { id: "era-h18", label: "Hour +18", order: 3, description: "Conflicting radio transcripts force an emergency survivor tribunal." },
    ],
    locations: [
      {
        id: "loc-ward-b",
        name: "Infirmary Ward B",
        eraLabel: "Day 0 · Hour +06",
        description: "An unmade quarantine cot and a dropped handheld radio tuned to Channel 2.",
        isRestricted: false,
      },
      {
        id: "loc-stairwell",
        name: "East Rooftop Stairwell",
        eraLabel: "Hour +06",
        description: "Biometric reader still caching the impossible 'KEYCARD #07' access event.",
        isRestricted: false,
      },
      {
        id: "loc-dispatch",
        name: "Radio & Security Hub",
        eraLabel: "Hour +06 · Hour +18",
        description: "Six cassette loops of contradictory blackout transmissions.",
        isRestricted: false,
      },
      {
        id: "loc-roof-hatch",
        name: "Rooftop Ventilation Penthouse",
        eraLabel: "Hour +18",
        description: "Locked maintenance shelter overlooking the coastal cliff.",
        isRestricted: true,
        unlockHint: "Requires Card #07 trace or security override.",
      },
    ],
    baseEvents: [],
    baseEvidence: [],
    roles: LOCKDOWN_BASE_ROLES,
    variants: [
      {
        id: "var-sk-security",
        internalLabel: "The Unregistered Prototype Card",
        culpritSlotIndex: 2,
        accompliceSlotIndex: 4,
        motiveSummary:
          "Min-Seo saw Marcus disable the Day -14 delivery camera and threatened to broadcast it on the rooftop emergency beacon.",
        methodSummary:
          "Marcus used an unissued prototype keycard (#07) to move Min-Seo into the rooftop shelter during the blackout while Nurse Morales jammed Channel 2.",
        hiddenTwistSummary:
          "Nurse Morales helped only because Marcus convinced her Min-Seo was contagious and about to expose the entire academy.",
        slotOverrides: {
          2: {
            secretOverride: {
              id: "sec-sk-var1-culprit",
              title: "YOU Own Keycard #07",
              summary:
                "You pocketed an unissued prototype keycard months ago and used it during the blackout to hide Min-Seo in the rooftop shelter before she exposed your Day -14 bribe.",
              cautionNote: "Blame the seventh card on the Student Council President's cloned badge.",
            },
          },
          4: {
            secretOverride: {
              id: "sec-sk-var1-accomplice",
              title: "Silenced Channel 2",
              summary:
                "Marcus told you Min-Seo was breaking quarantine in a panic. You unlocked Ward B and jammed Channel 2—only realizing afterward he never meant to return her.",
              cautionNote: "Decide whether to protect Marcus or break ranks before the vote.",
            },
          },
        },
      },
      {
        id: "var-sk-president",
        internalLabel: "The Cloned Council Card",
        culpritSlotIndex: 0,
        accompliceSlotIndex: 6,
        motiveSummary:
          "Min-Seo discovered Ji-Hoon had accidentally triggered the east annex breach while sneaking into Wing Zero for the student newspaper.",
        methodSummary:
          "Ji-Hoon used the cloned keycard (logged as #07 by Sora's system) to escort Min-Seo to the roof under false pretenses and locked the stairwell door behind her.",
        hiddenTwistSummary:
          "Sora forged two fake radio transcripts to disguise the stairwell swipe timestamp.",
        slotOverrides: {
          0: {
            secretOverride: {
              id: "sec-sk-var2-culprit",
              title: "YOUR Cloned Card Is Keycard #07",
              summary:
                "Your cloned annex badge registered as Card #07. You locked Min-Seo in the rooftop shelter during the blackout because she knew you broke into Wing Zero first.",
              cautionNote: "Point suspicion at the Security Officer or Transfer Student.",
            },
          },
          6: {
            secretOverride: {
              id: "sec-sk-var2-accomplice",
              title: "Edited Radio Timestamps",
              summary:
                "You spliced forty seconds of static onto Channel 2 and Channel 4 to hide when Card #07 opened the stairwell.",
              cautionNote: "Keep anyone from auditing the raw server buffer.",
            },
          },
        },
      },
    ],
    endings: [
      {
        id: "end-sk-justice",
        title: "Signal Restored",
        tone: "justice",
        epilogueText: "The owner of Keycard #07 is exposed and Min-Seo is rescued safely from the rooftop shelter.",
      },
    ],
  },
];
