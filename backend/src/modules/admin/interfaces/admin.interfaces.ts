export interface IAdminUserView {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    isEmailVerified: boolean;
    isActive: boolean;
    isBanned: boolean;
    bannedReason: string | null;
    lastLoginAt: Date | null;
    createdAt: Date;
    roles: string[];
}

export interface IIpBlacklistEntry {
    id: string;
    ipAddress: string;
    reason: string | null;
    bannedBy: string | null;
    expiresAt: Date | null;
    createdAt: Date;
}
