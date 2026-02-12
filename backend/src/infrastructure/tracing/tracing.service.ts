import { trace, context, SpanStatusCode, Span } from '@opentelemetry/api';
import { logger } from '../../config';

const TRACER_NAME = 'saas-auth-tracer';

export class TracingService {
    private tracer = trace.getTracer(TRACER_NAME);

    /**
     * Get the current active trace ID from context.
     */
    getCurrentTraceId(): string | undefined {
        const span = trace.getActiveSpan();
        if (span) {
            return span.spanContext().traceId;
        }
        return undefined;
    }

    /**
     * Start a new span for a given operation.
     */
    startSpan(name: string, attributes?: Record<string, string>): Span {
        const span = this.tracer.startSpan(name);
        if (attributes) {
            for (const [key, value] of Object.entries(attributes)) {
                span.setAttribute(key, value);
            }
        }
        return span;
    }

    /**
     * Wrap a function in a traced span.
     */
    async withSpan<T>(name: string, fn: (span: Span) => Promise<T>): Promise<T> {
        const span = this.startSpan(name);
        try {
            const result = await context.with(trace.setSpan(context.active(), span), () => fn(span));
            span.setStatus({ code: SpanStatusCode.OK });
            return result;
        } catch (error) {
            span.setStatus({
                code: SpanStatusCode.ERROR,
                message: error instanceof Error ? error.message : 'Unknown error',
            });
            span.recordException(error instanceof Error ? error : new Error(String(error)));
            throw error;
        } finally {
            span.end();
        }
    }

    /**
     * Record an event on the current active span.
     */
    addEvent(name: string, attributes?: Record<string, string>): void {
        const span = trace.getActiveSpan();
        if (span) {
            span.addEvent(name, attributes);
        }
    }

    /**
     * Set attributes on the current active span.
     */
    setAttributes(attributes: Record<string, string | number | boolean>): void {
        const span = trace.getActiveSpan();
        if (span) {
            for (const [key, value] of Object.entries(attributes)) {
                span.setAttribute(key, value);
            }
        }
    }
}

export const tracingService = new TracingService();
