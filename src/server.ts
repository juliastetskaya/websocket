import { WebSocketServer, WebSocket } from "ws";
import { handleMessage } from "./router.js";
import { WSMessage } from "./types.js";
import {
  removePlayerConnection,
  getPlayerIndexByConnection,
  getPlayerConnection,
} from "./database/players.js";
import { logInfo, logError } from "./utils/logger.js";

const WS_PORT = 3000;

export function startWebSocketServer(): void {
  const wss = new WebSocketServer({ port: WS_PORT });

  logInfo(`WebSocket server started on port ${WS_PORT}`);

  wss.on("connection", (ws: WebSocket) => {
    logInfo("New client connected");

    ws.on("message", (message: Buffer) => {
      const messageStr = message.toString();
      handleMessage(ws, messageStr, broadcast, sendToPlayer);
    });

    ws.on("close", () => {
      const playerIndex = getPlayerIndexByConnection(ws);
      if (playerIndex) {
        removePlayerConnection(playerIndex);
        logInfo(`Client disconnected (player ${playerIndex})`);
      } else {
        logInfo("Client disconnected");
      }
    });

    ws.on("error", (error) => {
      logError("WebSocket connection", error);
    });
  });

  function broadcast(message: WSMessage, exclude?: WebSocket): void {
    const messageStr = JSON.stringify(message);
    wss.clients.forEach((client) => {
      if (client !== exclude && client.readyState === WebSocket.OPEN) {
        client.send(messageStr);
      }
    });
  }

  function sendToPlayer(playerIndex: number, message: WSMessage): void {
    const ws = getPlayerConnection(playerIndex);
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message));
    }
  }

  process.on("SIGINT", () => {
    logInfo("Shutting down WebSocket server...");
    wss.close(() => {
      logInfo("WebSocket server closed");
      process.exit(0);
    });
  });

  process.on("SIGTERM", () => {
    logInfo("Shutting down WebSocket server...");
    wss.close(() => {
      logInfo("WebSocket server closed");
      process.exit(0);
    });
  });
}
