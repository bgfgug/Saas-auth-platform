import { getRedisClient, RedisKeys, RedisTTL } from '../../config';
import { logger } from '../../config';
import Redis from 'ioredis';

export class RedisService {
    private client: Redis;

    constructor() {
        this.client = getRedisClient();
    }

    // ── Generic Operations ──────────────────────

    async get(key: string): Promise<string | null> {
        return this.client.get(key);
    }

    async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
        if (ttlSeconds) {
            await this.client.setex(key, ttlSeconds, value);
        } else {
            await this.client.set(key, value);
        }
    }

    async del(key: string): Promise<void> {
        await this.client.del(key);
    }

    async exists(key: string): Promise<boolean> {
        const result = await this.client.exists(key);
        return result === 1;
    }

    async incr(key: string): Promise<number> {
        return this.client.incr(key);
    }

    async expire(key: string, ttlSeconds: number): Promise<void> {
        await this.client.expire(key, ttlSeconds);
    }

    async ttl(key: string): Promise<number> {
        return this.client.ttl(key);
    }

    // ── OTP Operations ──────────────────────────

    async getOtpAttempts(userId: string): Promise<number> {
        const key = RedisKeys.otpAttempt(userId);
        const val = await this.client.get(key);
        return val ? parseInt(val, 10) : 0;
    }

    async incrementOtpAttempts(userId: string): Promise<number> {
        const key = RedisKeys.otpAttempt(userId);
        const count = await this.client.incr(key);
        if (count === 1) {
            await this.client.expire(key, RedisTTL.OTP_ATTEMPT);
        }
        return count;
    }

    async isOtpOnCooldown(userId: string): Promise<boolean> {
        const key = RedisKeys.otpCooldown(userId);
        return this.exists(key);
    }

    async setOtpCooldown(userId: string): Promise<void> {
        const key = RedisKeys.otpCooldown(userId);
        await this.client.setex(key, RedisTTL.OTP_COOLDOWN, '1');
    }

    async clearOtpAttempts(userId: string): Promise<void> {
        await this.client.del(RedisKeys.otpAttempt(userId));
        await this.client.del(RedisKeys.otpCooldown(userId));
    }

    // ── Login Attempt Tracking ──────────────────

    async getLoginAttempts(ip: string): Promise<number> {
        const key = RedisKeys.loginAttempt(ip);
        const val = await this.client.get(key);
        return val ? parseInt(val, 10) : 0;
    }

    async incrementLoginAttempts(ip: string): Promise<number> {
        const key = RedisKeys.loginAttempt(ip);
        const count = await this.client.incr(key);
        if (count === 1) {
            await this.client.expire(key, RedisTTL.LOGIN_ATTEMPT);
        }
        return count;
    }

    async clearLoginAttempts(ip: string): Promise<void> {
        await this.client.del(RedisKeys.loginAttempt(ip));
    }

    // ── Token Blacklist ─────────────────────────

    async blacklistToken(jti: string, ttlSeconds?: number): Promise<void> {
        const key = RedisKeys.tokenBlacklist(jti);
        await this.client.setex(key, ttlSeconds || RedisTTL.TOKEN_BLACKLIST, '1');
    }

    async isTokenBlacklisted(jti: string): Promise<boolean> {
        const key = RedisKeys.tokenBlacklist(jti);
        return this.exists(key);
    }

    // ── Idempotency ─────────────────────────────

    async getIdempotencyResult(key: string): Promise<string | null> {
        const redisKey = RedisKeys.idempotency(key);
        return this.client.get(redisKey);
    }

    async setIdempotencyResult(key: string, result: string): Promise<void> {
        const redisKey = RedisKeys.idempotency(key);
        await this.client.setex(redisKey, RedisTTL.IDEMPOTENCY, result);
    }

    // ── Session Cache ───────────────────────────

    async cacheSession(sessionId: string, data: Record<string, unknown>): Promise<void> {
        const key = RedisKeys.session(sessionId);
        await this.client.setex(key, RedisTTL.SESSION_CACHE, JSON.stringify(data));
    }

    async getCachedSession(sessionId: string): Promise<Record<string, unknown> | null> {
        const key = RedisKeys.session(sessionId);
        const val = await this.client.get(key);
        return val ? JSON.parse(val) as Record<string, unknown> : null;
    }

    async invalidateSession(sessionId: string): Promise<void> {
        const key = RedisKeys.session(sessionId);
        await this.client.del(key);
    }

    // ── IP Ban ──────────────────────────────────

    async banIp(ip: string, ttlSeconds?: number): Promise<void> {
        const key = RedisKeys.ipBan(ip);
        await this.client.setex(key, ttlSeconds || RedisTTL.IP_BAN, '1');
    }

    async isIpBanned(ip: string): Promise<boolean> {
        const key = RedisKeys.ipBan(ip);
        return this.exists(key);
    }

    async unbanIp(ip: string): Promise<void> {
        const key = RedisKeys.ipBan(ip);
        await this.client.del(key);
    }

    // ── Rate Limiting ───────────────────────────

    async checkRateLimit(identifier: string, maxRequests: number, windowSeconds: number): Promise<{
        allowed: boolean;
        remaining: number;
        retryAfter: number;
    }> {
        const key = RedisKeys.rateLimit(identifier);
        const current = await this.client.incr(key);

        if (current === 1) {
            await this.client.expire(key, windowSeconds);
        }

        const ttl = await this.client.ttl(key);
        const remaining = Math.max(0, maxRequests - current);

        return {
            allowed: current <= maxRequests,
            remaining,
            retryAfter: current > maxRequests ? ttl : 0,
        };
    }

    // ── Anomaly Counter ─────────────────────────

    async incrementAnomalyCounter(userId: string, action: string): Promise<number> {
        const key = RedisKeys.anomaly(userId, action);
        const count = await this.client.incr(key);
        if (count === 1) {
            await this.client.expire(key, RedisTTL.ANOMALY_WINDOW);
        }
        return count;
    }

    async getAnomalyCount(userId: string, action: string): Promise<number> {
        const key = RedisKeys.anomaly(userId, action);
        const val = await this.client.get(key);
        return val ? parseInt(val, 10) : 0;
    }
}

// Singleton
export const redisService = new RedisService();
