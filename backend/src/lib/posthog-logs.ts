/**
 * PostHog Logs over OTLP/HTTP.
 *
 * A private `LoggerProvider`, deliberately not registered globally and not
 * attached to the pino logger: only the lines passed to `posthogLog` leave the
 * process. Attributes must never carry secrets, request bodies or user data.
 */
import { SeverityNumber, type Logger } from "@opentelemetry/api-logs";
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http";
import { resourceFromAttributes } from "@opentelemetry/resources";
import { BatchLogRecordProcessor, LoggerProvider } from "@opentelemetry/sdk-logs";

const SEVERITY = {
  info: SeverityNumber.INFO,
  warn: SeverityNumber.WARN,
  error: SeverityNumber.ERROR,
} as const;

let provider: LoggerProvider | null = null;
let otelLogger: Logger | null | undefined;

function getLogger(): Logger | null {
  if (otelLogger !== undefined) return otelLogger;

  const token = process.env.POSTHOG_PROJECT_TOKEN?.trim();
  const host = process.env.POSTHOG_HOST?.trim();
  // getPostHog() already warns at boot when either is missing.
  if (!token || !host) {
    otelLogger = null;
    return otelLogger;
  }

  try {
    provider = new LoggerProvider({
      resource: resourceFromAttributes({
        "service.name": process.env.OTEL_SERVICE_NAME || "rn-backend",
      }),
      processors: [
        new BatchLogRecordProcessor({
          exporter: new OTLPLogExporter({
            url: `${host.replace(/\/+$/, "")}/i/v1/logs`,
            headers: { Authorization: `Bearer ${token}` },
            timeoutMillis: 2000,
          }),
          // Short delay: serverless instances may be frozen between requests.
          scheduledDelayMillis: 1000,
        }),
      ],
    });
    otelLogger = provider.getLogger("posthog-logs");
  } catch {
    otelLogger = null;
  }
  return otelLogger;
}

/** Queue one log line for PostHog. Never throws and never waits on delivery. */
export function posthogLog(
  level: keyof typeof SEVERITY,
  message: string,
  attributes: Record<string, string | number | boolean> = {},
): void {
  getLogger()?.emit({
    severityNumber: SEVERITY[level],
    severityText: level.toUpperCase(),
    body: message,
    attributes,
  });
}

/** Flush queued lines at process exit, waiting at most `timeoutMs`. */
export async function shutdownPostHogLogs(timeoutMs = 3000): Promise<void> {
  if (!provider) return;
  await Promise.race([
    provider.shutdown().catch(() => {}),
    new Promise<void>((resolve) => setTimeout(resolve, timeoutMs).unref()),
  ]);
}
