import type { IncomingMessage, Server as HTTPServer } from "node:http";
import { createRequire } from "node:module";
import type { Duplex } from "node:stream";
import { logger } from "../lib/logger.js";

interface WsClient {
  readyState: number;
  send(data: string, cb?: (err?: Error) => void): void;
  close(): void;
  on(event: "message", listener: (data: Buffer | string) => void): void;
  on(event: "close", listener: () => void): void;
  on(event: "error", listener: (error: Error) => void): void;
}

interface WsServer {
  handleUpgrade(
    request: IncomingMessage,
    socket: Duplex,
    head: Buffer,
    callback: (ws: WsClient) => void,
  ): void;
  close(): void;
}

const require = createRequire(import.meta.url);

function createWsServer(): WsServer | null {
  try {
    const wsModule = require("ws") as { WebSocketServer: new (opts: { noServer: boolean }) => WsServer };
    return new wsModule.WebSocketServer({ noServer: true });
  } catch {
    return null;
  }
}

export class FeatureFlagsBroadcaster {
  private wss: WsServer | null;
  private clients: Set<WsClient> = new Set();

  constructor(httpServer: HTTPServer) {
    this.wss = createWsServer();
    if (!this.wss) {
      logger.warn("ws package unavailable; FeatureFlagsBroadcaster running in no-op mode");
      return;
    }

    const wss = this.wss;
    httpServer.on("upgrade", (request, socket, head) => {
      if (request.url === "/ws/flags") {
        wss.handleUpgrade(request, socket, head, (ws: WsClient) => {
          this.handleConnection(ws);
        });
      }
    });

    logger.info("Feature flags WebSocket broadcaster initialized");
  }

  private handleConnection(ws: WsClient) {
    logger.info("New WebSocket client connected", { clientCount: this.clients.size + 1 });
    this.clients.add(ws);

    ws.send(
      JSON.stringify({
        type: "connected",
        message: "Connected to feature flags broadcaster",
      }),
    );

    ws.on("message", (data: Buffer | string) => {
      try {
        const message = JSON.parse(data.toString()) as { type?: string };
        if (message.type === "ping") {
          ws.send(JSON.stringify({ type: "pong" }));
        }
      } catch (error) {
        logger.error("Error parsing WebSocket message", {
          error: error instanceof Error ? error.message : String(error),
        });
      }
    });

    ws.on("close", () => {
      this.clients.delete(ws);
      logger.info("Client disconnected", { clientCount: this.clients.size });
    });

    ws.on("error", (error: Error) => {
      logger.error("WebSocket error", { error: error.message });
      this.clients.delete(ws);
    });
  }

  public broadcast(
    type: "flag_created" | "flag_updated" | "flag_deleted" | "flag_killed",
    data: { id?: string | number } | Record<string, unknown>,
  ) {
    const message = JSON.stringify({ type, data, timestamp: new Date().toISOString() });

    const idVal = typeof data === "object" && data !== null && "id" in data ? String(data.id ?? "") : "";
    logger.info(`Broadcasting ${type}`, { flagId: idVal, clientCount: this.clients.size });

    this.clients.forEach((client) => {
      if (client.readyState === 1) {
        client.send(message, (error?: Error) => {
          if (error) {
            logger.error("Error sending message to client", { error: error.message });
            this.clients.delete(client);
          }
        });
      }
    });
  }

  public broadcastFlagCreated(flag: { id?: string | number }) {
    this.broadcast("flag_created", flag);
  }

  public broadcastFlagUpdated(flag: { id?: string | number }) {
    this.broadcast("flag_updated", flag);
  }

  public broadcastFlagDeleted(flagId: string) {
    this.broadcast("flag_deleted", { id: flagId });
  }

  public broadcastFlagKilled(flag: { id?: string | number }) {
    this.broadcast("flag_killed", flag);
  }

  public getClientCount(): number {
    return this.clients.size;
  }

  public close() {
    logger.info("Closing broadcaster", { clientCount: this.clients.size });
    this.clients.forEach((client) => {
      client.close();
    });
    this.wss?.close();
  }
}

let broadcaster: FeatureFlagsBroadcaster | null = null;

export function initializeBroadcaster(httpServer: HTTPServer) {
  broadcaster = new FeatureFlagsBroadcaster(httpServer);
  return broadcaster;
}

export function getBroadcaster(): FeatureFlagsBroadcaster {
  if (!broadcaster) {
    throw new Error("Feature flags broadcaster not initialized");
  }
  return broadcaster;
}
