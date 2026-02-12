import Redis from 'ioredis';
import { env } from './env.config';
import { logger } from './logger.config';

let redisClient: Redis | null = null;

export function getRedisClient(): Redis {
    if (!redisClient) {
        redisClient = new Redis({
            host: env.REDIS_HOST,
            port: env.REDIS_PORT,
            password: env.REDIS_PASSWORD || undefined,
            db: env.REDIS_DB,
            maxRetriesPerRequest: null, // Required for BullMQ
            enableReadyCheck: true,
            retryStrategy(times: number): number | null {
                if (times > 10) {
                    logger.error('❌ Redis: Max retries reached. Giving up.');
                    return null;
                }
                const delay = Math.min(times * 200, 5000);
                logger.warn(`Redis: Retry #${times} in ${delay}ms`);
                return delay;
            },
        });

        redisClient.on('connect', () => {
            logger.info('✅ Redis connected');
        });

        redisClient.on('error', (err: Error) => {
            logger.error('❌ Redis connection error', { error: err.message });
        });

        redisClient.on('close', () => {
            logger.warn('Redis connection closed');
        });
    }

    return redisClient;
}

export async function disconnectRedis(): Promise<void> {
    if (redisClient) {
        await redisClient.quit();
        redisClient = null;
        logger.info('Redis disconnected');
    }
}

// ──────────────────────────────────────────────
// Redis Key Patterns
// ──────────────────────────────────────────────
export const RedisKeys = {
    otpAttempt: (userId: string): string => `otp:attempt:${userId}`,
    otpCooldown: (userId: string): string => `otp:cooldown:${userId}`,
    loginAttempt: (ip: string): string => `login:attempt:${ip}`,
    idempotency: (key: string): string => `idempotency:${key}`,
    tokenBlacklist: (jti: string): string => `token:blacklist:${jti}`,
    session: (sessionId: string): string => `session:${sessionId}`,
    rateLimit: (identifier: string): string => `ratelimit:${identifier}`,
    ipBan: (ip: string): string => `ipban:${ip}`,
    anomaly: (userId: string, action: string): string => `anomaly:${userId}:${action}`,
} as const;

// ──────────────────────────────────────────────
// Redis TTLs (in seconds)
// ──────────────────────────────────────────────
export const RedisTTL = {
    OTP_ATTEMPT: 300,           // 5 minutes
    OTP_COOLDOWN: 60,           // 1 minute
    LOGIN_ATTEMPT: 900,         // 15 minutes
    IDEMPOTENCY: 86400,         // 24 hours
    TOKEN_BLACKLIST: 604800,    // 7 days (match refresh token expiry)
    SESSION_CACHE: 900,         // 15 minutes
    RATE_LIMIT: 900,            // 15 minutes
    IP_BAN: 3600,               // 1 hour
    ANOMALY_WINDOW: 600,        // 10 minutes
} as const;
