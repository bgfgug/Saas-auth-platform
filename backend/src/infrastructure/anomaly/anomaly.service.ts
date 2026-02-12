import { redisService } from '../cache/redis.service';
import { siemService } from '../siem/siem.service';
import { logger } from '../../config';

export interface AnomalyCheckResult {
    isAnomaly: boolean;
    reason?: string;
    count: number;
}

class AnomalyDetectionService {
    // Thresholds
    private readonly LOGIN_SPIKE_THRESHOLD = 10;       // 10 login attempts in window
    private readonly OTP_ABUSE_THRESHOLD = 8;           // 8 OTP requests in window
    private readonly MULTI_IP_THRESHOLD = 5;            // 5 different IPs in window

    /**
     * Check for rapid login attempts from a single user/IP.
     */
    async checkLoginAnomaly(userId: string, ipAddress: string): Promise<AnomalyCheckResult> {
        const count = await redisService.incrementAnomalyCounter(userId, `login:${ipAddress}`);

        if (count >= this.LOGIN_SPIKE_THRESHOLD) {
            logger.warn('Anomaly detected: Login spike', { userId, ipAddress, count });

            await siemService.suspiciousActivity(userId, ipAddress, {
                type: 'LOGIN_SPIKE',
                count,
                threshold: this.LOGIN_SPIKE_THRESHOLD,
            });

            return {
                isAnomaly: true,
                reason: 'Too many login attempts detected from this location',
                count,
            };
        }

        return { isAnomaly: false, count };
    }

    /**
     * Check for OTP abuse (rapid OTP requests).
     */
    async checkOtpAnomaly(userId: string): Promise<AnomalyCheckResult> {
        const count = await redisService.incrementAnomalyCounter(userId, 'otp_request');

        if (count >= this.OTP_ABUSE_THRESHOLD) {
            logger.warn('Anomaly detected: OTP abuse', { userId, count });

            return {
                isAnomaly: true,
                reason: 'Too many OTP requests. Please try again later.',
                count,
            };
        }

        return { isAnomaly: false, count };
    }

    /**
     * Track login from different IPs and detect multi-IP anomaly.
     */
    async checkMultiIpAnomaly(userId: string, ipAddress: string): Promise<AnomalyCheckResult> {
        const count = await redisService.incrementAnomalyCounter(userId, `ip:${ipAddress}`);
        const totalIps = await redisService.getAnomalyCount(userId, 'unique_ips');

        if (totalIps >= this.MULTI_IP_THRESHOLD) {
            logger.warn('Anomaly detected: Multiple IPs', { userId, ipCount: totalIps });

            await siemService.suspiciousActivity(userId, ipAddress, {
                type: 'MULTI_IP_LOGIN',
                uniqueIps: totalIps,
                threshold: this.MULTI_IP_THRESHOLD,
            });

            return {
                isAnomaly: true,
                reason: 'Suspicious login activity detected from multiple locations',
                count: totalIps,
            };
        }

        return { isAnomaly: false, count };
    }

    /**
     * Comprehensive anomaly check — runs all checks.
     */
    async analyzeRequest(
        userId: string,
        ipAddress: string,
        action: string,
    ): Promise<AnomalyCheckResult> {
        if (action === 'LOGIN') {
            return this.checkLoginAnomaly(userId, ipAddress);
        }

        if (action === 'OTP_REQUEST') {
            return this.checkOtpAnomaly(userId);
        }

        return { isAnomaly: false, count: 0 };
    }
}

export const anomalyService = new AnomalyDetectionService();
