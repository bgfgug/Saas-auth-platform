import { PrismaClient, User, Session, OtpRecord, Device } from '@prisma/client';
import { getPrismaClient, logger } from '../../config';
import { IDeviceInfo } from './interfaces';

export class AuthRepository {
    private prisma: PrismaClient;

    constructor() {
        this.prisma = getPrismaClient();
    }

    // ── User Operations ─────────────────────────

    async findUserByEmail(email: string): Promise<User | null> {
        return this.prisma.user.findUnique({
            where: { email },
        });
    }

    async findUserById(id: string): Promise<User | null> {
        return this.prisma.user.findUnique({
            where: { id },
        });
    }

    async getUserRoles(userId: string): Promise<string[]> {
        const userRoles = await this.prisma.userRole.findMany({
            where: { userId },
            include: { role: true },
        });
        return userRoles.map((ur) => ur.role.name);
    }

    /**
     * Transactional signup — creates User + assigns default role + OTP + audit log.
     */
    async createUserWithTransaction(data: {
        email: string;
        passwordHash: string;
        firstName: string;
        lastName: string;
        agreementAccepted: boolean;
        agreementVersion: string;
        otpCode: string;
        otpExpiresAt: Date;
        ipAddress: string;
        userAgent: string;
        traceId?: string;
    }): Promise<User> {
        return this.prisma.$transaction(async (tx) => {
            // 1. Create user
            const user = await tx.user.create({
                data: {
                    email: data.email,
                    passwordHash: data.passwordHash,
                    firstName: data.firstName,
                    lastName: data.lastName,
                    agreementAccepted: data.agreementAccepted,
                    agreementVersion: data.agreementVersion,
                    isEmailVerified: false,
                    isActive: true,
                },
            });

            // 2. Assign default role
            const defaultRole = await tx.role.findFirst({
                where: { isDefault: true },
            });

            if (defaultRole) {
                await tx.userRole.create({
                    data: {
                        userId: user.id,
                        roleId: defaultRole.id,
                    },
                });
            }

            // 3. Create OTP record
            await tx.otpRecord.create({
                data: {
                    userId: user.id,
                    code: data.otpCode,
                    purpose: 'EMAIL_VERIFICATION',
                    expiresAt: data.otpExpiresAt,
                },
            });

            // 4. Create audit log
            await tx.auditLog.create({
                data: {
                    userId: user.id,
                    action: 'SIGNUP',
                    ipAddress: data.ipAddress,
                    userAgent: data.userAgent,
                    status: 'SUCCESS',
                    metadata: {
                        email: data.email,
                        agreementVersion: data.agreementVersion,
                    } as any,
                    traceId: data.traceId,
                },
            });

            logger.info('User created via transaction', { userId: user.id, email: data.email });
            return user;
        });
    }

    // ── Session Operations ──────────────────────

    async createSession(data: {
        userId: string;
        jti: string;
        ipAddress: string;
        userAgent: string;
        deviceId?: string;
        expiresAt: Date;
    }): Promise<Session> {
        return this.prisma.session.create({
            data: {
                userId: data.userId,
                jti: data.jti,
                ipAddress: data.ipAddress,
                userAgent: data.userAgent,
                deviceId: data.deviceId,
                expiresAt: data.expiresAt,
            },
        });
    }

    async findSessionByJti(jti: string): Promise<Session | null> {
        return this.prisma.session.findUnique({
            where: { jti },
        });
    }

    async revokeSession(sessionId: string): Promise<void> {
        await this.prisma.session.update({
            where: { id: sessionId },
            data: {
                isRevoked: true,
                revokedAt: new Date(),
            },
        });
    }

    async revokeAllUserSessions(userId: string): Promise<void> {
        await this.prisma.session.updateMany({
            where: { userId, isRevoked: false },
            data: {
                isRevoked: true,
                revokedAt: new Date(),
            },
        });
    }

    async updateSessionActivity(sessionId: string): Promise<void> {
        await this.prisma.session.update({
            where: { id: sessionId },
            data: { lastActiveAt: new Date() },
        });
    }

    // ── OTP Operations ──────────────────────────

    async createOtp(data: {
        userId: string;
        code: string;
        purpose: string;
        expiresAt: Date;
    }): Promise<OtpRecord> {
        return this.prisma.otpRecord.create({
            data: {
                userId: data.userId,
                code: data.code,
                purpose: data.purpose,
                expiresAt: data.expiresAt,
            },
        });
    }

    async findLatestValidOtp(
        userId: string,
        purpose: string,
    ): Promise<OtpRecord | null> {
        return this.prisma.otpRecord.findFirst({
            where: {
                userId,
                purpose,
                isUsed: false,
                expiresAt: { gt: new Date() },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    async markOtpAsUsed(otpId: string): Promise<void> {
        await this.prisma.otpRecord.update({
            where: { id: otpId },
            data: {
                isUsed: true,
                usedAt: new Date(),
            },
        });
    }

    async incrementOtpAttempts(otpId: string): Promise<void> {
        await this.prisma.otpRecord.update({
            where: { id: otpId },
            data: {
                attempts: { increment: 1 },
            },
        });
    }

    // ── Device Operations ───────────────────────

    async upsertDevice(userId: string, deviceInfo: IDeviceInfo): Promise<Device> {
        return this.prisma.device.upsert({
            where: {
                userId_fingerprint: {
                    userId,
                    fingerprint: deviceInfo.fingerprint,
                },
            },
            create: {
                userId,
                fingerprint: deviceInfo.fingerprint,
                deviceName: deviceInfo.deviceName,
                deviceType: deviceInfo.deviceType,
                os: deviceInfo.os,
                browser: deviceInfo.browser,
                lastIpAddress: deviceInfo.ipAddress,
            },
            update: {
                lastIpAddress: deviceInfo.ipAddress,
                lastUsedAt: new Date(),
                deviceName: deviceInfo.deviceName,
                os: deviceInfo.os,
                browser: deviceInfo.browser,
            },
        });
    }

    // ── Verification ────────────────────────────

    async verifyUserEmail(userId: string): Promise<void> {
        await this.prisma.user.update({
            where: { id: userId },
            data: {
                isEmailVerified: true,
            },
        });
    }

    async updateLastLogin(userId: string): Promise<void> {
        await this.prisma.user.update({
            where: { id: userId },
            data: { lastLoginAt: new Date() },
        });
    }

    // ── Audit ───────────────────────────────────

    async createAuditLog(data: {
        userId?: string;
        action: string;
        resource?: string;
        ipAddress?: string;
        userAgent?: string;
        status: string;
        metadata?: Record<string, unknown>;
        traceId?: string;
    }): Promise<void> {
        await this.prisma.auditLog.create({
            data: {
                userId: data.userId || null,
                action: data.action,
                resource: data.resource || null,
                ipAddress: data.ipAddress || null,
                userAgent: data.userAgent || null,
                status: data.status,
                metadata: (data.metadata as any) || undefined,
                traceId: data.traceId || null,
            },
        });
    }
}

export const authRepository = new AuthRepository();
