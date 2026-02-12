import jwt, { JwtPayload, SignOptions } from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { securityConfig } from '../../config';

// ── Token Payload Interfaces ──────────────────

export interface AccessTokenPayload {
    userId: string;
    email: string;
    roles: string[];
    sessionId: string;
    jti: string;
}

export interface RefreshTokenPayload {
    userId: string;
    sessionId: string;
    jti: string;
}

export interface TokenPair {
    accessToken: string;
    refreshToken: string;
    accessTokenJti: string;
    refreshTokenJti: string;
    accessTokenExpiresAt: Date;
    refreshTokenExpiresAt: Date;
}

// ── Token Generation ──────────────────────────

export function generateTokenPair(payload: {
    userId: string;
    email: string;
    roles: string[];
    sessionId: string;
}): TokenPair {
    const accessJti = uuidv4();
    const refreshJti = uuidv4();

    const accessTokenPayload: AccessTokenPayload = {
        userId: payload.userId,
        email: payload.email,
        roles: payload.roles,
        sessionId: payload.sessionId,
        jti: accessJti,
    };

    const refreshTokenPayload: RefreshTokenPayload = {
        userId: payload.userId,
        sessionId: payload.sessionId,
        jti: refreshJti,
    };

    const accessOptions: SignOptions = {
        expiresIn: securityConfig.jwt.accessExpiry as any,
        issuer: securityConfig.jwt.issuer,
        subject: payload.userId,
    };

    const refreshOptions: SignOptions = {
        expiresIn: securityConfig.jwt.refreshExpiry as any,
        issuer: securityConfig.jwt.issuer,
        subject: payload.userId,
    };

    const accessToken = jwt.sign(accessTokenPayload, securityConfig.jwt.accessSecret, accessOptions);
    const refreshToken = jwt.sign(
        refreshTokenPayload,
        securityConfig.jwt.refreshSecret,
        refreshOptions,
    );

    // Calculate expiry dates
    const accessDecoded = jwt.decode(accessToken) as JwtPayload;
    const refreshDecoded = jwt.decode(refreshToken) as JwtPayload;

    return {
        accessToken,
        refreshToken,
        accessTokenJti: accessJti,
        refreshTokenJti: refreshJti,
        accessTokenExpiresAt: new Date((accessDecoded.exp ?? 0) * 1000),
        refreshTokenExpiresAt: new Date((refreshDecoded.exp ?? 0) * 1000),
    };
}

// ── Token Verification ────────────────────────

export function verifyAccessToken(token: string): AccessTokenPayload {
    return jwt.verify(token, securityConfig.jwt.accessSecret, {
        issuer: securityConfig.jwt.issuer,
    }) as AccessTokenPayload;
}

export function verifyRefreshToken(token: string): RefreshTokenPayload {
    return jwt.verify(token, securityConfig.jwt.refreshSecret, {
        issuer: securityConfig.jwt.issuer,
    }) as RefreshTokenPayload;
}

// ── OTP Generation ────────────────────────────

export function generateOtp(length: number = securityConfig.otp.length): string {
    const digits = '0123456789';
    let otp = '';
    for (let i = 0; i < length; i++) {
        otp += digits[Math.floor(Math.random() * digits.length)];
    }
    return otp;
}
