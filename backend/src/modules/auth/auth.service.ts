import { authRepository, AuthRepository } from './auth.repository';
import {
    ISignupPayload,
    ILoginPayload,
    IVerifyOtpPayload,
    ISignupResult,
    ILoginResult,
    IRefreshResult,
} from './interfaces';
import {
    hashPassword,
    comparePassword,
    generateTokenPair,
    verifyRefreshToken,
    generateOtp,
} from '../../core/utils';
import { redisService } from '../../infrastructure/cache';
import { enqueueEmail, enqueueAuditLog } from '../../infrastructure/queue';
import { anomalyService } from '../../infrastructure/anomaly';
import { siemService } from '../../infrastructure/siem';
import {
    ConflictError,
    UnauthorizedError,
    BadRequestError,
    TooManyRequestsError,
    NotFoundError,
} from '../../core/errors';
import { securityConfig, logger } from '../../config';

export class AuthService {
    private repository: AuthRepository;

    constructor() {
        this.repository = authRepository;
    }

    // ── SIGNUP ──────────────────────────────────

    async signup(
        payload: ISignupPayload,
        ipAddress: string,
        userAgent: string,
        traceId?: string,
    ): Promise<ISignupResult> {
        // 1. Check if user already exists
        const existingUser = await this.repository.findUserByEmail(payload.email);
        if (existingUser) {
            throw new ConflictError('An account with this email already exists');
        }

        // 2. Hash password
        const passwordHash = await hashPassword(payload.password);

        // 3. Generate OTP
        const otpCode = generateOtp();
        const otpExpiresAt = new Date(
            Date.now() + securityConfig.otp.expiryMinutes * 60 * 1000,
        );

        // 4. Transactional create: User + Role + OTP + Audit
        const user = await this.repository.createUserWithTransaction({
            email: payload.email,
            passwordHash,
            firstName: payload.firstName,
            lastName: payload.lastName,
            agreementAccepted: payload.agreementAccepted,
            agreementVersion: payload.agreementVersion,
            otpCode,
            otpExpiresAt,
            ipAddress,
            userAgent,
            traceId,
        });

        // 5. Set OTP cooldown in Redis
        await redisService.setOtpCooldown(user.id);

        // 6. Enqueue OTP email job
        await enqueueEmail({
            type: 'OTP',
            to: payload.email,
            subject: 'Verify your email',
            templateData: { otp: otpCode, name: payload.firstName },
        });

        logger.info('User signed up successfully', { userId: user.id, email: payload.email });

        return {
            userId: user.id,
            email: user.email,
            message: 'Account created. Please verify your email with the OTP sent.',
        };
    }

    // ── VERIFY OTP ──────────────────────────────

    async verifyOtp(
        payload: IVerifyOtpPayload,
        ipAddress: string,
        userAgent: string,
        traceId?: string,
    ): Promise<{ message: string }> {
        const user = await this.repository.findUserByEmail(payload.email);
        if (!user) {
            throw new NotFoundError('User not found');
        }

        // Check attempts in Redis
        const attempts = await redisService.getOtpAttempts(user.id);
        if (attempts >= securityConfig.otp.maxAttempts) {
            await enqueueAuditLog({
                userId: user.id,
                action: 'OTP_VERIFY',
                ipAddress,
                userAgent,
                status: 'BLOCKED',
                metadata: { reason: 'Max attempts exceeded' },
                traceId,
            });
            throw new TooManyRequestsError('Too many OTP attempts. Please request a new code.');
        }

        // Find latest valid OTP
        const otpRecord = await this.repository.findLatestValidOtp(user.id, payload.purpose);
        if (!otpRecord) {
            throw new BadRequestError('No valid OTP found. Please request a new code.');
        }

        // Verify code
        if (otpRecord.code !== payload.code) {
            await redisService.incrementOtpAttempts(user.id);
            await this.repository.incrementOtpAttempts(otpRecord.id);

            await enqueueAuditLog({
                userId: user.id,
                action: 'OTP_VERIFY',
                ipAddress,
                userAgent,
                status: 'FAILURE',
                metadata: { reason: 'Invalid code' },
                traceId,
            });

            throw new BadRequestError('Invalid OTP code');
        }

        // Mark OTP as used
        await this.repository.markOtpAsUsed(otpRecord.id);
        await redisService.clearOtpAttempts(user.id);

        // If email verification, update user
        if (payload.purpose === 'EMAIL_VERIFICATION') {
            await this.repository.verifyUserEmail(user.id);

            // Enqueue welcome email
            await enqueueEmail({
                type: 'WELCOME',
                to: user.email,
                subject: 'Welcome!',
                templateData: { name: user.firstName },
            });
        }

        await enqueueAuditLog({
            userId: user.id,
            action: 'OTP_VERIFY',
            ipAddress,
            userAgent,
            status: 'SUCCESS',
            metadata: { purpose: payload.purpose },
            traceId,
        });

        logger.info('OTP verified', { userId: user.id, purpose: payload.purpose });

        return { message: 'OTP verified successfully' };
    }

