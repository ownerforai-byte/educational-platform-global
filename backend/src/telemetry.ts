/**
 * OpenTelemetry tracing bootstrap (architecture phase 6).
 *
 * Opt-in: does nothing unless `OTEL_EXPORTER_OTLP_ENDPOINT` is set, so local
 * dev, CI and the free-tier deploy carry zero overhead. When enabled it
 * auto-instruments http/express/pg/ioredis and exports traces over OTLP/HTTP
 * (Grafana Tempo, Honeycomb, Jaeger, …). Must be started before `./app` is
 * imported so instrumentation can patch modules on load.
 */
export async function startTelemetry(): Promise<(() => Promise<void>) | null> {
  const endpoint = process.env.OTEL_EXPORTER_OTLP_ENDPOINT?.trim();
  if (!endpoint) return null;

  const [{ NodeSDK }, { getNodeAutoInstrumentations }, { OTLPTraceExporter }] = await Promise.all([
    import("@opentelemetry/sdk-node"),
    import("@opentelemetry/auto-instrumentations-node"),
    import("@opentelemetry/exporter-trace-otlp-http"),
  ]);

  const sdk = new NodeSDK({
    serviceName: process.env.OTEL_SERVICE_NAME || "rn-backend",
    traceExporter: new OTLPTraceExporter({ url: `${endpoint.replace(/\/+$/, "")}/v1/traces` }),
    instrumentations: [
      getNodeAutoInstrumentations({
        // fs spans are noise for an API server.
        "@opentelemetry/instrumentation-fs": { enabled: false },
      }),
    ],
  });
  sdk.start();
  console.log("[OTel] tracing enabled");
  return () => sdk.shutdown();
}
