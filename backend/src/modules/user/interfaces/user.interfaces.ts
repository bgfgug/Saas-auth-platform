export interface IUserProfile {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    isEmailVerified: boolean;
    isActive: boolean;
    lastLoginAt: Date | null;
    createdAt: Date;
    roles: string[];
}

export interface IUserSession {
    id: string;
    ipAddress: string;
    userAgent: string | null;
    deviceName: string | null;
    isRevoked: boolean;
    lastActiveAt: Date;
    createdAt: Date;
    expiresAt: Date;
}

export interface IUserDevice {
    id: string;
    fingerprint: string;
    deviceName: string | null;
    deviceType: string | null;
    os: string | null;
    browser: string | null;
    lastIpAddress: string | null;
    lastUsedAt: Date;
    isTrusted: boolean;
    createdAt: Date;
}
