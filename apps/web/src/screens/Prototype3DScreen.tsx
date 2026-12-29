import { useCallback, useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type {
  AvatarTransformPayload,
  InterrogationSessionPayload,
  LobbySlotView,
  WorldCluePayload,
  WorldFeedbackPayload,
} from "@mystery/shared";
import { soundEngine, type AmbienceTheme } from "../audio/SoundEngine";
import { GameHudOverlay, type HudPlayerEntry } from "../components/hud/GameHudOverlay";
import { InterrogationModal } from "../components/interrogation/InterrogationModal";
import {
  DetectiveNotebook,
  type NotebookClueItem,
} from "../components/notebook/DetectiveNotebook";
import { useNotebookStore, type NotebookData } from "../components/notebook/useNotebookStore";
import { InspectionModal } from "../engine3d/InspectionModal";
import { PlayerController, type CameraMode } from "../engine3d/PlayerController";
import { RemoteAvatar } from "../engine3d/RemoteAvatar";
import {
  ForgottenHouseScene,
  getHouseColliders,
  type ActivePrompt,
} from "../engine3d/environments/ForgottenHouseScene";
import {
  getLockdownColliders,
  LockdownFacilityScene,
} from "../engine3d/environments/LockdownFacilityScene";
import { LOCKDOWN_CLUES } from "../engine3d/lockdownClues";
import { PROTOTYPE_CLUES, type PrototypeClue } from "../engine3d/prototypeClues";

export interface LiveMultiplayer3DConfig {
  mySessionId: string;
  mySlotIndex: number;
  initialSpawn: [number, number, number];
  remoteSlots: LobbySlotView[];
  drawerOpen: boolean;
  cellarDoorUnlocked: boolean;
  cellarDoorOpen: boolean;
  serverDiscoveredClues: WorldCluePayload[];
  latestServerClue: WorldCluePayload | null;
  latestServerFeedback: WorldFeedbackPayload | null;
  restoredNotebookBackup: NotebookData | null;
  activeInterrogation: InterrogationSessionPayload | null;
  isAwaitingAiReply: boolean;
  onSendTransform: (payload: AvatarTransformPayload) => void;
  onInspectObject: (clueId: string) => void;
  onInteractDoor: (doorId: string) => void;
  onShareClue: (clueId: string) => void;
  onSaveNotebookBackup: (data: NotebookData) => void;
  onConsumeLatestClue: () => void;
  onOpenInterrogation: (targetSlotIndex: number) => void;
  onAskCharacter: (targetSlotIndex: number, question: string, presentedClueId?: string) => void;
  onCloseInterrogation: () => void;
}

/** Tracks nearest roaming AI character in 3D so pressing E opens live interrogation. */
function NpcProximityTracker({
  playerPosRef,
  remoteSlots,
  onNearestNpcChange,
}: {
  playerPosRef: MutableRefObject<THREE.Vector3>;
  remoteSlots: LobbySlotView[];
  onNearestNpcChange: (prompt: ActivePrompt | null) => void;
}) {
  const lastKey = useRef("");

  useFrame(() => {
    const p = playerPosRef.current;
    let best: LobbySlotView | null = null;
    let bestDist = 2.85;

    for (const slot of remoteSlots) {
      if (slot.controlType !== "bot") continue;
      const d = Math.hypot(p.x - slot.posX, p.z - slot.posZ);
      if (d < bestDist) {
        bestDist = d;
        best = slot;
      }
    }

    const nextKey = best ? `npc:${best.slotIndex}:${best.displayName}` : "";
    if (nextKey !== lastKey.current) {
      lastKey.current = nextKey;
      onNearestNpcChange(
        best
          ? {
              kind: "npc",
              id: `npc-${best.slotIndex}`,
              label: `Question ${best.displayName} (${best.archetypeTitle})`,
              npcSlotIndex: best.slotIndex,
            }
          : null,
      );
    }
  });

  return null;
}

interface Prototype3DScreenProps {
  themeId?: string;
  playerName: string;
  roleTitle?: string;
  accentColor?: string;
  matchKey?: string;
  caseTitle?: string;
  players?: HudPlayerEntry[];
  hasDossier?: boolean;
  hasBriefing?: boolean;
  isHost?: boolean;
  externalOverlayOpen?: boolean;
  onOpenDossier?: () => void;
  onOpenBriefing?: () => void;
  onReturnToLobby?: () => void;
  onExit: () => void;
  exitLabel?: string;
  multiplayer?: LiveMultiplayer3DConfig;
}

function toNotebookClue(payload: WorldCluePayload, catalog: PrototypeClue[]): NotebookClueItem {
  const matchingStatic = catalog.find((c) => c.id === payload.id);
  return {
    id: payload.id,
    title: payload.title,
    category: payload.category,
    eraLabel: payload.eraLabel,
    timestampLabel: payload.timestampLabel,
    locationName: payload.locationName,
    promptLabel: matchingStatic?.promptLabel ?? `Inspect ${payload.title}`,
    position: matchingStatic?.position ?? [0, 1, 0],
    interactRadius: matchingStatic?.interactRadius ?? 2.3,
    summary: payload.summary,
    detailedContent: payload.detailedContent,
    visualType: payload.visualType,
    grantsCellarKey: payload.grantsCellarKey,
    sharedByName: payload.sharedByName,
  };
}

/**
 * Integrated Theme-Driven 3D Horror Investigation Arena.
 * Automatically loads the matching 3D environment, colliders, clues, eras, and soundscape:
 * - The Forgotten Town -> Kestrel Hollow Archivist House
 * - The Last Lockdown  -> Meridian Bio-Academy East Wing & Biosafety Wing Zero
 */
export function Prototype3DScreen({
  themeId = "the-forgotten-town",
  playerName,
  roleTitle = "District Investigator",
  accentColor = "#d99b43",
  matchKey = "stage-3c-arena",
  caseTitle = "The 33-Year Bell — Archivist House",
  players,
  hasDossier = false,
  hasBriefing = false,
  isHost = false,
  externalOverlayOpen = false,
  onOpenDossier,
  onOpenBriefing,
  onReturnToLobby,
  onExit,
  exitLabel = "Exit 3D",
  multiplayer,
}: Prototype3DScreenProps) {
  const isLockdown = themeId === "the-last-lockdown";
  const ambienceTheme: AmbienceTheme = isLockdown ? "the-last-lockdown" : "the-forgotten-town";
  const activeClueCatalog = isLockdown ? LOCKDOWN_CLUES : PROTOTYPE_CLUES;
  const activeEras = isLockdown
    ? ["Day -14", "Day 0", "Hour +06", "Hour +18"]
    : ["1986", "2010", "2019", "2052"];

  const isLiveMultiplayer = Boolean(multiplayer);
  const initialSpawn: [number, number, number] = multiplayer?.initialSpawn ?? [0, 0, 5.2];

  const playerPosRef = useRef(new THREE.Vector3(...initialSpawn));
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [cameraMode, setCameraMode] = useState<CameraMode>("third_person");
  const [pointerLocked, setPointerLocked] = useState(false);

  const [localDiscoveredIds, setLocalDiscoveredIds] = useState<string[]>([]);
  const [localDrawerOpen, setLocalDrawerOpen] = useState(false);
  const [localHasKey, setLocalHasKey] = useState(false);
  const [localDoorUnlocked, setLocalDoorUnlocked] = useState(false);
  const [localDoorOpen, setLocalDoorOpen] = useState(false);

  const [scenePrompt, setScenePrompt] = useState<ActivePrompt | null>(null);
  const [npcPrompt, setNpcPrompt] = useState<ActivePrompt | null>(null);
  const activePrompt = scenePrompt ?? npcPrompt;

  const [inspectingClue, setInspectingClue] = useState<PrototypeClue | null>(null);
  const [notebookOpen, setNotebookOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(
    isLockdown
      ? "Biosafety Wing Zero Lockdown · Search the Security Console and Containment Locker (Press E)."
      : "Kestrel Hollow Archivist House · Approach glowing objects and press E to inspect.",
  );

  const initialAudio = soundEngine.getState();
  const [musicEnabled, setMusicEnabled] = useState(initialAudio.musicEnabled);
  const [sfxEnabled, setSfxEnabled] = useState(initialAudio.sfxEnabled);
  const [musicVolume, setMusicVolume] = useState(initialAudio.musicVolume);
  const [sfxVolume, setSfxVolume] = useState(initialAudio.sfxVolume);

  useEffect(() => {
    soundEngine.setTheme(ambienceTheme);
  }, [ambienceTheme]);

  const notebook = useNotebookStore(playerName, matchKey, {
    onBackupChange: multiplayer?.onSaveNotebookBackup,
    restoredBackup: multiplayer?.restoredNotebookBackup,
  });

  const drawerOpen = multiplayer ? multiplayer.drawerOpen : localDrawerOpen;
  const cellarDoorUnlocked = multiplayer ? multiplayer.cellarDoorUnlocked : localDoorUnlocked;
  const cellarDoorOpen = multiplayer ? multiplayer.cellarDoorOpen : localDoorOpen;

  const discoveredClues: NotebookClueItem[] = useMemo(() => {
    if (multiplayer) {
      return multiplayer.serverDiscoveredClues.map((c) => toNotebookClue(c, activeClueCatalog));
    }
    return activeClueCatalog.filter((c) => localDiscoveredIds.includes(c.id));
  }, [multiplayer, activeClueCatalog, localDiscoveredIds]);

  const discoveredClueIds = useMemo(() => discoveredClues.map((c) => c.id), [discoveredClues]);

  const hasKeyItem = multiplayer
    ? multiplayer.serverDiscoveredClues.some((c) => c.grantsCellarKey)
    : localHasKey;

  const colliders = useMemo(
    () =>
      isLockdown
        ? getLockdownColliders(cellarDoorOpen)
        : getHouseColliders(cellarDoorOpen),
    [isLockdown, cellarDoorOpen],
  );

  const rosterPlayers: HudPlayerEntry[] = useMemo(
    () =>
      players ?? [
        { name: playerName, role: roleTitle, isMe: true },
        { name: "Clara Lindholm", role: "Town Archivist", isBot: true },
      ],
    [players, playerName, roleTitle],
  );

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const id = window.setTimeout(() => setToastMessage(null), 4500);
    return () => window.clearTimeout(id);
  }, [toastMessage]);

  useEffect(() => {
    const incoming = multiplayer?.latestServerClue;
    if (!incoming) return;

    if (incoming.isNewDiscovery) {
      soundEngine.playDiscovery();
    } else {
      soundEngine.playInteract();
    }

    if (incoming.sharedByName) {
      showToast(`${incoming.sharedByName} shared evidence with you: ${incoming.title}`);
    } else {
      setInspectingClue(toNotebookClue(incoming, activeClueCatalog));
      if (incoming.isNewDiscovery) {
        showToast(`Evidence Logged to Private Notebook: ${incoming.title}`);
      }
    }

    multiplayer.onConsumeLatestClue();
  }, [activeClueCatalog, multiplayer, showToast]);

  useEffect(() => {
    const fb = multiplayer?.latestServerFeedback;
    if (!fb) return;

    if (fb.kind === "locked") soundEngine.playLocked();
    else if (fb.kind === "unlocked") soundEngine.playUnlock();
    else soundEngine.playInteract();

    showToast(fb.message);
  }, [multiplayer?.latestServerFeedback, showToast]);

  const handleInteract = useCallback(() => {
    if (!activePrompt) return;

    if (multiplayer) {
      if (activePrompt.kind === "npc" && typeof activePrompt.npcSlotIndex === "number") {
        soundEngine.playInteract();
        multiplayer.onOpenInterrogation(activePrompt.npcSlotIndex);
      } else if (activePrompt.kind === "door") {
        multiplayer.onInteractDoor(activePrompt.id);
      } else if (activePrompt.kind === "clue" && activePrompt.clue) {
        multiplayer.onInspectObject(activePrompt.clue.id);
      }
      return;
    }

    if (activePrompt.kind === "door") {
      if (!localDoorUnlocked) {
        if (localHasKey) {
          soundEngine.playUnlock();
          setLocalDoorUnlocked(true);
          setLocalDoorOpen(true);
          showToast(
            isLockdown
              ? "Unlocked Wing Zero Blast Door with Master Keycard!"
              : "Unlocked the Cellar Archive Door using the Iron Key!",
          );
        } else {
          soundEngine.playLocked();
          showToast(
            isLockdown
              ? "Wing Zero Blast Door is sealed. Check the Containment Locker for the Master Keycard."
              : "The Cellar Archive Door is bolted shut. Search the Archivist's desk.",
          );
        }
      } else {
        soundEngine.playInteract();
        setLocalDoorOpen((prev) => !prev);
      }
      return;
    }

    if (activePrompt.kind === "clue" && activePrompt.clue) {
      const clue = activePrompt.clue;
      if (clue.grantsCellarKey) {
        setLocalDrawerOpen(true);
      }

      const isNew = !localDiscoveredIds.includes(clue.id);
      if (isNew) {
        soundEngine.playDiscovery();
        setLocalDiscoveredIds((prev) => [...prev, clue.id]);
        if (clue.grantsCellarKey) {
          setLocalHasKey(true);
        }
        showToast(`New Evidence Added to Notebook: ${clue.title}`);
      } else {
        soundEngine.playInteract();
      }

      setInspectingClue(clue);
    }
  }, [
    activePrompt,
    isLockdown,
    localDoorUnlocked,
    localDiscoveredIds,
    localHasKey,
    multiplayer,
    showToast,
  ]);

  const toggleMusic = useCallback(() => {
    const next = !musicEnabled;
    setMusicEnabled(next);
    soundEngine.setMusicEnabled(next, ambienceTheme);
  }, [ambienceTheme, musicEnabled]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA");

      if (e.code === "Escape") {
        if (multiplayer?.activeInterrogation) multiplayer.onCloseInterrogation();
        else if (inspectingClue) setInspectingClue(null);
        else if (notebookOpen) setNotebookOpen(false);
        return;
      }

      if (isTyping || multiplayer?.activeInterrogation) return;

      if (e.code === "KeyN") {
        e.preventDefault();
        setInspectingClue(null);
        setNotebookOpen((prev) => !prev);
      } else if (e.code === "KeyV" && !notebookOpen && !inspectingClue) {
        setCameraMode((prev) => (prev === "third_person" ? "first_person" : "third_person"));
      } else if (e.code === "KeyM" && !notebookOpen && !inspectingClue) {
        toggleMusic();
      } else if (e.code === "KeyE" && !notebookOpen && !inspectingClue) {
        handleInteract();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleInteract, inspectingClue, multiplayer, notebookOpen, toggleMusic]);

  const controlsSuspended = Boolean(
    inspectingClue || notebookOpen || externalOverlayOpen || multiplayer?.activeInterrogation,
  );

  return (
    <div className="fixed inset-0 z-30 bg-[#05070d] select-none">
      <Canvas
        shadows
        camera={{ fov: 62, near: 0.1, far: 60, position: [0, 2.8, 9] }}
        onCreated={({ gl }) => {
          canvasRef.current = gl.domElement;
        }}
        onDoubleClick={() => {
          if (
            !controlsSuspended &&
            canvasRef.current &&
            document.pointerLockElement !== canvasRef.current
          ) {
            void canvasRef.current.requestPointerLock?.();
          }
        }}
      >
        {isLockdown ? (
          <LockdownFacilityScene
            playerPosRef={playerPosRef}
            discoveredClueIds={discoveredClueIds}
            drawerOpen={drawerOpen}
            cellarDoorUnlocked={cellarDoorUnlocked}
            cellarDoorOpen={cellarDoorOpen}
            hasCellarKey={hasKeyItem}
            onActivePromptChange={setScenePrompt}
          />
        ) : (
          <ForgottenHouseScene
            playerPosRef={playerPosRef}
            discoveredClueIds={discoveredClueIds}
            drawerOpen={drawerOpen}
            cellarDoorUnlocked={cellarDoorUnlocked}
            cellarDoorOpen={cellarDoorOpen}
            hasCellarKey={hasKeyItem}
            onActivePromptChange={setScenePrompt}
          />
        )}

        <PlayerController
          initialPosition={initialSpawn}
          accentColor={accentColor}
          colliders={colliders}
          cameraMode={cameraMode}
          controlsSuspended={controlsSuspended}
          playerPosRef={playerPosRef}
          onPointerLockChange={setPointerLocked}
          onTransformSync={multiplayer?.onSendTransform}
        />

        {multiplayer && (
          <NpcProximityTracker
            playerPosRef={playerPosRef}
            remoteSlots={multiplayer.remoteSlots}
            onNearestNpcChange={setNpcPrompt}
          />
        )}

        {multiplayer?.remoteSlots.map((slot) => (
          <RemoteAvatar key={slot.slotIndex} slot={slot} />
        ))}
      </Canvas>

      <GameHudOverlay
        playerName={playerName}
        roleTitle={roleTitle}
        accentColor={accentColor}
        locationTitle={
          isLockdown
            ? `${isLiveMultiplayer ? "LIVE · " : ""}Meridian Bio-Academy · Wing Zero`
            : `${isLiveMultiplayer ? "LIVE · " : ""}Kestrel Hollow · Archivist House`
        }
        cameraMode={cameraMode}
        pointerLocked={pointerLocked}
        discoveredCount={discoveredClueIds.length}
        totalClues={activeClueCatalog.length}
        hasCellarKey={hasKeyItem}
        keyItemLabel={isLockdown ? "Master Override Keycard" : "Iron Cellar Key"}
        activePrompt={controlsSuspended ? null : activePrompt}
        toastMessage={toastMessage}
        players={rosterPlayers}
        musicEnabled={musicEnabled}
        sfxEnabled={sfxEnabled}
        musicVolume={musicVolume}
        sfxVolume={sfxVolume}
        hasDossier={hasDossier}
        hasBriefing={hasBriefing}
        isHost={isHost}
        onToggleCameraMode={() =>
          setCameraMode((prev) => (prev === "third_person" ? "first_person" : "third_person"))
        }
        onOpenNotebook={() => {
          setInspectingClue(null);
          setNotebookOpen(true);
        }}
        onOpenDossier={onOpenDossier}
        onOpenBriefing={onOpenBriefing}
        onReturnToLobby={onReturnToLobby}
        onToggleMusic={toggleMusic}
        onToggleSfx={() => {
          const next = !sfxEnabled;
          setSfxEnabled(next);
          soundEngine.setSfxEnabled(next);
        }}
        onMusicVolumeChange={(v) => {
          setMusicVolume(v);
          soundEngine.setMusicVolume(v);
        }}
        onSfxVolumeChange={(v) => {
          setSfxVolume(v);
          soundEngine.setSfxVolume(v);
        }}
        onTriggerInteract={handleInteract}
        onExit={() => {
          if (document.pointerLockElement) document.exitPointerLock();
          onExit();
        }}
        exitLabel={exitLabel}
      />

      <InspectionModal
        clue={inspectingClue}
        existingObservation={
          inspectingClue ? (notebook.clueObservations[inspectingClue.id] ?? "") : ""
        }
        onSaveObservation={notebook.setClueObservation}
        onClose={() => setInspectingClue(null)}
      />

      {multiplayer && (
        <InterrogationModal
          session={multiplayer.activeInterrogation}
          ownedClues={multiplayer.serverDiscoveredClues}
          isAwaitingReply={multiplayer.isAwaitingAiReply}
          onAsk={(question, presentedClueId) => {
            if (!multiplayer.activeInterrogation) return;
            multiplayer.onAskCharacter(
              multiplayer.activeInterrogation.targetSlotIndex,
              question,
              presentedClueId,
            );
          }}
          onPinQuoteToNotebook={(suspectName, quoteText) => {
            const created = notebook.createNote("suspects");
            notebook.updateNote(created.id, {
              title: `${suspectName} — Interrogation Quote`,
              body: `"${quoteText}"`,
            });
            showToast(`Pinned ${suspectName}'s quote into your private Suspects tab.`);
          }}
          onClose={multiplayer.onCloseInterrogation}
        />
      )}

      <DetectiveNotebook
        isOpen={notebookOpen}
        onClose={() => setNotebookOpen(false)}
        playerName={playerName}
        caseTitle={caseTitle}
        eras={activeEras}
        discoveredClues={discoveredClues}
        notes={notebook.notes}
        clueObservations={notebook.clueObservations}
        lastSavedAt={notebook.lastSavedAt}
        onCreateNote={notebook.createNote}
        onUpdateNote={notebook.updateNote}
        onDeleteNote={notebook.deleteNote}
        onSetClueObservation={notebook.setClueObservation}
        onExport={() => notebook.exportMarkdown(playerName, caseTitle, discoveredClues)}
        onReinspectClue={(clue) => {
          setNotebookOpen(false);
          setInspectingClue(clue);
        }}
        onShareClue={multiplayer?.onShareClue}
      />
    </div>
  );
}
