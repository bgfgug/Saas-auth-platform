import { PrismaClient } from '@prisma/client';
import { getPrismaClient } from '../../config';
import { IUserProfile, IUserSession, IUserDevice } from './interfaces';

export class UserRepository {
    private prisma: PrismaClient;

    constructor() {
        this.prisma = getPrismaClient();
    }

    async getUserProfile(userId: string): Promise<IUserProfile | null> {
        const user = await this.prisma.user.findUnique({
            where: { id: userId, deletedAt: null },
            include: {
                userRoles: { include: { role: true } },
            },
        });

        if (!user) return null;

        return {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            isEmailVerified: user.isEmailVerified,
            isActive: user.isActive,
            lastLoginAt: user.lastLoginAt,
            createdAt: user.createdAt,
            roles: user.userRoles.map((ur) => ur.role.name),
        };
    }

    async updateProfile(userId: string, data: { firstName?: string; lastName?: string }): Promise<void> {
        await this.prisma.user.update({
            where: { id: userId },
            data,
        });
    }

    async updatePassword(userId: string, passwordHash: string): Promise<void> {
        await this.prisma.user.update({
            where: { id: userId },
            data: { passwordHash },
        });
    }

    async getPasswordHash(userId: string): Promise<string | null> {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: { passwordHash: true },
        });
        return user?.passwordHash ?? null;
    }

    async getUserSessions(
        userId: string,
        page: number,
        limit: number,
    ): Promise<{ sessions: IUserSession[]; total: number }> {
        const [sessions, total] = await Promise.all([
            this.prisma.session.findMany({
                where: { userId },
                orderBy: { createdAt: 'desc' },
                skip: (page - 1) * limit,
                take: limit,
                include: { device: true },
            }),
            this.prisma.session.count({ where: { userId } }),
        ]);

        return {
            sessions: sessions.map((s) => ({
                id: s.id,
                ipAddress: s.ipAddress,
                userAgent: s.userAgent,
                deviceName: s.device?.deviceName ?? null,
                isRevoked: s.isRevoked,
                lastActiveAt: s.lastActiveAt,
                createdAt: s.createdAt,
                expiresAt: s.expiresAt,
            })),
            total,
        };
    }

    async getUserDevices(userId: string): Promise<IUserDevice[]> {
        const devices = await this.prisma.device.findMany({
            where: { userId },
            orderBy: { lastUsedAt: 'desc' },
        });

        return devices.map((d) => ({
            id: d.id,
            fingerprint: d.fingerprint,
            deviceName: d.deviceName,
            deviceType: d.deviceType,
            os: d.os,
            browser: d.browser,
            lastIpAddress: d.lastIpAddress,
            lastUsedAt: d.lastUsedAt,
            isTrusted: d.isTrusted,
            createdAt: d.createdAt,
        }));
    }

    async revokeSession(sessionId: string, userId: string): Promise<boolean> {
        const session = await this.prisma.session.findFirst({
            where: { id: sessionId, userId },
        });

        if (!session) return false;

        await this.prisma.session.update({
            where: { id: sessionId },
            data: { isRevoked: true, revokedAt: new Date() },
        });

        return true;
    }
}

export const userRepository = new UserRepository();
