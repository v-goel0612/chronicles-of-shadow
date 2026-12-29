import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { soundEngine } from "../audio/SoundEngine";
import { GameHudOverlay, type HudPlayerEntry } from "../components/hud/GameHudOverlay";
import { DetectiveNotebook } from "../components/notebook/DetectiveNotebook";
import { useNotebookStore } from "../components/notebook/useNotebookStore";
import { InspectionModal } from "../engine3d/InspectionModal";
import { PlayerController, type CameraMode } from "../engine3d/PlayerController";
import {
  ForgottenHouseScene,
  getHouseColliders,
  type ActivePrompt,
} from "../engine3d/environments/ForgottenHouseScene";
import { PROTOTYPE_CLUES, type PrototypeClue } from "../engine3d/prototypeClues";

interface Prototype3DScreenProps {
  playerName: string;
  roleTitle?: string;
  accentColor?: string;
  matchKey?: string;
  caseTitle?: string;
  players?: HudPlayerEntry[];
  hasDossier?: boolean;
  onOpenDossier?: () => void;
  onExit: () => void;
  exitLabel?: string;
}

/**
 * Playable Stage 3A 3D Horror Mystery Prototype.
 * Combines Three.js / React Three Fiber 3D house exploration, Roblox-inspired blocky avatar,
 * smooth follow + first-person camera, interactive clues, procedural Web Audio, and the
 * private 5-tab Detective Notebook.
 */
export function Prototype3DScreen({
  playerName,
  roleTitle = "District Investigator",
  accentColor = "#d99b43",
  matchKey = "stage-3a-prototype",
  caseTitle = "The 33-Year Bell — Archivist House",
  players,
  hasDossier = false,
  onOpenDossier,
  onExit,
  exitLabel = "Exit 3D",
}: Prototype3DScreenProps) {
  const playerPosRef = useRef(new THREE.Vector3(0, 0, 5.2));
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [cameraMode, setCameraMode] = useState<CameraMode>("third_person");
  const [pointerLocked, setPointerLocked] = useState(false);

  const [discoveredClueIds, setDiscoveredClueIds] = useState<string[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hasCellarKey, setHasCellarKey] = useState(false);
  const [cellarDoorUnlocked, setCellarDoorUnlocked] = useState(false);
  const [cellarDoorOpen, setCellarDoorOpen] = useState(false);

  const [activePrompt, setActivePrompt] = useState<ActivePrompt | null>(null);
  const [inspectingClue, setInspectingClue] = useState<PrototypeClue | null>(null);
  const [notebookOpen, setNotebookOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(
    "Explore the Archivist House · Approach glowing objects and press E to inspect.",
  );

  // Sync audio UI state with SoundEngine
  const initialAudio = soundEngine.getState();
  const [musicEnabled, setMusicEnabled] = useState(initialAudio.musicEnabled);
  const [sfxEnabled, setSfxEnabled] = useState(initialAudio.sfxEnabled);
  const [musicVolume, setMusicVolume] = useState(initialAudio.musicVolume);
  const [sfxVolume, setSfxVolume] = useState(initialAudio.sfxVolume);

  const notebook = useNotebookStore(playerName, matchKey);

  const colliders = useMemo(() => getHouseColliders(cellarDoorOpen), [cellarDoorOpen]);

  const discoveredClues = useMemo(
    () => PROTOTYPE_CLUES.filter((c) => discoveredClueIds.includes(c.id)),
    [discoveredClueIds],
  );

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
    const id = window.setTimeout(() => setToastMessage(null), 4200);
    return () => window.clearTimeout(id);
  }, [toastMessage]);

  const handleInteract = useCallback(() => {
    if (!activePrompt) return;

    if (activePrompt.kind === "door") {
      if (!cellarDoorUnlocked) {
        if (hasCellarKey) {
          soundEngine.playUnlock();
          setCellarDoorUnlocked(true);
          setCellarDoorOpen(true);
          showToast("Unlocked the Cellar Archive Door using the Iron Key!");
        } else {
          soundEngine.playLocked();
          showToast("The Cellar Archive Door is bolted shut. Search the Archivist's desk.");
        }
      } else {
        soundEngine.playInteract();
        setCellarDoorOpen((prev) => !prev);
      }
      return;
    }

    if (activePrompt.kind === "clue" && activePrompt.clue) {
      const clue = activePrompt.clue;

      if (clue.id === "clue-2052-watch") {
        setDrawerOpen(true);
      }

      const isNew = !discoveredClueIds.includes(clue.id);
      if (isNew) {
        soundEngine.playDiscovery();
        setDiscoveredClueIds((prev) => [...prev, clue.id]);
        if (clue.grantsCellarKey) {
          setHasCellarKey(true);
        }
        showToast(`New Evidence Added to Notebook: ${clue.title}`);
      } else {
        soundEngine.playInteract();
      }

      setInspectingClue(clue);
    }
  }, [activePrompt, cellarDoorUnlocked, discoveredClueIds, hasCellarKey, showToast]);

  const toggleMusic = useCallback(() => {
    const next = !musicEnabled;
    setMusicEnabled(next);
    soundEngine.setMusicEnabled(next, "the-forgotten-town");
  }, [musicEnabled]);

  // Global keyboard shortcuts (E = Interact, N = Notebook, V = Camera, M = Music, Escape = Close UI)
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

  const controlsSuspended = Boolean(inspectingClue || notebookOpen);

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
          if (!controlsSuspended && canvasRef.current && document.pointerLockElement !== canvasRef.current) {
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

        <PlayerController
          accentColor={accentColor}
          colliders={colliders}
          cameraMode={cameraMode}
          controlsSuspended={controlsSuspended}
          playerPosRef={playerPosRef}
          onPointerLockChange={setPointerLocked}
        />
      </Canvas>

      {/* Roblox-Inspired Dark Horror HUD */}
      <GameHudOverlay
        playerName={playerName}
        roleTitle={roleTitle}
        accentColor={accentColor}
        locationTitle="Kestrel Hollow · Archivist House"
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
        onToggleCameraMode={() =>
          setCameraMode((prev) => (prev === "third_person" ? "first_person" : "third_person"))
        }
        onOpenNotebook={() => {
          setInspectingClue(null);
          setNotebookOpen(true);
        }}
        onOpenDossier={onOpenDossier}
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
      />
    </div>
  );
}
