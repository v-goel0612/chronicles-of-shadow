import { useCallback, useEffect, useState } from "react";
import type { Room } from "colyseus.js";
import {
  getDefaultTheme,
  getMysteryById,
  getThemeById,
  ROOM_MESSAGES,
  type InterrogationSessionPayload,
  type PrivateDossierPayload,
  type PublicCaseBriefing,
  type RoomSettings,
  type WorldCluePayload,
  type WorldFeedbackPayload,
} from "@mystery/shared";
import { NoirShell } from "./components/layout/NoirShell";
import { CaseBriefingModal } from "./components/match/CaseBriefingModal";
import { DossierDrawer } from "./components/match/DossierDrawer";
import { MatchPhaseHud } from "./components/match/MatchPhaseHud";
import type { NotebookData } from "./components/notebook/useNotebookStore";
import {
  extractRoomSnapshot,
  multiplayerClient,
  type RoomSnapshot,
  type ServerHealthStatus,
} from "./services/multiplayerClient";
import { CaseIntroductionScreen } from "./screens/CaseIntroductionScreen";
import { CharacterAssignmentScreen } from "./screens/CharacterAssignmentScreen";
import { CreateRoomScreen } from "./screens/CreateRoomScreen";
import { JoinRoomScreen } from "./screens/JoinRoomScreen";
import { LobbyScreen } from "./screens/LobbyScreen";
import { MainMenuScreen } from "./screens/MainMenuScreen";
import { Prototype3DScreen } from "./screens/Prototype3DScreen";
import { ThemeSelectScreen } from "./screens/ThemeSelectScreen";

type ScreenName = "menu" | "themes" | "create" | "join" | "lobby" | "prototype3d";

const STORAGE_NAME_KEY = "mystery_investigator_name";

function loadInitialDisplayName(): string {
  try {
    const saved = localStorage.getItem(STORAGE_NAME_KEY);
    if (saved && saved.trim().length > 0) return saved;
  } catch {
    // Ignore storage access restrictions
  }
  return "Detective Rowan";
}

