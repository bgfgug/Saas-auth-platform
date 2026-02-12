import { Queue } from 'bullmq';
import { getRedisClient } from '../../config';
import { logger } from '../../config';

// ── Queue Names ───────────────────────────────
export const QUEUE_NAMES = {
    EMAIL: 'email-queue',
    AUDIT: 'audit-queue',
} as const;

// ── Queue Instances ───────────────────────────
const queues = new Map<string, Queue>();

export function getQueue(name: string): Queue {
    if (!queues.has(name)) {
        const connection = getRedisClient();
        const queue = new Queue(name, { connection });
        queues.set(name, queue);
        logger.info(`Queue created: ${name}`);
    }
    return queues.get(name)!;
}

// ── Typed Job Interfaces ──────────────────────

export interface EmailJobData {
    type: 'OTP' | 'WELCOME' | 'ALERT' | 'PASSWORD_RESET';
    to: string;
    subject: string;
    templateData: Record<string, unknown>;
}

export interface AuditJobData {
    userId?: string;
    action: string;
    resource?: string;
    ipAddress?: string;
    userAgent?: string;
    status: 'SUCCESS' | 'FAILURE' | 'BLOCKED';
    metadata?: Record<string, unknown>;
    traceId?: string;
}

// ── Enqueue Helpers ───────────────────────────

export async function enqueueEmail(data: EmailJobData): Promise<void> {
    const queue = getQueue(QUEUE_NAMES.EMAIL);
    await queue.add('send-email', data, {
        attempts: 3,
        backoff: { type: 'exponential', delay: 2000 },
        removeOnComplete: 100,
        removeOnFail: 500,
    });
    logger.info(`Email job enqueued: ${data.type} to ${data.to}`);
}

export async function enqueueAuditLog(data: AuditJobData): Promise<void> {
    const queue = getQueue(QUEUE_NAMES.AUDIT);
    await queue.add('write-audit', data, {
        attempts: 3,
        backoff: { type: 'exponential', delay: 1000 },
        removeOnComplete: 1000,
        removeOnFail: 5000,
    });
}

// ── Shutdown ──────────────────────────────────

export async function closeQueues(): Promise<void> {
    for (const [name, queue] of queues) {
        await queue.close();
        logger.info(`Queue closed: ${name}`);
    }
    queues.clear();
}
