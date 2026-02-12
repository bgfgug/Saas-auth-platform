import { siemConfig } from '../../config';
import { logger } from '../../config';

export interface SiemEvent {
    eventType: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    source: string;
    userId?: string;
    ipAddress?: string;
    action: string;
    outcome: 'SUCCESS' | 'FAILURE' | 'BLOCKED';
    details: Record<string, unknown>;
    timestamp: string;
    traceId?: string;
}

class SiemService {
    private enabled: boolean;
    private endpoint: string;
    private apiKey: string;

    constructor() {
        this.enabled = siemConfig.enabled;
        this.endpoint = siemConfig.endpoint;
        this.apiKey = siemConfig.apiKey || '';
    }

    async sendEvent(event: SiemEvent): Promise<void> {
        if (!this.enabled) {
            logger.debug('SIEM event (disabled)', { event: event.eventType });
            return;
        }

        try {
            const response = await fetch(`${this.endpoint}/security-events`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(this.apiKey ? { Authorization: `ApiKey ${this.apiKey}` } : {}),
                },
                body: JSON.stringify({
                    ...event,
                    service: siemConfig.serviceName,
                }),
            });

            if (!response.ok) {
                logger.warn('SIEM event delivery failed', {
                    status: response.status,
                    eventType: event.eventType,
                });
            } else {
                logger.debug('SIEM event delivered', { eventType: event.eventType });
            }
        } catch (error) {
            logger.warn('SIEM event delivery error', {
                eventType: event.eventType,
                error: error instanceof Error ? error.message : 'Unknown error',
            });
        }
    }

    // ── Convenience Methods ─────────────────────

    async loginFailure(userId: string | undefined, ipAddress: string, details: Record<string, unknown>): Promise<void> {
        await this.sendEvent({
            eventType: 'AUTH_LOGIN_FAILURE',
            severity: 'MEDIUM',
            source: 'auth-module',
            userId,
            ipAddress,
            action: 'LOGIN',
            outcome: 'FAILURE',
            details,
            timestamp: new Date().toISOString(),
        });
    }

    async bruteForceDetected(ipAddress: string, attempts: number): Promise<void> {
        await this.sendEvent({
            eventType: 'BRUTE_FORCE_DETECTED',
            severity: 'HIGH',
            source: 'anomaly-detector',
            ipAddress,
            action: 'BRUTE_FORCE',
            outcome: 'BLOCKED',
            details: { attempts },
            timestamp: new Date().toISOString(),
        });
    }

    async ipBanned(ipAddress: string, reason: string): Promise<void> {
        await this.sendEvent({
            eventType: 'IP_BANNED',
            severity: 'HIGH',
            source: 'security-module',
            ipAddress,
            action: 'IP_BAN',
            outcome: 'BLOCKED',
            details: { reason },
            timestamp: new Date().toISOString(),
        });
    }

    async suspiciousActivity(userId: string, ipAddress: string, details: Record<string, unknown>): Promise<void> {
        await this.sendEvent({
            eventType: 'SUSPICIOUS_ACTIVITY',
            severity: 'HIGH',
            source: 'anomaly-detector',
            userId,
            ipAddress,
            action: 'ANOMALY_DETECTED',
            outcome: 'BLOCKED',
            details,
            timestamp: new Date().toISOString(),
        });
    }
}

export const siemService = new SiemService();