export function App() {
  const defaultTheme = getDefaultTheme();

  const [screen, setScreen] = useState<ScreenName>("menu");
  const [displayName, setDisplayName] = useState<string>(loadInitialDisplayName);
  const [selectedThemeId, setSelectedThemeId] = useState<string>(defaultTheme.id);
  const [selectedMysteryId, setSelectedMysteryId] = useState<string>(defaultTheme.mysteries[0].id);

  const [serverHealth, setServerHealth] = useState<ServerHealthStatus>({
    online: false,
    activeRooms: 0,
    aiProvider: "unknown",
  });

  const [roomSnapshot, setRoomSnapshot] = useState<RoomSnapshot | null>(null);
  const [privateDossier, setPrivateDossier] = useState<PrivateDossierPayload | null>(null);
  const [publicBriefing, setPublicBriefing] = useState<PublicCaseBriefing | null>(null);
  const [dossierDrawerOpen, setDossierDrawerOpen] = useState<boolean>(false);
  const [briefingModalOpen, setBriefingModalOpen] = useState<boolean>(false);

  // Stage 3B: Per-player server-authoritative clues, feedback & private notebook backup
  const [serverDiscoveredClues, setServerDiscoveredClues] = useState<WorldCluePayload[]>([]);
  const [latestServerClue, setLatestServerClue] = useState<WorldCluePayload | null>(null);
  const [latestServerFeedback, setLatestServerFeedback] = useState<WorldFeedbackPayload | null>(
    null,
  );
  const [restoredNotebookBackup, setRestoredNotebookBackup] = useState<NotebookData | null>(null);
  const [activeInterrogation, setActiveInterrogation] =
    useState<InterrogationSessionPayload | null>(null);
  const [isAwaitingAiReply, setIsAwaitingAiReply] = useState<boolean>(false);

  const [notices, setNotices] = useState<string[]>([]);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const refreshHealth = useCallback(async () => {
    const health = await multiplayerClient.checkServerHealth();
    setServerHealth(health);
  }, []);

  useEffect(() => {
    void refreshHealth();
    const intervalId = window.setInterval(() => {
      void refreshHealth();
    }, 10000);
    return () => window.clearInterval(intervalId);
  }, [refreshHealth]);

  function handleDisplayNameChange(nextName: string) {
    setDisplayName(nextName);
    try {
      localStorage.setItem(STORAGE_NAME_KEY, nextName);
    } catch {
      // Ignore storage restrictions
    }
  }

  function resetMatchLocalState() {
    setPrivateDossier(null);
    setPublicBriefing(null);
    setDossierDrawerOpen(false);
    setBriefingModalOpen(false);
    setServerDiscoveredClues([]);
    setLatestServerClue(null);
    setLatestServerFeedback(null);
    setRestoredNotebookBackup(null);
    setActiveInterrogation(null);
    setIsAwaitingAiReply(false);
  }

  function bindRoomEvents(room: Room) {
    setNotices([]);
    resetMatchLocalState();
    setRoomSnapshot(extractRoomSnapshot(room as never));

    room.onStateChange(() => {
      const next = extractRoomSnapshot(room as never);
      setRoomSnapshot(next);
      if (next.phase === "lobby") {
        resetMatchLocalState();
      }
    });

    room.onMessage(ROOM_MESSAGES.PRIVATE_DOSSIER, (payload: PrivateDossierPayload) => {
      setPrivateDossier(payload);
    });

    room.onMessage(ROOM_MESSAGES.PUBLIC_BRIEFING, (payload: PublicCaseBriefing) => {
      setPublicBriefing(payload);
    });

    room.onMessage(ROOM_MESSAGES.CLUE_DISCOVERED, (payload: WorldCluePayload) => {
      setServerDiscoveredClues((prev) => {
        const exists = prev.some((c) => c.id === payload.id);
        return exists ? prev.map((c) => (c.id === payload.id ? payload : c)) : [...prev, payload];
      });
      setLatestServerClue(payload);
    });

    room.onMessage(ROOM_MESSAGES.WORLD_FEEDBACK, (payload: WorldFeedbackPayload) => {
      setLatestServerFeedback({ ...payload });
    });

    room.onMessage(ROOM_MESSAGES.RESTORE_NOTEBOOK, (payload: NotebookData) => {
      setRestoredNotebookBackup(payload);
    });

    room.onMessage(ROOM_MESSAGES.INTERROGATION_STATE, (payload: InterrogationSessionPayload) => {
      setActiveInterrogation(payload);
      setIsAwaitingAiReply(false);
    });

    room.onMessage(ROOM_MESSAGES.SYSTEM_NOTICE, (payload: { text?: string }) => {
      if (payload?.text) {
        setNotices((prev) => [...prev.slice(-15), payload.text as string]);
      }
    });

    room.onLeave(() => {
      setRoomSnapshot(null);
      resetMatchLocalState();
      setScreen("menu");
      void refreshHealth();
    });
  }

  async function handleStartSolo() {
    setErrorMessage(null);
    setBusyAction("solo");
    try {
      const room = await multiplayerClient.createRoom(displayName, {
        gameMode: "solo",
        themeId: selectedThemeId,
        mysteryId: selectedMysteryId,
        maxPlayers: 1,
        autoFillBots: true,
        allowHiddenAgendas: true,
      });
      bindRoomEvents(room);
      setScreen("lobby");
      void refreshHealth();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Could not start solo match.");
    } finally {
      setBusyAction(null);
    }
  }

  async function handleCreateRoom(settings: Partial<RoomSettings>) {
    setErrorMessage(null);
    setBusyAction("create");
    try {
      const room = await multiplayerClient.createRoom(displayName, settings);
      bindRoomEvents(room);
      setScreen("lobby");
      void refreshHealth();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to create room.");
    } finally {
      setBusyAction(null);
    }
  }

  async function handleJoinRoom(roomCode: string) {
    setErrorMessage(null);
    setBusyAction("join");
    try {
      const room = await multiplayerClient.joinRoomByCode(displayName, roomCode);
      bindRoomEvents(room);
      setScreen("lobby");
      void refreshHealth();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to join room.");
    } finally {
      setBusyAction(null);
    }
  }

  async function handleLeaveRoom() {
    await multiplayerClient.leaveRoom();
    setRoomSnapshot(null);
    resetMatchLocalState();
    setNotices([]);
    setScreen("menu");
    void refreshHealth();
  }

  const handleSaveNotebookBackup = useCallback((data: NotebookData) => {
    multiplayerClient.saveNotebookBackup(data);
  }, []);

  const handleConsumeLatestClue = useCallback(() => {
    setLatestServerClue(null);
  }, []);

  const activeAccentTheme =
    screen === "lobby" && roomSnapshot ? roomSnapshot.themeId : selectedThemeId;

  const isInActiveMatch = Boolean(
    screen === "lobby" && roomSnapshot && roomSnapshot.phase !== "lobby",
  );
  const isHost = Boolean(roomSnapshot && roomSnapshot.hostSessionId === roomSnapshot.sessionId);

  const activeTheme = roomSnapshot
    ? (getThemeById(roomSnapshot.themeId) ?? defaultTheme)
    : defaultTheme;
  const activeMystery = roomSnapshot
    ? (getMysteryById(activeTheme.id, roomSnapshot.mysteryId) ?? activeTheme.mysteries[0])
    : defaultTheme.mysteries[0];

  // Standalone Offline 3D Prototype Mode launched from Main Menu
  if (screen === "prototype3d") {
    return (
      <Prototype3DScreen
        playerName={displayName}
        onExit={() => setScreen("menu")}
        exitLabel="Main Menu"
      />
    );
  }

  // INTEGRATED 3D INVESTIGATION PHASE: Drops players directly into the live 3D world
  if (isInActiveMatch && roomSnapshot && roomSnapshot.phase === "investigation") {
    const mySlot = roomSnapshot.slots.find(
      (s) => s.controlType === "human" && s.playerId === roomSnapshot.sessionId,
    );
    const remoteSlots = roomSnapshot.slots.filter(
      (s) =>
        s.controlType !== "empty" &&
        !(s.controlType === "human" && s.playerId === roomSnapshot.sessionId),
    );

    return (
      <>
        <Prototype3DScreen
          themeId={roomSnapshot.themeId}
          playerName={displayName}
          roleTitle={privateDossier?.archetypeTitle ?? mySlot?.archetypeTitle ?? "Investigator"}
          accentColor={privateDossier?.accentColor ?? mySlot?.accentColor ?? "#d99b43"}
          matchKey={roomSnapshot.caseInstanceId || roomSnapshot.roomId}
          caseTitle={publicBriefing?.title ?? activeMystery.title}
          players={roomSnapshot.slots
            .filter((s) => s.controlType !== "empty")
            .map((s) => ({
              name: s.displayName || s.archetypeTitle,
              role: s.archetypeTitle,
              isBot: s.controlType === "bot",
              isMe: s.controlType === "human" && s.playerId === roomSnapshot.sessionId,
            }))}
          hasDossier={Boolean(privateDossier)}
          hasBriefing={Boolean(publicBriefing)}
          isHost={isHost}
          externalOverlayOpen={dossierDrawerOpen || briefingModalOpen}
          onOpenDossier={() => {
            setBriefingModalOpen(false);
            setDossierDrawerOpen(true);
          }}
          onOpenBriefing={() => {
            setDossierDrawerOpen(false);
            setBriefingModalOpen(true);
          }}
          onReturnToLobby={() => multiplayerClient.returnToLobby()}
          onExit={() => void handleLeaveRoom()}
          exitLabel="Leave"
          multiplayer={{
            mySessionId: roomSnapshot.sessionId,
            mySlotIndex: mySlot?.slotIndex ?? 0,
            initialSpawn: mySlot ? [mySlot.posX, mySlot.posY, mySlot.posZ] : [0, 0, 5.2],
            remoteSlots,
            drawerOpen: roomSnapshot.drawerOpen,
            cellarDoorUnlocked: roomSnapshot.cellarDoorUnlocked,
            cellarDoorOpen: roomSnapshot.cellarDoorOpen,
            serverDiscoveredClues,
            latestServerClue,
            latestServerFeedback,
            restoredNotebookBackup,
            activeInterrogation,
            isAwaitingAiReply,
            onSendTransform: (payload) => multiplayerClient.sendAvatarTransform(payload),
            onInspectObject: (clueId) => multiplayerClient.inspectObject(clueId),
            onInteractDoor: (doorId) => multiplayerClient.interactDoor(doorId),
            onShareClue: (clueId) => multiplayerClient.shareClue(clueId),
            onSaveNotebookBackup: handleSaveNotebookBackup,
            onConsumeLatestClue: handleConsumeLatestClue,
            onOpenInterrogation: (slotIdx) => {
              setIsAwaitingAiReply(false);
              multiplayerClient.openInterrogation(slotIdx);
            },
            onAskCharacter: (slotIdx, question, clueId) => {
              setIsAwaitingAiReply(true);
              multiplayerClient.askCharacter(slotIdx, question, clueId);
            },
            onCloseInterrogation: () => {
              setActiveInterrogation(null);
              setIsAwaitingAiReply(false);
              multiplayerClient.closeInterrogation();
            },
          }}
        />

        <DossierDrawer
          dossier={privateDossier}
          isOpen={dossierDrawerOpen}
          onClose={() => setDossierDrawerOpen(false)}
        />

        <CaseBriefingModal
          briefing={publicBriefing}
          isOpen={briefingModalOpen}
          onClose={() => setBriefingModalOpen(false)}
        />
      </>
    );
  }

  return (
    <NoirShell
      accentThemeId={activeAccentTheme}
      serverHealth={serverHealth}
      onRefreshHealth={() => void refreshHealth()}
      backLabel={screen === "menu" || screen === "lobby" ? undefined : "Main Menu"}
      onBack={
        screen === "menu" || screen === "lobby"
          ? undefined
          : () => {
              setErrorMessage(null);
              setScreen("menu");
            }
      }
    >
      {screen === "menu" && (
        <MainMenuScreen
          displayName={displayName}
          onDisplayNameChange={handleDisplayNameChange}
          serverHealth={serverHealth}
          busyAction={busyAction}
          errorMessage={errorMessage}
          onStartSolo={() => void handleStartSolo()}
          onGoCreateRoom={() => {
            setErrorMessage(null);
            setScreen("create");
          }}
          onGoJoinRoom={() => {
            setErrorMessage(null);
            setScreen("join");
          }}
          onGoThemeSelect={() => {
            setErrorMessage(null);
            setScreen("themes");
          }}
        />
      )}

      {screen === "themes" && (
        <ThemeSelectScreen
          selectedThemeId={selectedThemeId}
          onSelectTheme={(nextThemeId) => {
            setSelectedThemeId(nextThemeId);
          }}
          onContinueToCreate={(themeId, mysteryId) => {
            setSelectedThemeId(themeId);
            setSelectedMysteryId(mysteryId);
            setScreen("create");
          }}
        />
      )}

      {screen === "create" && (
        <CreateRoomScreen
          displayName={displayName}
          onDisplayNameChange={handleDisplayNameChange}
          initialThemeId={selectedThemeId}
          initialMysteryId={selectedMysteryId}
          onPreviewThemeChange={(nextThemeId) => setSelectedThemeId(nextThemeId)}
          serverHealth={serverHealth}
          isSubmitting={busyAction === "create"}
          errorMessage={errorMessage}
          onCreateRoom={(settings) => void handleCreateRoom(settings)}
        />
      )}

      {screen === "join" && (
        <JoinRoomScreen
          displayName={displayName}
          onDisplayNameChange={handleDisplayNameChange}
          serverHealth={serverHealth}
          isJoining={busyAction === "join"}
          errorMessage={errorMessage}
          onJoinRoom={(code) => void handleJoinRoom(code)}
        />
      )}

      {screen === "lobby" && roomSnapshot && !isInActiveMatch && (
        <LobbyScreen
          snapshot={roomSnapshot}
          notices={notices}
          onLeaveRoom={() => void handleLeaveRoom()}
          onToggleReady={() => multiplayerClient.toggleReady()}
          onToggleBotSlot={(slotIndex) => multiplayerClient.toggleBotSlot(slotIndex)}
          onFillAllBots={() => multiplayerClient.fillAllBots()}
          onClearAllBots={() => multiplayerClient.clearAllBots()}
          onUpdateTheme={(themeId) => multiplayerClient.updateSettings({ themeId })}
          onUpdateMystery={(mysteryId) => multiplayerClient.updateSettings({ mysteryId })}
          onToggleAutoFill={(autoFillBots) => multiplayerClient.updateSettings({ autoFillBots })}
          onToggleHiddenAgendas={(allowHiddenAgendas) =>
            multiplayerClient.updateSettings({ allowHiddenAgendas })
          }
          onStartMatch={() => multiplayerClient.startMatch()}
        />
      )}

      {isInActiveMatch && roomSnapshot && (
        <>
          <MatchPhaseHud
            caseInstanceId={roomSnapshot.caseInstanceId}
            caseTitle={publicBriefing?.title ?? activeMystery.title}
            phase={roomSnapshot.phase}
            phaseEndsAt={roomSnapshot.phaseEndsAt}
            isHost={isHost}
            hasDossier={Boolean(privateDossier)}
            onOpenDossier={() => setDossierDrawerOpen(true)}
            onReturnToLobby={() => multiplayerClient.returnToLobby()}
            onLeaveRoom={() => void handleLeaveRoom()}
          />

          {roomSnapshot.phase === "character_assignment" && (
            <CharacterAssignmentScreen
              dossier={privateDossier}
              slots={roomSnapshot.slots}
              currentSessionId={roomSnapshot.sessionId}
              isHost={isHost}
              onConfirmDossier={() => multiplayerClient.confirmDossier()}
              onAdvancePhase={() => multiplayerClient.advancePhase()}
            />
          )}

          {roomSnapshot.phase === "introduction" && (
            <CaseIntroductionScreen
              briefing={publicBriefing}
              isHost={isHost}
              onAdvanceToInvestigation={() => multiplayerClient.advancePhase()}
            />
          )}

          <DossierDrawer
            dossier={privateDossier}
            isOpen={dossierDrawerOpen}
            onClose={() => setDossierDrawerOpen(false)}
          />
        </>
      )}
    </NoirShell>
  );
}

export default App;
