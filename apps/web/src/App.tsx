import { useCallback, useEffect, useState } from "react";
import type { Room } from "colyseus.js";
import {
  getDefaultTheme,
  ROOM_MESSAGES,
  type RoomSettings,
} from "@mystery/shared";
import { NoirShell } from "./components/layout/NoirShell";
import {
  extractRoomSnapshot,
  multiplayerClient,
  type RoomSnapshot,
  type ServerHealthStatus,
} from "./services/multiplayerClient";
import { CreateRoomScreen } from "./screens/CreateRoomScreen";
import { JoinRoomScreen } from "./screens/JoinRoomScreen";
import { LobbyScreen } from "./screens/LobbyScreen";
import { MainMenuScreen } from "./screens/MainMenuScreen";
import { ThemeSelectScreen } from "./screens/ThemeSelectScreen";

type ScreenName = "menu" | "themes" | "create" | "join" | "lobby";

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
    setRoomSnapshot(extractRoomSnapshot(room as never));

    room.onStateChange(() => {
      setRoomSnapshot(extractRoomSnapshot(room as never));
    });

    room.onMessage(ROOM_MESSAGES.SYSTEM_NOTICE, (payload: { text?: string }) => {
      if (payload?.text) {
        setNotices((prev) => [...prev.slice(-15), payload.text as string]);
      }
    });

    room.onLeave(() => {
      setRoomSnapshot(null);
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
    setNotices([]);
    setScreen("menu");
    void refreshHealth();
  }

  const activeAccentTheme = screen === "lobby" && roomSnapshot ? roomSnapshot.themeId : selectedThemeId;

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

      {screen === "lobby" && roomSnapshot && (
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
    </NoirShell>
  );
}
export default App;
