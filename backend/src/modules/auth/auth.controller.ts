import { Request, Response } from 'express';
import { authService } from './auth.service';
import { signupSchema, loginSchema, verifyOtpSchema, refreshTokenSchema } from './dtos';
import { asyncHandler } from '../../core/utils';
import { ApiResponse } from '../../core/types';
import { ISignupResult, ILoginResult, IRefreshResult } from './interfaces';

class AuthController {
    /**
     * POST /auth/signup
     */
    signup = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const data = signupSchema.parse(req.body);
        const ip = req.ip || req.socket.remoteAddress || 'unknown';
        const userAgent = req.get('user-agent') || 'unknown';

        const result = await authService.signup(data, ip, userAgent, req.traceId);

        const response: ApiResponse<ISignupResult> = {
            success: true,
            message: result.message,
            data: result,
            traceId: req.traceId,
        };

        res.status(201).json(response);
    });

    /**
     * POST /auth/verify-otp
     */
    verifyOtp = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const data = verifyOtpSchema.parse(req.body);
        const ip = req.ip || req.socket.remoteAddress || 'unknown';
        const userAgent = req.get('user-agent') || 'unknown';

        const result = await authService.verifyOtp(data, ip, userAgent, req.traceId);

        const response: ApiResponse = {
            success: true,
            message: result.message,
            traceId: req.traceId,
        };

        res.status(200).json(response);
    });

    /**
     * POST /auth/login
     */
    login = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const data = loginSchema.parse(req.body);
        const ip = req.ip || req.socket.remoteAddress || 'unknown';
        const userAgent = req.get('user-agent') || 'unknown';

        const result = await authService.login(
            {
                email: data.email,
                password: data.password,
                ipAddress: ip,
                userAgent,
                deviceFingerprint: data.deviceFingerprint,
                deviceName: data.deviceName,
                deviceType: data.deviceType,
                os: data.os,
                browser: data.browser,
            },
            req.traceId,
        );

        const response: ApiResponse<ILoginResult> = {
            success: true,
            message: 'Login successful',
            data: result,
            traceId: req.traceId,
        };

        res.status(200).json(response);
    });

    /**
     * POST /auth/refresh
     */
    refresh = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const data = refreshTokenSchema.parse(req.body);
        const ip = req.ip || req.socket.remoteAddress || 'unknown';
        const userAgent = req.get('user-agent') || 'unknown';

        const result = await authService.refreshToken(
            data.refreshToken,
            ip,
            userAgent,
            req.traceId,
        );

        const response: ApiResponse<IRefreshResult> = {
            success: true,
            message: 'Token refreshed successfully',
            data: result,
            traceId: req.traceId,
        };

        res.status(200).json(response);
    });

    /**
     * POST /auth/logout
     */
    logout = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const userId = req.user!.userId;
        const sessionId = req.user!.sessionId;
        const jti = req.user!.jti;
        const ip = req.ip || req.socket.remoteAddress || 'unknown';
        const userAgent = req.get('user-agent') || 'unknown';

        const result = await authService.logout(userId, sessionId, jti, ip, userAgent, req.traceId);

        const response: ApiResponse = {
            success: true,
            message: result.message,
            traceId: req.traceId,
        };

        res.status(200).json(response);
    });

    /**
     * POST /auth/resend-otp
     */
    resendOtp = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const { email, purpose } = req.body as { email: string; purpose: string };
        const ip = req.ip || req.socket.remoteAddress || 'unknown';
        const userAgent = req.get('user-agent') || 'unknown';

        const result = await authService.resendOtp(email, purpose, ip, userAgent, req.traceId);

        const response: ApiResponse = {
            success: true,
            message: result.message,
            traceId: req.traceId,
        };

        res.status(200).json(response);
    });
}

export const authController = new AuthController();
