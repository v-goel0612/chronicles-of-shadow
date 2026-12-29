# Chronicle of Shadows — Online Multiplayer Murder Mystery

An atmospheric, browser-based online multiplayer investigative murder mystery game for **1–8 players** (human investigators + AI characters) featuring interconnected timelines, private secrets, hidden personal agendas, and server-authoritative mystery generation.

## Architecture Overview

This project uses an **npm workspaces monorepo**:

- `packages/shared` (`@mystery/shared`): Shared TypeScript interfaces for rooms, characters, knowledge partitions, timelines, AI providers, and the original theme catalog (**The Forgotten Town** & **The Last Lockdown**).
- `apps/server` (`@mystery/server`): Authoritative **Node.js + TypeScript + Colyseus** multiplayer backend.
  - **Security Boundary:** Colyseus `RoomState` (`apps/server/src/rooms/schema/RoomState.ts`) only synchronizes *public* lobby/room state. Mystery solutions, hidden secrets, and AI knowledge partitions remain strictly on the server inside `MysteryEngine` and `BotManager`.
- `apps/web` (`@mystery/web`): **React + TypeScript + Vite + Tailwind CSS** noir web client connected to Colyseus via `colyseus.js`.

## Quick Start

1. **Install dependencies** (from the repository root):
   ```bash
   npm install
   ```

2. **Start both the Colyseus backend (`:2567`) and React frontend (`:5173`)**:
   ```bash
   npm run dev
   ```

3. **Open the game** in your browser at `http://localhost:5173`.

## Testing Live Multiplayer Locally

1. Open `http://localhost:5173` in **Browser Tab 1** and click **Create Private Room**.
2. Choose **The Forgotten Town** or **The Last Lockdown**, pick a case, and click **Open Briefing Room**.
3. Copy the 6-character **Invite Code** in the top-right corner of the lobby.
4. Open `http://localhost:5173` in **Browser Tab 2**, enter a different display name, click **Join Room**, and paste the invite code.
5. Try claiming different character slots, toggling AI bots, switching themes as Host, and clicking **Initialize Case Session** to verify live real-time Colyseus synchronization.

## Useful Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Run both the Colyseus server and Vite frontend concurrently |
| `npm run dev:server` | Run only the Colyseus backend (`http://localhost:2567`) |
| `npm run dev:web` | Run only the Vite React frontend (`http://localhost:5173`) |
| `npm run typecheck` | Run TypeScript typechecking across all 3 workspaces |
| `npm run build` | Build `@mystery/shared`, `@mystery/server`, and `@mystery/web` |

## Development Roadmap

- **Milestone 1 (Complete):** Monorepo architecture, Colyseus backend, unique room codes, 8-slot lobby with AI bot filling, Solo mode, Main Menu, Theme Selection, Create Room, Join Room, and TypeScript scaffolds for AI & Mystery engines.
- **Phase 2 (Complete):** Server-authoritative Mystery Engine with handcrafted blueprints + controlled procedural culprit variants across all 4 starter mysteries, private socket-only Character Assignment dossiers, Case Briefing screen, Match Phase HUD & countdown timers, and slide-over Dossier Drawer.
- **Stage 3A (Complete):** Playable 3D Horror Prototype (Three.js + React Three Fiber) featuring Kestrel Hollow's Archivist House, Roblox-inspired articulated blocky detective avatar, WASD/Space/Mouse movement + 1st/3rd-person camera toggle (`V`), AABB collision, opening desk drawer, unlockable cellar door, 4 interactive 3D evidence objects (`E`) with rotatable close-up inspection, original Web Audio horror soundscapes & footsteps (`M`), Roblox-inspired HUD, and the Private 5-Tab Detective Notebook (`N`) with auto-save, clue linking, and Markdown export.
- **Stage 3B (Complete):** Live 3D multiplayer avatar synchronization over Colyseus (`RemoteAvatar` smooth interpolation + Roblox-style nametags), autonomous AI bots roaming the 3D house, server-authoritative proximity/key clue permissions (`world:inspect_object` / `world:interact_door`), voluntary player clue sharing (`Share Clue`), and private server-side notebook backup on reconnect.
- **Stage 3C (Complete):** Full-screen animated theme-reactive horror backdrop (`HorrorBackdropCanvas` switching live between Kestrel Hollow rain/fog/flickering house and Meridian Bio-Academy pulsing emergency quarantine corridor), top-bar Horror Music toggle & Audio/Controls Settings modal, and the complete second playable 3D environment (**The Last Lockdown — Meridian Bio-Academy Wing Zero**) with reinforced glass gallery, panning CCTV cameras, sliding containment locker, motorized steel blast door, and server-authoritative clues.
- **Stage 4 (Complete):** Intelligent AI Characters interrogatable right inside 3D (`Press E` near any roaming AI suspect), bot auto-pause & facing, bounded cognitive `MockAIProvider` + pluggable live `GeminiAIProvider` (strictly partitioned knowledge — never leaks the mystery solution), conversation memory, dynamic Trust & Stress telemetry, Present Evidence confrontation, and one-click "Pin Quote to Notebook".
- **Stage 5 (Next):** Final Discussion, Structured Accusation & Voting Tribunal, Cinematic Solution Reveal, Multiple Endings, and Personal Objective Scoring.
- **Phase 4:** Intelligent AI Characters with strict knowledge partitions, conversation memory, trust/stress state, and hybrid Mock + Live LLM API adapters.
- **Phase 5:** Final discussion, accusation voting, dramatic solution reveal, multiple endings, and scoring.
- **Phase 6:** Public worldwide matchmaking (region/language filters), Supabase Auth & PostgreSQL persistence, and cloud deployment.
