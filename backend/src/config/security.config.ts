import { env } from './env.config';

export const securityConfig = {
    jwt: {
        accessSecret: env.JWT_ACCESS_SECRET,
        refreshSecret: env.JWT_REFRESH_SECRET,
        accessExpiry: env.JWT_ACCESS_EXPIRY,
        refreshExpiry: env.JWT_REFRESH_EXPIRY,
        issuer: env.JWT_ISSUER,
    },

    bcrypt: {
        saltRounds: env.BCRYPT_SALT_ROUNDS,
    },

    otp: {
        length: env.OTP_LENGTH,
        expiryMinutes: env.OTP_EXPIRY_MINUTES,
        maxAttempts: env.OTP_MAX_ATTEMPTS,
        cooldownSeconds: env.OTP_COOLDOWN_SECONDS,
    },

    rateLimit: {
        windowMs: env.RATE_LIMIT_WINDOW_MS,
        maxRequests: env.RATE_LIMIT_MAX_REQUESTS,
        loginMax: env.LOGIN_RATE_LIMIT_MAX,
        loginWindowMs: env.LOGIN_RATE_LIMIT_WINDOW_MS,
    },

    cors: {
        origin: env.CORS_ORIGIN,
        credentials: env.CORS_CREDENTIALS,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: [
            'Content-Type',
            'Authorization',
            'X-Requested-With',
            'X-Idempotency-Key',
            'X-Device-Fingerprint',
        ],
    },

    cookie: {
        httpOnly: true,
        secure: env.NODE_ENV === 'production',
        sameSite: (env.NODE_ENV === 'production' ? 'strict' : 'lax') as 'strict' | 'lax' | 'none',
        path: '/',
    },
};
