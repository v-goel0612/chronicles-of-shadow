import "dotenv/config";
import http from "node:http";
import express from "express";
import cors from "cors";
import colyseus from "colyseus";
import wsTransport from "@colyseus/ws-transport";
const { Server } = colyseus;
const { WebSocketTransport } = wsTransport;
import { THEME_CATALOG } from "@mystery/shared";
import { MysteryRoom } from "./rooms/MysteryRoom.js";
import { roomCodeService } from "./services/RoomCodeService.js";

const PORT = Number(process.env.PORT ?? 2567);
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN ?? "http://localhost:5173";

const app = express();
app.use(
  cors({
    origin: CLIENT_ORIGIN,
    credentials: true,
  }),
);
app.use(express.json());

/**
 * Health check endpoint for local verification and future cloud hosting probes.
 */
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "murder-mystery-colyseus-server",
    activeRooms: roomCodeService.getActiveRoomCount(),
    aiProvider: process.env.AI_PROVIDER ?? "mock",
    timestamp: new Date().toISOString(),
  });
});

/**
 * Public theme catalog endpoint.
 */
app.get("/api/themes", (_req, res) => {
  res.json({ themes: THEME_CATALOG });
});

/**
 * Resolves a human-friendly 6-character room code to its live Colyseus roomId.
 */
app.get("/api/rooms/resolve/:code", (req, res) => {
  const code = req.params.code ?? "";
  const roomId = roomCodeService.resolveRoomId(code);

  if (!roomId) {
    res.status(404).json({
      error: `No active room found for code "${code.toUpperCase()}".`,
    });
    return;
  }

  res.json({
    roomCode: code.toUpperCase(),
    roomId,
  });
});

const httpServer = http.createServer(app);

const gameServer = new Server({
  transport: new WebSocketTransport({
    server: httpServer,
  }),
});

gameServer.define("mystery_room", MysteryRoom);

gameServer.listen(PORT).then(() => {
  console.log(`\n[Server] Murder Mystery Colyseus Server running at http://localhost:${PORT}`);
  console.log(`[Server] WebSocket endpoint: ws://localhost:${PORT}`);
  console.log(`[Server] Allowed client origin: ${CLIENT_ORIGIN}\n`);
});