    // ── LOGIN ───────────────────────────────────

    async login(payload: ILoginPayload, traceId?: string): Promise<ILoginResult> {
        const { email, password, ipAddress, userAgent } = payload;

        // 1. Check login rate limit via Redis
        const loginAttempts = await redisService.getLoginAttempts(ipAddress);
        if (loginAttempts >= securityConfig.rateLimit.loginMax) {
            await siemService.bruteForceDetected(ipAddress, loginAttempts);
            await enqueueAuditLog({
                action: 'LOGIN',
                ipAddress,
                userAgent,
                status: 'BLOCKED',
                metadata: { reason: 'Rate limit exceeded', attempts: loginAttempts },
                traceId,
            });
            throw new TooManyRequestsError('Too many login attempts. Please try again later.');
        }

        // 2. Find user
        const user = await this.repository.findUserByEmail(email);
        if (!user) {
            await redisService.incrementLoginAttempts(ipAddress);
            await enqueueAuditLog({
                action: 'LOGIN',
                ipAddress,
                userAgent,
                status: 'FAILURE',
                metadata: { reason: 'User not found', email },
                traceId,
            });
            throw new UnauthorizedError('Invalid email or password');
        }

        // 3. Check if user is banned/inactive
        if (user.isBanned) {
            throw new UnauthorizedError('Your account has been suspended');
        }
        if (!user.isActive) {
            throw new UnauthorizedError('Your account is deactivated');
        }
        if (user.deletedAt) {
            throw new UnauthorizedError('Invalid email or password');
        }

        // 4. Check email verification
        if (!user.isEmailVerified) {
            throw new UnauthorizedError('Please verify your email before logging in');
        }

        // 5. Verify password
        const isPasswordValid = await comparePassword(password, user.passwordHash);
        if (!isPasswordValid) {
            await redisService.incrementLoginAttempts(ipAddress);
            await siemService.loginFailure(user.id, ipAddress, { email });

            await enqueueAuditLog({
                userId: user.id,
                action: 'LOGIN',
                ipAddress,
                userAgent,
                status: 'FAILURE',
                metadata: { reason: 'Invalid password' },
                traceId,
            });

            throw new UnauthorizedError('Invalid email or password');
        }

        // 6. Anomaly check
        const anomalyResult = await anomalyService.checkLoginAnomaly(user.id, ipAddress);
        if (anomalyResult.isAnomaly) {
            throw new TooManyRequestsError(anomalyResult.reason || 'Suspicious activity detected');
        }

        // 7. Get user roles
        const roles = await this.repository.getUserRoles(user.id);

        // 8. Generate tokens
        const tokens = generateTokenPair({
            userId: user.id,
            email: user.email,
            roles,
            sessionId: '', // Will be updated after session creation
        });

        // 9. Handle device tracking
        let deviceId: string | undefined;
        if (payload.deviceFingerprint) {
            const device = await this.repository.upsertDevice(user.id, {
                fingerprint: payload.deviceFingerprint,
                deviceName: payload.deviceName,
                deviceType: payload.deviceType,
                os: payload.os,
                browser: payload.browser,
                ipAddress,
            });
            deviceId = device.id;
        }

        // 10. Create session
        const session = await this.repository.createSession({
            userId: user.id,
            jti: tokens.refreshTokenJti,
            ipAddress,
            userAgent,
            deviceId,
            expiresAt: tokens.refreshTokenExpiresAt,
        });

        // 11. Re-generate tokens with session ID
        const finalTokens = generateTokenPair({
            userId: user.id,
            email: user.email,
            roles,
            sessionId: session.id,
        });

        // 12. Cache session in Redis
        await redisService.cacheSession(session.id, {
            userId: user.id,
            email: user.email,
            roles,
            sessionId: session.id,
        });

        // 13. Clear login attempts
        await redisService.clearLoginAttempts(ipAddress);

        // 14. Update last login
        await this.repository.updateLastLogin(user.id);

        // 15. Audit log
        await enqueueAuditLog({
            userId: user.id,
            action: 'LOGIN',
            ipAddress,
            userAgent,
            status: 'SUCCESS',
            metadata: { deviceId, sessionId: session.id },
            traceId,
        });

        logger.info('User logged in', { userId: user.id, sessionId: session.id });

        return {
            tokens: finalTokens,
            user: {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                roles,
            },
            sessionId: session.id,
        };
    }

    // ── REFRESH TOKEN ───────────────────────────

