import { NodeSDK } from '@opentelemetry/sdk-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { HttpInstrumentation } from '@opentelemetry/instrumentation-http';
import { ExpressInstrumentation } from '@opentelemetry/instrumentation-express';
import { Resource } from '@opentelemetry/resources';
import { ATTR_SERVICE_NAME } from '@opentelemetry/semantic-conventions';
import { env } from './env.config';
import { logger } from './logger.config';

let sdk: NodeSDK | null = null;

export function initTracing(): void {
    if (env.NODE_ENV === 'test') {
        logger.info('Tracing disabled in test environment');
        return;
    }

    try {
        const traceExporter = new OTLPTraceExporter({
            url: env.OTEL_EXPORTER_OTLP_ENDPOINT,
        });

        sdk = new NodeSDK({
            resource: new Resource({
                [ATTR_SERVICE_NAME]: env.OTEL_SERVICE_NAME,
            }),
            traceExporter,
            instrumentations: [
                new HttpInstrumentation(),
                new ExpressInstrumentation(),
            ],
        });

        sdk.start();
        logger.info('✅ OpenTelemetry tracing initialized');
    } catch (error) {
        logger.warn('⚠️ OpenTelemetry tracing failed to initialize — continuing without tracing', {
            error: error instanceof Error ? error.message : 'Unknown error',
        });
    }
}

export async function shutdownTracing(): Promise<void> {
    if (sdk) {
        try {
            await sdk.shutdown();
            logger.info('OpenTelemetry tracing shut down');
        } catch (error) {
            logger.error('Error shutting down tracing', { error });
        }
    }
}
