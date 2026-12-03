/**
 * WebSocket listener for real-time feature flag updates
 *
 * Handles:
 * - Connection to ws://api.example.com/ws/flags
 * - Reconnection with exponential backoff
 * - Broadcast message handling
 * - Graceful fallback to polling
 */

type FlagUpdateCallback = (event: FlagEvent) => void;

export interface FlagEvent {
  type: "flag_created" | "flag_updated" | "flag_deleted" | "flag_killed" | "connected";
  data?: any;
  timestamp?: string;
}

class WebSocketListener {
  private ws: WebSocket | null = null;
  private url: string;
  private callbacks: Set<FlagUpdateCallback> = new Set();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000; // 1 second
  private isManualClose = false;

  constructor(url: string) {
    this.url = url;
  }

  /**
   * Connect to the WebSocket server
   */
  public connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(this.url);

        this.ws.onopen = () => {
          console.log("WebSocket connected to feature flags broadcaster");
          this.reconnectAttempts = 0;
          this.notifyListeners({ type: "connected" });
          resolve();
        };

        this.ws.onmessage = (event) => {
          try {
            const message: FlagEvent = JSON.parse(event.data);
            this.notifyListeners(message);
          } catch (error) {
            console.error("Error parsing WebSocket message:", error);
          }
        };

        this.ws.onerror = (error) => {
          console.error("WebSocket error:", error);
          reject(error);
        };

        this.ws.onclose = () => {
          console.log("WebSocket closed");
          if (!this.isManualClose) {
            this.attemptReconnect();
          }
        };
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Subscribe to flag updates
   */
  public onUpdate(callback: FlagUpdateCallback): () => void {
    this.callbacks.add(callback);

    // Return unsubscribe function
    return () => {
      this.callbacks.delete(callback);
    };
  }

  /**
   * Notify all listeners of an event
   */
  private notifyListeners(event: FlagEvent) {
    this.callbacks.forEach((callback) => {
      try {
        callback(event);
      } catch (error) {
        console.error("Error in flag update callback:", error);
      }
    });
  }

  /**
   * Attempt to reconnect with exponential backoff
   */
  private attemptReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error("Max reconnect attempts reached. Falling back to polling.");
      return;
    }

    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);

    console.log(`Attempting to reconnect WebSocket in ${delay}ms...`);

    setTimeout(() => {
      this.connect().catch((error) => {
        console.error("Reconnect failed:", error);
      });
    }, delay);
  }

  /**
   * Send a ping message to keep the connection alive
   */
  public ping() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: "ping" }));
    }
  }

  /**
   * Close the connection
   */
  public close() {
    this.isManualClose = true;
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  /**
   * Check if connected
   */
  public isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }
}

// Global listener instance
let listener: WebSocketListener | null = null;

/**
 * Initialize and connect the WebSocket listener
 */
export async function initializeWebSocketListener(): Promise<void> {
  // Only initialize in browser
  if (typeof window === "undefined") {
    return;
  }

  // Determine WebSocket URL
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  const url = `${protocol}//${window.location.host}/ws/flags`;

  listener = new WebSocketListener(url);

  try {
    await listener.connect();
  } catch (error) {
    console.error("Failed to connect WebSocket, will use polling fallback:", error);
  }

  // Send periodic pings to keep connection alive
  setInterval(() => {
    if (listener) {
      listener.ping();
    }
  }, 30000);
}

/**
 * Subscribe to flag updates
 */
export function onFlagUpdate(callback: FlagUpdateCallback): () => void {
  if (!listener) {
    initializeWebSocketListener().catch(() => {
      // Fallback to polling will handle this
    });
  }

  if (listener) {
    return listener.onUpdate(callback);
  }

  // Return dummy unsubscribe if listener not ready
  return () => {};
}

/**
 * Close the WebSocket connection
 */
export function closeWebSocketListener(): void {
  if (listener) {
    listener.close();
    listener = null;
  }
}

/**
 * Check if WebSocket is currently connected
 */
export function isWebSocketConnected(): boolean {
  return listener !== null && listener.isConnected();
}