    async refreshToken(
        refreshToken: string,
        ipAddress: string,
        userAgent: string,
        traceId?: string,
    ): Promise<IRefreshResult> {
        // 1. Verify refresh token
        const payload = verifyRefreshToken(refreshToken);

        // 2. Check if token is blacklisted
        const isBlacklisted = await redisService.isTokenBlacklisted(payload.jti);
        if (isBlacklisted) {
            throw new UnauthorizedError('Refresh token has been revoked');
        }

        // 3. Find session
        const session = await this.repository.findSessionByJti(payload.jti);
        if (!session || session.isRevoked) {
            throw new UnauthorizedError('Session not found or has been revoked');
        }

        // 4. Check session expiry
        if (session.expiresAt < new Date()) {
            throw new UnauthorizedError('Session has expired');
        }

        // 5. Get user and roles
        const user = await this.repository.findUserById(payload.userId);
        if (!user || !user.isActive || user.isBanned) {
            throw new UnauthorizedError('User account is not active');
        }

        const roles = await this.repository.getUserRoles(user.id);

        // 6. Blacklist old refresh token
        await redisService.blacklistToken(payload.jti);

        // 7. Generate new token pair (rotation)
        const newTokens = generateTokenPair({
            userId: user.id,
            email: user.email,
            roles,
            sessionId: session.id,
        });

        // 8. Update session with new JTI
        await this.repository.revokeSession(session.id);
        await this.repository.createSession({
            userId: user.id,
            jti: newTokens.refreshTokenJti,
            ipAddress,
            userAgent,
            deviceId: session.deviceId || undefined,
            expiresAt: newTokens.refreshTokenExpiresAt,
        });

        // 9. Update session activity
        await redisService.cacheSession(session.id, {
            userId: user.id,
            email: user.email,
            roles,
            sessionId: session.id,
        });

        await enqueueAuditLog({
            userId: user.id,
            action: 'TOKEN_REFRESH',
            ipAddress,
            userAgent,
            status: 'SUCCESS',
            traceId,
        });

        logger.info('Token refreshed', { userId: user.id, sessionId: session.id });

        return { tokens: newTokens };
    }

    // ── LOGOUT ──────────────────────────────────

    async logout(
        userId: string,
        sessionId: string,
        jti: string,
        ipAddress: string,
        userAgent: string,
        traceId?: string,
    ): Promise<{ message: string }> {
        // 1. Blacklist access token
        await redisService.blacklistToken(jti);

        // 2. Find and revoke session
        const session = await this.repository.findSessionByJti(jti);
        if (session) {
            await this.repository.revokeSession(session.id);
            // Also blacklist the refresh token JTI
            await redisService.blacklistToken(session.jti);
        }

        // 3. Invalidate session cache
        await redisService.invalidateSession(sessionId);

        // 4. Audit log
        await enqueueAuditLog({
            userId,
            action: 'LOGOUT',
            ipAddress,
            userAgent,
            status: 'SUCCESS',
            metadata: { sessionId },
            traceId,
        });

        logger.info('User logged out', { userId, sessionId });

        return { message: 'Logged out successfully' };
    }

    // ── RESEND OTP ──────────────────────────────

    async resendOtp(
        email: string,
        purpose: string,
        ipAddress: string,
        userAgent: string,
        traceId?: string,
    ): Promise<{ message: string }> {
        const user = await this.repository.findUserByEmail(email);
        if (!user) {
            // Don't reveal if user exists
            return { message: 'If the email exists, a new OTP has been sent.' };
        }

        // Check cooldown
        const isOnCooldown = await redisService.isOtpOnCooldown(user.id);
        if (isOnCooldown) {
            throw new TooManyRequestsError(
                `Please wait ${securityConfig.otp.cooldownSeconds} seconds before requesting a new OTP`,
            );
        }

        // Check anomaly
        const anomalyResult = await anomalyService.checkOtpAnomaly(user.id);
        if (anomalyResult.isAnomaly) {
            throw new TooManyRequestsError(anomalyResult.reason || 'Too many OTP requests');
        }

        // Generate new OTP
        const otpCode = generateOtp();
        const otpExpiresAt = new Date(
            Date.now() + securityConfig.otp.expiryMinutes * 60 * 1000,
        );

        await this.repository.createOtp({
            userId: user.id,
            code: otpCode,
            purpose,
            expiresAt: otpExpiresAt,
        });

        // Set cooldown
        await redisService.setOtpCooldown(user.id);

        // Enqueue email
        await enqueueEmail({
            type: 'OTP',
            to: user.email,
            subject: 'Your Verification Code',
            templateData: { otp: otpCode, name: user.firstName },
        });

        await enqueueAuditLog({
            userId: user.id,
            action: 'OTP_REQUEST',
            ipAddress,
            userAgent,
            status: 'SUCCESS',
            metadata: { purpose },
            traceId,
        });

        return { message: 'If the email exists, a new OTP has been sent.' };
    }
}

export const authService = new AuthService();
