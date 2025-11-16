import { WebSocketServer, WebSocket } from "ws";
import { logInfo, logError } from "./utils/logger.js";

const WS_PORT = 3000;

export function startWebSocketServer(): void {
  const wss = new WebSocketServer({ port: WS_PORT });

  logInfo(`WebSocket server started on port ${WS_PORT}`);

  wss.on("connection", (ws: WebSocket) => {
    logInfo("New client connected");

    ws.on("close", () => {
      logInfo("Client disconnected");
    });

    ws.on("error", (error) => {
      logError("WebSocket connection", error);
    });
  });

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
