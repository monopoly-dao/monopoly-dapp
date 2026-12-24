import { SeverityNumber } from '@opentelemetry/api-logs';
import { OTLPLogExporter } from '@opentelemetry/exporter-logs-otlp-http';
import { resourceFromAttributes } from '@opentelemetry/resources';
import {
  BatchLogRecordProcessor,
  LoggerProvider,
} from '@opentelemetry/sdk-logs';
import { after } from 'next/server';
import 'server-only';

// A private provider, never registered globally: only lines passed to
// emitPostHogLog() are sent to PostHog Logs.
let loggerProvider: LoggerProvider | null = null;
let hasWarnedMissingConfig = false;

function getLoggerProvider(): LoggerProvider | null {
  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim();

  if (!token || !host) {
    if (!hasWarnedMissingConfig && process.env.NODE_ENV !== 'production') {
      hasWarnedMissingConfig = true;
      const missing = token
        ? 'NEXT_PUBLIC_POSTHOG_HOST'
        : 'NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN';
      // eslint-disable-next-line no-console
      console.warn(
        `${missing} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missing} is configured`
      );
    }
    return null;
  }

  if (!loggerProvider) {
    loggerProvider = new LoggerProvider({
      resource: resourceFromAttributes({ 'service.name': 'monopoly-dapp' }),
      processors: [
        new BatchLogRecordProcessor({
          exporter: new OTLPLogExporter({
            url: `${host.replace(/\/$/, '')}/i/v1/logs`,
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            timeoutMillis: 2000,
          }),
        }),
      ],
    });
  }

  return loggerProvider;
}

/**
 * Emits one log line to PostHog Logs. Call only while handling a request.
 * Pass fixed messages and non-personal attributes.
 */
export function emitPostHogLog(
  level: 'info' | 'warn' | 'error',
  body: string,
  attributes: Record<string, string | number> = {}
): void {
  const provider = getLoggerProvider();
  if (!provider) return;

  provider.getLogger('monopoly-dapp').emit({
    body,
    severityNumber: {
      info: SeverityNumber.INFO,
      warn: SeverityNumber.WARN,
      error: SeverityNumber.ERROR,
    }[level],
    severityText: level.toUpperCase(),
    attributes,
  });

  // Flush after the response is sent, before a serverless function freezes.
  after(() => provider.forceFlush().catch(() => undefined));
}
