import { z } from 'zod';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

// Load environment-specific .env file, with fallback to .env
const envFile = `.env.${process.env.NODE_ENV || 'development'}`;
const envPath = path.resolve(process.cwd(), envFile);

if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
} else {
    // Fallback to default .env for backward compatibility
    dotenv.config();
}

const envSchema = z.object({
    // Application
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    PORT: z.coerce.number().default(3000),
    API_PREFIX: z.string().default('/api/v1'),

    // Database
    DATABASE_URL: z.string().url(),

    // Redis
    REDIS_HOST: z.string().default('localhost'),
    REDIS_PORT: z.coerce.number().default(6379),
    REDIS_PASSWORD: z.string().optional().default(''),
    REDIS_DB: z.coerce.number().default(0),

    // JWT
    JWT_ACCESS_SECRET: z.string().min(16),
    JWT_REFRESH_SECRET: z.string().min(16),
    JWT_ACCESS_EXPIRY: z.string().default('15m'),
    JWT_REFRESH_EXPIRY: z.string().default('7d'),
    JWT_ISSUER: z.string().default('saas-auth'),

    // Bcrypt
    BCRYPT_SALT_ROUNDS: z.coerce.number().default(12),

    // OTP
    OTP_LENGTH: z.coerce.number().default(6),
    OTP_EXPIRY_MINUTES: z.coerce.number().default(5),
    OTP_MAX_ATTEMPTS: z.coerce.number().default(5),
    OTP_COOLDOWN_SECONDS: z.coerce.number().default(60),

    // Rate Limiting
    RATE_LIMIT_WINDOW_MS: z.coerce.number().default(900000),
    RATE_LIMIT_MAX_REQUESTS: z.coerce.number().default(100),
    LOGIN_RATE_LIMIT_MAX: z.coerce.number().default(5),
    LOGIN_RATE_LIMIT_WINDOW_MS: z.coerce.number().default(900000),

    // SMTP
    SMTP_HOST: z.string().default('smtp.mailtrap.io'),
    SMTP_PORT: z.coerce.number().default(587),
    SMTP_USER: z.string().default(''),
    SMTP_PASS: z.string().default(''),
    SMTP_FROM: z.string().email().default('noreply@saas-auth.com'),

    // CORS
    CORS_ORIGIN: z.string().default('http://localhost:3000'),
    CORS_CREDENTIALS: z
        .string()
        .transform((val) => val === 'true')
        .default('true'),

    // OpenTelemetry
    OTEL_SERVICE_NAME: z.string().default('saas-auth'),
    OTEL_EXPORTER_OTLP_ENDPOINT: z.string().default('http://localhost:4318/v1/traces'),

    // SIEM
    SIEM_ENDPOINT: z.string().default('http://localhost:9200'),
    SIEM_API_KEY: z.string().optional().default(''),
    SIEM_ENABLED: z
        .string()
        .transform((val) => val === 'true')
        .default('false'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
    console.error('❌ Invalid environment variables:');
    console.error(parsed.error.flatten().fieldErrors);
    process.exit(1);
}

export const env = parsed.data;

export type EnvConfig = z.infer<typeof envSchema>;
