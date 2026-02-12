import winston from 'winston';
import { env } from './env.config';

const { combine, timestamp, printf, colorize, errors, json } = winston.format;

// Custom format for development
const devFormat = printf(({ level, message, timestamp: ts, traceId, ...meta }) => {
    const trace = traceId ? ` [trace:${traceId as string}]` : '';
    const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
    return `${ts as string} ${level}${trace}: ${message as string}${metaStr}`;
});

// Create the logger
export const logger = winston.createLogger({
    level: env.NODE_ENV === 'development' ? 'debug' : 'info',
    defaultMeta: {
        service: env.OTEL_SERVICE_NAME,
    },
    format: combine(errors({ stack: true }), timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' })),
    transports: [
        // Console transport
        new winston.transports.Console({
            format:
                env.NODE_ENV === 'development'
                    ? combine(colorize(), devFormat)
                    : combine(json()),
        }),

        // File transports for production
        ...(env.NODE_ENV === 'production'
            ? [
                new winston.transports.File({
                    filename: 'logs/error.log',
                    level: 'error',
                    format: combine(json()),
                    maxsize: 10485760, // 10MB
                    maxFiles: 5,
                }),
                new winston.transports.File({
                    filename: 'logs/combined.log',
                    format: combine(json()),
                    maxsize: 10485760,
                    maxFiles: 10,
                }),
            ]
            : []),
    ],
    exitOnError: false,
});

// Create a child logger with traceId
export function createChildLogger(traceId: string): winston.Logger {
    return logger.child({ traceId });
}
