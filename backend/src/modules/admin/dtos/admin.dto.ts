import { z } from 'zod';

export const banUserSchema = z.object({
    userId: z.string().uuid(),
    reason: z.string().min(1).max(500),
});
export type BanUserDto = z.infer<typeof banUserSchema>;

export const unbanUserSchema = z.object({
    userId: z.string().uuid(),
});
export type UnbanUserDto = z.infer<typeof unbanUserSchema>;

export const banIpSchema = z.object({
    ipAddress: z.string().min(1).max(45),
    reason: z.string().min(1).max(500).optional(),
    durationHours: z.coerce.number().min(1).max(8760).optional(), // Max 1 year
});
export type BanIpDto = z.infer<typeof banIpSchema>;

export const unbanIpSchema = z.object({
    ipAddress: z.string().min(1).max(45),
});
export type UnbanIpDto = z.infer<typeof unbanIpSchema>;

export const assignRoleSchema = z.object({
    userId: z.string().uuid(),
    roleId: z.string().uuid(),
});
export type AssignRoleDto = z.infer<typeof assignRoleSchema>;

export const revokeRoleSchema = z.object({
    userId: z.string().uuid(),
    roleId: z.string().uuid(),
});
export type RevokeRoleDto = z.infer<typeof revokeRoleSchema>;

export const listUsersSchema = z.object({
    page: z.coerce.number().min(1).default(1),
    limit: z.coerce.number().min(1).max(100).default(20),
    search: z.string().optional(),
    isActive: z.enum(['true', 'false']).optional(),
    isBanned: z.enum(['true', 'false']).optional(),
});
export type ListUsersDto = z.infer<typeof listUsersSchema>;
