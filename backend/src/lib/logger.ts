import pino, { type Logger as PinoLogger } from "pino";
import { isProductionEnv } from "../config/env.js";

export type LogLevel = "debug" | "info" | "warn" | "error";

export interface LogContext {
  [key: string]: unknown;
}

/**
 * Structured logger (architecture phase 6), backed by pino.
 *
 * Production: one JSON line per entry on stdout (Cloud Logging / CloudWatch /
 * Grafana Loki ingest it as-is). Development: same JSON, debug enabled.
 * `LOG_LEVEL` overrides the level. Secrets are redacted by path.
 * The public API (`logger.info(message, context)`) is unchanged, so every
 * existing call site keeps working.
 */
class StructuredLogger {
  private readonly pino: PinoLogger;

  constructor() {
    const isProd = isProductionEnv();
    this.pino = pino({
      level: process.env.LOG_LEVEL?.trim() || (isProd ? "info" : "debug"),
      base: { service: process.env.OTEL_SERVICE_NAME || "rn-backend" },
      timestamp: pino.stdTimeFunctions.isoTime,
      messageKey: "message",
      formatters: { level: (label) => ({ level: label }) },
      redact: {
        paths: [
          "context.authorization",
          "context.cookie",
          "context.token",
          "context.password",
          "context.apiKey",
          "context.headers.authorization",
          "context.headers.cookie",
        ],
        censor: "[redacted]",
      },
    });
  }

  private log(level: LogLevel, message: string, context?: LogContext) {
    if (context) this.pino[level]({ context }, message);
    else this.pino[level](message);
  }

  /** Child logger carrying fixed bindings (e.g. requestId, queue name). */
  child(bindings: LogContext): PinoLogger {
    return this.pino.child(bindings);
  }

  debug(message: string, context?: LogContext) {
    this.log("debug", message, context);
  }

  info(message: string, context?: LogContext) {
    this.log("info", message, context);
  }

  warn(message: string, context?: LogContext) {
    this.log("warn", message, context);
  }

  error(message: string, context?: LogContext) {
    this.log("error", message, context);
  }
}

export const logger = new StructuredLogger();
export default logger;
