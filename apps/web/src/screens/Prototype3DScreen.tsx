import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import type {
  AvatarTransformPayload,
  LobbySlotView,
  WorldCluePayload,
  WorldFeedbackPayload,
} from "@mystery/shared";
import { soundEngine } from "../audio/SoundEngine";
import { GameHudOverlay, type HudPlayerEntry } from "../components/hud/GameHudOverlay";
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
  onSendTransform: (payload: AvatarTransformPayload) => void;
  onInspectObject: (clueId: string) => void;
  onInteractDoor: (doorId: string) => void;
  onShareClue: (clueId: string) => void;
  onSaveNotebookBackup: (data: NotebookData) => void;
  onConsumeLatestClue: () => void;
}

interface Prototype3DScreenProps {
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

function toNotebookClue(payload: WorldCluePayload): NotebookClueItem {
  const matchingStatic = PROTOTYPE_CLUES.find((c) => c.id === payload.id);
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
 * Playable 3D Horror Investigation Arena.
 * Supports BOTH:
 * - Standalone offline Stage 3A Prototype (from Main Menu)
 * - Live Colyseus Stage 3B Multiplayer (synced remote human & AI avatars + server-authoritative clues)
 */
export function Prototype3DScreen({
  playerName,
  roleTitle = "District Investigator",
  accentColor = "#d99b43",
  matchKey = "stage-3a-prototype",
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
  const isLiveMultiplayer = Boolean(multiplayer);
  const initialSpawn: [number, number, number] = multiplayer?.initialSpawn ?? [0, 0, 5.2];

  const playerPosRef = useRef(new THREE.Vector3(...initialSpawn));
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [cameraMode, setCameraMode] = useState<CameraMode>("third_person");
  const [pointerLocked, setPointerLocked] = useState(false);

  // Local state (used only in standalone offline prototype mode)
  const [localDiscoveredIds, setLocalDiscoveredIds] = useState<string[]>([]);
  const [localDrawerOpen, setLocalDrawerOpen] = useState(false);
  const [localHasCellarKey, setLocalHasCellarKey] = useState(false);
  const [localCellarUnlocked, setLocalCellarUnlocked] = useState(false);
  const [localCellarOpen, setLocalCellarOpen] = useState(false);

  const [activePrompt, setActivePrompt] = useState<ActivePrompt | null>(null);
  const [inspectingClue, setInspectingClue] = useState<PrototypeClue | null>(null);
  const [notebookOpen, setNotebookOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(
    isLiveMultiplayer
      ? "Live 3D Multiplayer Active · Other investigators & AI suspects are roaming the house."
      : "Explore the Archivist House · Approach glowing objects and press E to inspect.",
  );

  // Audio UI state synced with SoundEngine
  const initialAudio = soundEngine.getState();
  const [musicEnabled, setMusicEnabled] = useState(initialAudio.musicEnabled);
  const [sfxEnabled, setSfxEnabled] = useState(initialAudio.sfxEnabled);
  const [musicVolume, setMusicVolume] = useState(initialAudio.musicVolume);
  const [sfxVolume, setSfxVolume] = useState(initialAudio.sfxVolume);

  const notebook = useNotebookStore(playerName, matchKey, {
    onBackupChange: multiplayer?.onSaveNotebookBackup,
    restoredBackup: multiplayer?.restoredNotebookBackup,
  });

  // Resolve effective world state (server-authoritative in multiplayer, local in standalone)
  const drawerOpen = multiplayer ? multiplayer.drawerOpen : localDrawerOpen;
  const cellarDoorUnlocked = multiplayer ? multiplayer.cellarDoorUnlocked : localCellarUnlocked;
  const cellarDoorOpen = multiplayer ? multiplayer.cellarDoorOpen : localCellarOpen;

  const discoveredClues: NotebookClueItem[] = useMemo(() => {
    if (multiplayer) {
      return multiplayer.serverDiscoveredClues.map(toNotebookClue);
    }
    return PROTOTYPE_CLUES.filter((c) => localDiscoveredIds.includes(c.id));
  }, [multiplayer, localDiscoveredIds]);

  const discoveredClueIds = useMemo(
    () => discoveredClues.map((c) => c.id),
    [discoveredClues],
  );

  const hasCellarKey = multiplayer
    ? multiplayer.serverDiscoveredClues.some((c) => c.grantsCellarKey)
    : localHasCellarKey;

  const colliders = useMemo(() => getHouseColliders(cellarDoorOpen), [cellarDoorOpen]);

  const rosterPlayers: HudPlayerEntry[] = useMemo(
    () =>
      players ?? [
        { name: playerName, role: roleTitle, isMe: true },
        { name: "Clara Lindholm", role: "Town Archivist", isBot: true },
        { name: "Henrik Vance", role: "Hydro Engineer", isBot: true },
        { name: "Arthur Kemp", role: "Watchmaker", isBot: true },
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

  // Open Inspection Modal & play SFX when server confirms a private clue discovery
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
      setInspectingClue(toNotebookClue(incoming));
      if (incoming.isNewDiscovery) {
        showToast(`Server Verified Discovery · Added to your private Notebook: ${incoming.title}`);
      }
    }

    multiplayer.onConsumeLatestClue();
  }, [multiplayer, showToast]);

  // React to server-authoritative door/world feedback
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

    // LIVE MULTIPLAYER PATH: Server validates proximity, key ownership & clue permissions
    if (multiplayer) {
      if (activePrompt.kind === "door") {
        multiplayer.onInteractDoor(activePrompt.id);
      } else if (activePrompt.kind === "clue" && activePrompt.clue) {
        multiplayer.onInspectObject(activePrompt.clue.id);
      }
      return;
    }

    // STANDALONE OFFLINE PROTOTYPE PATH
    if (activePrompt.kind === "door") {
      if (!localCellarUnlocked) {
        if (localHasCellarKey) {
          soundEngine.playUnlock();
          setLocalCellarUnlocked(true);
          setLocalCellarOpen(true);
          showToast("Unlocked the Cellar Archive Door using the Iron Key!");
        } else {
          soundEngine.playLocked();
          showToast("The Cellar Archive Door is bolted shut. Search the Archivist's desk.");
        }
      } else {
        soundEngine.playInteract();
        setLocalCellarOpen((prev) => !prev);
      }
      return;
    }

    if (activePrompt.kind === "clue" && activePrompt.clue) {
      const clue = activePrompt.clue;
      if (clue.id === "clue-2052-watch") {
        setLocalDrawerOpen(true);
      }

      const isNew = !localDiscoveredIds.includes(clue.id);
      if (isNew) {
        soundEngine.playDiscovery();
        setLocalDiscoveredIds((prev) => [...prev, clue.id]);
        if (clue.grantsCellarKey) {
          setLocalHasCellarKey(true);
        }
        showToast(`New Evidence Added to Notebook: ${clue.title}`);
      } else {
        soundEngine.playInteract();
      }

      setInspectingClue(clue);
    }
  }, [
    activePrompt,
    localCellarUnlocked,
    localDiscoveredIds,
    localHasCellarKey,
    multiplayer,
    showToast,
  ]);

  const toggleMusic = useCallback(() => {
    const next = !musicEnabled;
    setMusicEnabled(next);
    soundEngine.setMusicEnabled(next, "the-forgotten-town");
  }, [musicEnabled]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA");

      if (e.code === "Escape") {
        if (inspectingClue) setInspectingClue(null);
        else if (notebookOpen) setNotebookOpen(false);
        return;
      }

      if (isTyping) return;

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
  }, [handleInteract, inspectingClue, notebookOpen, toggleMusic]);

