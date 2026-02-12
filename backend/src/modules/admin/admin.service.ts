import { adminRepository, AdminRepository } from './admin.repository';
import { redisService } from '../../infrastructure/cache';
import { siemService } from '../../infrastructure/siem';
import { enqueueAuditLog } from '../../infrastructure/queue';
import { NotFoundError } from '../../core/errors';
import { logger } from '../../config';
import { IAdminUserView, IIpBlacklistEntry } from './interfaces';

export class AdminService {
    private repository: AdminRepository;

    constructor() {
        this.repository = adminRepository;
    }

    async listUsers(params: {
        page: number;
        limit: number;
        search?: string;
        isActive?: boolean;
        isBanned?: boolean;
    }): Promise<{ users: IAdminUserView[]; total: number }> {
        return this.repository.listUsers(params);
    }

    async banUser(
        targetUserId: string,
        reason: string,
        adminUserId: string,
        ipAddress: string,
        userAgent: string,
        traceId?: string,
    ): Promise<void> {
        await this.repository.banUser(targetUserId, reason);

        // Revoke all sessions
        const revokedCount = await this.repository.revokeAllUserSessions(targetUserId);
        logger.info('User banned', { targetUserId, reason, revokedSessions: revokedCount });

        await enqueueAuditLog({
            userId: adminUserId,
            action: 'USER_BAN',
            ipAddress,
            userAgent,
            status: 'SUCCESS',
            metadata: { targetUserId, reason, revokedSessions: revokedCount },
            traceId,
        });
    }

    async unbanUser(
        targetUserId: string,
        adminUserId: string,
        ipAddress: string,
        userAgent: string,
        traceId?: string,
    ): Promise<void> {
        await this.repository.unbanUser(targetUserId);

        await enqueueAuditLog({
            userId: adminUserId,
            action: 'USER_UNBAN',
            ipAddress,
            userAgent,
            status: 'SUCCESS',
            metadata: { targetUserId },
            traceId,
        });

        logger.info('User unbanned', { targetUserId });
    }

    async banIp(
        ipAddress: string,
        reason: string | undefined,
        durationHours: number | undefined,
        adminUserId: string,
        reqIp: string,
        userAgent: string,
        traceId?: string,
    ): Promise<void> {
        const expiresAt = durationHours
            ? new Date(Date.now() + durationHours * 60 * 60 * 1000)
            : undefined;

        await this.repository.banIp({
            ipAddress,
            reason,
            bannedBy: adminUserId,
            expiresAt,
        });

        // Also ban in Redis for immediate effect
        const ttl = durationHours ? durationHours * 3600 : 86400; // default 24h
        await redisService.banIp(ipAddress, ttl);

        await siemService.ipBanned(ipAddress, reason || 'Admin action');

        await enqueueAuditLog({
            userId: adminUserId,
            action: 'IP_BAN',
            ipAddress: reqIp,
            userAgent,
            status: 'SUCCESS',
            metadata: { bannedIp: ipAddress, reason, durationHours },
            traceId,
        });

        logger.info('IP banned', { ipAddress, reason, durationHours });
    }

    async unbanIp(
        ipAddress: string,
        adminUserId: string,
        reqIp: string,
        userAgent: string,
        traceId?: string,
    ): Promise<void> {
        await this.repository.unbanIp(ipAddress);
        await redisService.unbanIp(ipAddress);

        await enqueueAuditLog({
            userId: adminUserId,
            action: 'IP_UNBAN',
            ipAddress: reqIp,
            userAgent,
            status: 'SUCCESS',
            metadata: { unbannedIp: ipAddress },
            traceId,
        });

        logger.info('IP unbanned', { ipAddress });
    }

    async listBannedIps(): Promise<IIpBlacklistEntry[]> {
        return this.repository.listBannedIps();
    }

    async assignRole(
        targetUserId: string,
        roleId: string,
        adminUserId: string,
        ipAddress: string,
        userAgent: string,
        traceId?: string,
    ): Promise<void> {
        await this.repository.assignRole(targetUserId, roleId);

        await enqueueAuditLog({
            userId: adminUserId,
            action: 'ROLE_ASSIGN',
            ipAddress,
            userAgent,
            status: 'SUCCESS',
            metadata: { targetUserId, roleId },
            traceId,
        });

        logger.info('Role assigned', { targetUserId, roleId });
    }

    async revokeRole(
        targetUserId: string,
        roleId: string,
        adminUserId: string,
        ipAddress: string,
        userAgent: string,
        traceId?: string,
    ): Promise<void> {
        await this.repository.revokeRole(targetUserId, roleId);

        await enqueueAuditLog({
            userId: adminUserId,
            action: 'ROLE_REVOKE',
            ipAddress,
            userAgent,
            status: 'SUCCESS',
            metadata: { targetUserId, roleId },
            traceId,
        });

        logger.info('Role revoked', { targetUserId, roleId });
    }
}

export const adminService = new AdminService();
