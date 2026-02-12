import { Request, Response } from 'express';
import { adminService } from './admin.service';
import {
    banUserSchema, unbanUserSchema, banIpSchema, unbanIpSchema,
    assignRoleSchema, revokeRoleSchema, listUsersSchema,
} from './dtos';
import { asyncHandler } from '../../core/utils';
import { ApiResponse, PaginatedResponse } from '../../core/types';
import { IAdminUserView, IIpBlacklistEntry } from './interfaces';

class AdminController {
    listUsers = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const params = listUsersSchema.parse(req.query);
        const { users, total } = await adminService.listUsers({
            page: params.page,
            limit: params.limit,
            search: params.search,
            isActive: params.isActive ? params.isActive === 'true' : undefined,
            isBanned: params.isBanned ? params.isBanned === 'true' : undefined,
        });

        const response: PaginatedResponse<IAdminUserView> = {
            success: true,
            message: 'Users listed',
            data: users,
            meta: { page: params.page, limit: params.limit, total, totalPages: Math.ceil(total / params.limit) },
            traceId: req.traceId,
        };
        res.status(200).json(response);
    });

    banUser = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const { userId, reason } = banUserSchema.parse(req.body);
        const ip = req.ip || 'unknown';
        const ua = req.get('user-agent') || 'unknown';
        await adminService.banUser(userId, reason, req.user!.userId, ip, ua, req.traceId);
        const response: ApiResponse = { success: true, message: 'User banned', traceId: req.traceId };
        res.status(200).json(response);
    });

    unbanUser = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const { userId } = unbanUserSchema.parse(req.body);
        const ip = req.ip || 'unknown';
        const ua = req.get('user-agent') || 'unknown';
        await adminService.unbanUser(userId, req.user!.userId, ip, ua, req.traceId);
        const response: ApiResponse = { success: true, message: 'User unbanned', traceId: req.traceId };
        res.status(200).json(response);
    });

    banIp = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const data = banIpSchema.parse(req.body);
        const ip = req.ip || 'unknown';
        const ua = req.get('user-agent') || 'unknown';
        await adminService.banIp(data.ipAddress, data.reason, data.durationHours, req.user!.userId, ip, ua, req.traceId);
        const response: ApiResponse = { success: true, message: 'IP banned', traceId: req.traceId };
        res.status(200).json(response);
    });

    unbanIp = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const { ipAddress } = unbanIpSchema.parse(req.body);
        const ip = req.ip || 'unknown';
        const ua = req.get('user-agent') || 'unknown';
        await adminService.unbanIp(ipAddress, req.user!.userId, ip, ua, req.traceId);
        const response: ApiResponse = { success: true, message: 'IP unbanned', traceId: req.traceId };
        res.status(200).json(response);
    });

    listBannedIps = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const ips = await adminService.listBannedIps();
        const response: ApiResponse<IIpBlacklistEntry[]> = {
            success: true, message: 'Banned IPs listed', data: ips, traceId: req.traceId,
        };
        res.status(200).json(response);
    });

    assignRole = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const { userId, roleId } = assignRoleSchema.parse(req.body);
        const ip = req.ip || 'unknown';
        const ua = req.get('user-agent') || 'unknown';
        await adminService.assignRole(userId, roleId, req.user!.userId, ip, ua, req.traceId);
        const response: ApiResponse = { success: true, message: 'Role assigned', traceId: req.traceId };
        res.status(200).json(response);
    });

    revokeRole = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const { userId, roleId } = revokeRoleSchema.parse(req.body);
        const ip = req.ip || 'unknown';
        const ua = req.get('user-agent') || 'unknown';
        await adminService.revokeRole(userId, roleId, req.user!.userId, ip, ua, req.traceId);
        const response: ApiResponse = { success: true, message: 'Role revoked', traceId: req.traceId };
        res.status(200).json(response);
    });
}

export const adminController = new AdminController();