  const controlsSuspended = Boolean(inspectingClue || notebookOpen || externalOverlayOpen);

  return (
    <div className="fixed inset-0 z-30 bg-[#05070d] select-none">
      {/* Full-Screen Three.js / React Three Fiber 3D Viewport */}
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
        <ForgottenHouseScene
          playerPosRef={playerPosRef}
          discoveredClueIds={discoveredClueIds}
          drawerOpen={drawerOpen}
          cellarDoorUnlocked={cellarDoorUnlocked}
          cellarDoorOpen={cellarDoorOpen}
          hasCellarKey={hasCellarKey}
          onActivePromptChange={setActivePrompt}
        />

        {/* Local Controllable Detective Character */}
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

        {/* Live Synchronized Remote Human Players & Roaming AI Suspects */}
        {multiplayer?.remoteSlots.map((slot) => (
          <RemoteAvatar key={slot.slotIndex} slot={slot} />
        ))}
      </Canvas>

      {/* Roblox-Inspired Dark Horror HUD */}
      <GameHudOverlay
        playerName={playerName}
        roleTitle={roleTitle}
        accentColor={accentColor}
        locationTitle={
          isLiveMultiplayer
            ? "LIVE MULTIPLAYER · Archivist House"
            : "Kestrel Hollow · Archivist House"
        }
        cameraMode={cameraMode}
        pointerLocked={pointerLocked}
        discoveredCount={discoveredClueIds.length}
        totalClues={PROTOTYPE_CLUES.length}
        hasCellarKey={hasCellarKey}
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

      {/* Interactive 3D Clue Inspection Modal */}
      <InspectionModal
        clue={inspectingClue}
        existingObservation={
          inspectingClue ? (notebook.clueObservations[inspectingClue.id] ?? "") : ""
        }
        onSaveObservation={notebook.setClueObservation}
        onClose={() => setInspectingClue(null)}
      />

      {/* Private 5-Tab Detective Investigation Journal */}
      <DetectiveNotebook
        isOpen={notebookOpen}
        onClose={() => setNotebookOpen(false)}
        playerName={playerName}
        caseTitle={caseTitle}
        eras={["1986", "2010", "2019", "2052"]}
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
