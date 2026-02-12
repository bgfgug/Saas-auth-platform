import { Request, Response } from 'express';
import { userService } from './user.service';
import { updateProfileSchema, changePasswordSchema, listSessionsSchema } from './dtos';
import { asyncHandler } from '../../core/utils';
import { ApiResponse, PaginatedResponse } from '../../core/types';
import { IUserProfile, IUserSession, IUserDevice } from './interfaces';

class UserController {
    /**
     * GET /users/profile
     */
    getProfile = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const profile = await userService.getProfile(req.user!.userId);

        const response: ApiResponse<IUserProfile> = {
            success: true,
            message: 'Profile retrieved',
            data: profile,
            traceId: req.traceId,
        };

        res.status(200).json(response);
    });

    /**
     * PATCH /users/profile
     */
    updateProfile = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const data = updateProfileSchema.parse(req.body);
        const ip = req.ip || req.socket.remoteAddress || 'unknown';
        const userAgent = req.get('user-agent') || 'unknown';

        const profile = await userService.updateProfile(
            req.user!.userId,
            data,
            ip,
            userAgent,
            req.traceId,
        );

        const response: ApiResponse<IUserProfile> = {
            success: true,
            message: 'Profile updated',
            data: profile,
            traceId: req.traceId,
        };

        res.status(200).json(response);
    });

    /**
     * POST /users/change-password
     */
    changePassword = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const data = changePasswordSchema.parse(req.body);
        const ip = req.ip || req.socket.remoteAddress || 'unknown';
        const userAgent = req.get('user-agent') || 'unknown';

        await userService.changePassword(
            req.user!.userId,
            data.currentPassword,
            data.newPassword,
            ip,
            userAgent,
            req.traceId,
        );

        const response: ApiResponse = {
            success: true,
            message: 'Password changed successfully',
            traceId: req.traceId,
        };

        res.status(200).json(response);
    });

    /**
     * GET /users/sessions
     */
    getSessions = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const { page, limit } = listSessionsSchema.parse(req.query);
        const { sessions, total } = await userService.getSessions(req.user!.userId, page, limit);

        const response: PaginatedResponse<IUserSession> = {
            success: true,
            message: 'Sessions retrieved',
            data: sessions,
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
            traceId: req.traceId,
        };

        res.status(200).json(response);
    });

    /**
     * GET /users/devices
     */
    getDevices = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const devices = await userService.getDevices(req.user!.userId);

        const response: ApiResponse<IUserDevice[]> = {
            success: true,
            message: 'Devices retrieved',
            data: devices,
            traceId: req.traceId,
        };

        res.status(200).json(response);
    });

    /**
     * DELETE /users/sessions/:sessionId
     */
    revokeSession = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const { sessionId } = req.params;
        const ip = req.ip || req.socket.remoteAddress || 'unknown';
        const userAgent = req.get('user-agent') || 'unknown';

        await userService.revokeSession(req.user!.userId, sessionId, ip, userAgent, req.traceId);

        const response: ApiResponse = {
            success: true,
            message: 'Session revoked',
            traceId: req.traceId,
        };

        res.status(200).json(response);
    });
}

export const userController = new UserController();
