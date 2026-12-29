import { useCallback, useEffect, useState } from "react";
import type { Room } from "colyseus.js";
import {
  getDefaultTheme,
  getMysteryById,
  getThemeById,
  ROOM_MESSAGES,
  type PrivateDossierPayload,
  type PublicCaseBriefing,
  type RoomSettings,
} from "@mystery/shared";
import { NoirShell } from "./components/layout/NoirShell";
import { DossierDrawer } from "./components/match/DossierDrawer";
import { MatchPhaseHud } from "./components/match/MatchPhaseHud";
import {
  extractRoomSnapshot,
  multiplayerClient,
  type RoomSnapshot,
  type ServerHealthStatus,
} from "./services/multiplayerClient";
import { CaseIntroductionScreen } from "./screens/CaseIntroductionScreen";
import { CharacterAssignmentScreen } from "./screens/CharacterAssignmentScreen";
import { CreateRoomScreen } from "./screens/CreateRoomScreen";
import { InvestigationPreviewScreen } from "./screens/InvestigationPreviewScreen";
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
  const [inMatch3DMode, setInMatch3DMode] = useState<boolean>(false);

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

  function bindRoomEvents(room: Room) {
    setNotices([]);
    setPrivateDossier(null);
    setPublicBriefing(null);
    setDossierDrawerOpen(false);
    setInMatch3DMode(false);
    setRoomSnapshot(extractRoomSnapshot(room as never));

    room.onStateChange(() => {
      const next = extractRoomSnapshot(room as never);
      setRoomSnapshot(next);
      if (next.phase === "lobby") {
        setPrivateDossier(null);
        setPublicBriefing(null);
        setDossierDrawerOpen(false);
        setInMatch3DMode(false);
      }
    });

    room.onMessage(ROOM_MESSAGES.PRIVATE_DOSSIER, (payload: PrivateDossierPayload) => {
      setPrivateDossier(payload);
    });

    room.onMessage(ROOM_MESSAGES.PUBLIC_BRIEFING, (payload: PublicCaseBriefing) => {
      setPublicBriefing(payload);
    });

    room.onMessage(ROOM_MESSAGES.SYSTEM_NOTICE, (payload: { text?: string }) => {
      if (payload?.text) {
        setNotices((prev) => [...prev.slice(-15), payload.text as string]);
      }
    });

    room.onLeave(() => {
      setRoomSnapshot(null);
      setPrivateDossier(null);
      setPublicBriefing(null);
      setDossierDrawerOpen(false);
      setInMatch3DMode(false);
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
    setPrivateDossier(null);
    setPublicBriefing(null);
    setDossierDrawerOpen(false);
    setInMatch3DMode(false);
    setNotices([]);
    setScreen("menu");
    void refreshHealth();
  }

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

  // Standalone 3D Prototype Mode launched from Main Menu
  if (screen === "prototype3d") {
    return (
      <Prototype3DScreen
        playerName={displayName}
        onExit={() => setScreen("menu")}
        exitLabel="Main Menu"
      />
    );
  }

  // Active Match 3D Investigation Mode (carries live Dossier Drawer & match-scoped Notebook)
  if (isInActiveMatch && roomSnapshot && roomSnapshot.phase === "investigation" && inMatch3DMode) {
    return (
      <>
        <Prototype3DScreen
          playerName={displayName}
          roleTitle={privateDossier?.archetypeTitle ?? "Investigator"}
          accentColor={privateDossier?.accentColor ?? "#d99b43"}
          matchKey={roomSnapshot.caseInstanceId || roomSnapshot.roomId}
          caseTitle={publicBriefing?.title ?? activeMystery.title}
          players={
            publicBriefing?.cast.map((c) => ({
              name: c.characterName,
              role: c.archetypeTitle,
              isBot: c.controlType === "bot",
              isMe: c.slotIndex === privateDossier?.slotIndex,
            }))
          }
          hasDossier={Boolean(privateDossier)}
          onOpenDossier={() => setDossierDrawerOpen(true)}
          onExit={() => setInMatch3DMode(false)}
          exitLabel="Back to Hub"
        />

        <DossierDrawer
          dossier={privateDossier}
          isOpen={dossierDrawerOpen}
          onClose={() => setDossierDrawerOpen(false)}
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
          onLaunch3DPrototype={() => setScreen("prototype3d")}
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
          onClaimSlot={(slotIndex) => multiplayerClient.claimSlot(slotIndex)}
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

          {roomSnapshot.phase === "investigation" && (
            <InvestigationPreviewScreen
              briefing={publicBriefing}
              dossier={privateDossier}
              isHost={isHost}
              onEnter3DInvestigation={() => setInMatch3DMode(true)}
              onOpenDossier={() => setDossierDrawerOpen(true)}
              onReturnToLobby={() => multiplayerClient.returnToLobby()}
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
