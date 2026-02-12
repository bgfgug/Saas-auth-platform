import { PrismaClient, Prisma } from '@prisma/client';
import { getPrismaClient } from '../../config';
import { IAdminUserView, IIpBlacklistEntry } from './interfaces';

export class AdminRepository {
    private prisma: PrismaClient;

    constructor() {
        this.prisma = getPrismaClient();
    }

    async listUsers(params: {
        page: number;
        limit: number;
        search?: string;
        isActive?: boolean;
        isBanned?: boolean;
    }): Promise<{ users: IAdminUserView[]; total: number }> {
        const where: Prisma.UserWhereInput = {
            deletedAt: null,
            ...(params.isActive !== undefined && { isActive: params.isActive }),
            ...(params.isBanned !== undefined && { isBanned: params.isBanned }),
            ...(params.search && {
                OR: [
                    { email: { contains: params.search, mode: 'insensitive' } },
                    { firstName: { contains: params.search, mode: 'insensitive' } },
                    { lastName: { contains: params.search, mode: 'insensitive' } },
                ],
            }),
        };

        const [users, total] = await Promise.all([
            this.prisma.user.findMany({
                where,
                include: { userRoles: { include: { role: true } } },
                orderBy: { createdAt: 'desc' },
                skip: (params.page - 1) * params.limit,
                take: params.limit,
            }),
            this.prisma.user.count({ where }),
        ]);

        return {
            users: users.map((u) => ({
                id: u.id,
                email: u.email,
                firstName: u.firstName,
                lastName: u.lastName,
                isEmailVerified: u.isEmailVerified,
                isActive: u.isActive,
                isBanned: u.isBanned,
                bannedReason: u.bannedReason,
                lastLoginAt: u.lastLoginAt,
                createdAt: u.createdAt,
                roles: u.userRoles.map((ur) => ur.role.name),
            })),
            total,
        };
    }

    async banUser(userId: string, reason: string): Promise<void> {
        await this.prisma.user.update({
            where: { id: userId },
            data: { isBanned: true, bannedReason: reason },
        });
    }

    async unbanUser(userId: string): Promise<void> {
        await this.prisma.user.update({
            where: { id: userId },
            data: { isBanned: false, bannedReason: null },
        });
    }

    async banIp(data: {
        ipAddress: string;
        reason?: string;
        bannedBy: string;
        expiresAt?: Date;
    }): Promise<void> {
        await this.prisma.ipBlacklist.upsert({
            where: { ipAddress: data.ipAddress },
            create: {
                ipAddress: data.ipAddress,
                reason: data.reason,
                bannedBy: data.bannedBy,
                expiresAt: data.expiresAt,
            },
            update: {
                reason: data.reason,
                bannedBy: data.bannedBy,
                expiresAt: data.expiresAt,
            },
        });
    }

    async unbanIp(ipAddress: string): Promise<void> {
        await this.prisma.ipBlacklist.deleteMany({
            where: { ipAddress },
        });
    }

    async listBannedIps(): Promise<IIpBlacklistEntry[]> {
        const entries = await this.prisma.ipBlacklist.findMany({
            orderBy: { createdAt: 'desc' },
        });

        return entries.map((e) => ({
            id: e.id,
            ipAddress: e.ipAddress,
            reason: e.reason,
            bannedBy: e.bannedBy,
            expiresAt: e.expiresAt,
            createdAt: e.createdAt,
        }));
    }

    async assignRole(userId: string, roleId: string): Promise<void> {
        await this.prisma.userRole.create({
            data: { userId, roleId },
        });
    }

    async revokeRole(userId: string, roleId: string): Promise<void> {
        await this.prisma.userRole.deleteMany({
            where: { userId, roleId },
        });
    }

    async revokeAllUserSessions(userId: string): Promise<number> {
        const result = await this.prisma.session.updateMany({
            where: { userId, isRevoked: false },
            data: { isRevoked: true, revokedAt: new Date() },
        });
        return result.count;
    }
}

export const adminRepository = new AdminRepository();
