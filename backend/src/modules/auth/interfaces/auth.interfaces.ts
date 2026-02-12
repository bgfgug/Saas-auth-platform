import { TokenPair } from '../../../core/utils/token';

export interface ISignupPayload {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    agreementAccepted: boolean;
    agreementVersion: string;
}

export interface ILoginPayload {
    email: string;
    password: string;
    ipAddress: string;
    userAgent: string;
    deviceFingerprint?: string;
    deviceName?: string;
    deviceType?: string;
    os?: string;
    browser?: string;
}

export interface IVerifyOtpPayload {
    email: string;
    code: string;
    purpose: string;
}

export interface ISignupResult {
    userId: string;
    email: string;
    message: string;
}

export interface ILoginResult {
    tokens: TokenPair;
    user: {
        id: string;
        email: string;
        firstName: string;
        lastName: string;
        roles: string[];
    };
    sessionId: string;
}

export interface IRefreshResult {
    tokens: TokenPair;
}

export interface ISessionData {
    userId: string;
    email: string;
    roles: string[];
    sessionId: string;
    ipAddress: string;
    userAgent: string;
    deviceId?: string;
}

export interface IDeviceInfo {
    fingerprint: string;
    deviceName?: string;
    deviceType?: string;
    os?: string;
    browser?: string;
    ipAddress: string;
}
