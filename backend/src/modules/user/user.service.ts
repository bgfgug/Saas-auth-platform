import { userRepository, UserRepository } from './user.repository';
import { NotFoundError, BadRequestError } from '../../core/errors';
import { hashPassword, comparePassword } from '../../core/utils';
import { redisService } from '../../infrastructure/cache';
import { enqueueAuditLog } from '../../infrastructure/queue';
import { logger } from '../../config';
import { IUserProfile, IUserSession, IUserDevice } from './interfaces';

export class UserService {
    private repository: UserRepository;

    constructor() {
        this.repository = userRepository;
    }

    async getProfile(userId: string): Promise<IUserProfile> {
        const profile = await this.repository.getUserProfile(userId);
        if (!profile) throw new NotFoundError('User not found');
        return profile;
    }

    async updateProfile(
        userId: string,
        data: { firstName?: string; lastName?: string },
        ipAddress: string,
        userAgent: string,
        traceId?: string,
    ): Promise<IUserProfile> {
        await this.repository.updateProfile(userId, data);

        await enqueueAuditLog({
            userId,
            action: 'PROFILE_UPDATE',
            ipAddress,
            userAgent,
            status: 'SUCCESS',
            metadata: { updatedFields: Object.keys(data) },
            traceId,
        });

        const profile = await this.repository.getUserProfile(userId);
        if (!profile) throw new NotFoundError('User not found');
        return profile;
    }

    async changePassword(
        userId: string,
        currentPassword: string,
        newPassword: string,
        ipAddress: string,
        userAgent: string,
        traceId?: string,
    ): Promise<void> {
        const existingHash = await this.repository.getPasswordHash(userId);
        if (!existingHash) throw new NotFoundError('User not found');

        const isValid = await comparePassword(currentPassword, existingHash);
        if (!isValid) {
            await enqueueAuditLog({
                userId,
                action: 'PASSWORD_CHANGE',
                ipAddress,
                userAgent,
                status: 'FAILURE',
                metadata: { reason: 'Invalid current password' },
                traceId,
            });
            throw new BadRequestError('Current password is incorrect');
        }

        const newHash = await hashPassword(newPassword);
        await this.repository.updatePassword(userId, newHash);

        await enqueueAuditLog({
            userId,
            action: 'PASSWORD_CHANGE',
            ipAddress,
            userAgent,
            status: 'SUCCESS',
            traceId,
        });

        logger.info('Password changed', { userId });
    }

    async getSessions(
        userId: string,
        page: number,
        limit: number,
    ): Promise<{ sessions: IUserSession[]; total: number }> {
        return this.repository.getUserSessions(userId, page, limit);
    }

    async getDevices(userId: string): Promise<IUserDevice[]> {
        return this.repository.getUserDevices(userId);
    }

    async revokeSession(
        userId: string,
        sessionId: string,
        ipAddress: string,
        userAgent: string,
        traceId?: string,
    ): Promise<void> {
        const revoked = await this.repository.revokeSession(sessionId, userId);
        if (!revoked) throw new NotFoundError('Session not found');

        await redisService.invalidateSession(sessionId);

        await enqueueAuditLog({
            userId,
            action: 'SESSION_REVOKE',
            ipAddress,
            userAgent,
            status: 'SUCCESS',
            metadata: { revokedSessionId: sessionId },
            traceId,
        });

        logger.info('Session revoked by user', { userId, sessionId });
    }
}

export const userService = new UserService();
