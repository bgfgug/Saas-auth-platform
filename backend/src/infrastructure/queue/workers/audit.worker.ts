import { Worker, Job } from 'bullmq';
import { getRedisClient, logger, getPrismaClient } from '../../../config';
import { QUEUE_NAMES, AuditJobData } from '../queue.service';

let auditWorker: Worker | null = null;

export function startAuditWorker(): void {
    const connection = getRedisClient();
    const prisma = getPrismaClient();

    auditWorker = new Worker<AuditJobData>(
        QUEUE_NAMES.AUDIT,
        async (job: Job<AuditJobData>) => {
            const { userId, action, resource, ipAddress, userAgent, status, metadata, traceId } =
                job.data;

            try {
                await prisma.auditLog.create({
                    data: {
                        userId: userId || null,
                        action,
                        resource: resource || null,
                        ipAddress: ipAddress || null,
                        userAgent: userAgent || null,
                        status,
                        metadata: (metadata as any) || undefined,
                        traceId: traceId || null,
                    },
                });

                logger.debug(`Audit log written: ${action} [${status}]`, { jobId: job.id });
            } catch (error) {
                logger.error('Failed to write audit log', {
                    jobId: job.id,
                    error: error instanceof Error ? error.message : 'Unknown error',
                });
                throw error;
            }
        },
        {
            connection,
            concurrency: 10,
        },
    );

    auditWorker.on('failed', (job: Job<AuditJobData> | undefined, err: Error) => {
        logger.error(`Audit job ${job?.id ?? 'unknown'} failed: ${err.message}`);
    });

    logger.info('✅ Audit worker started');
}

export async function stopAuditWorker(): Promise<void> {
    if (auditWorker) {
        await auditWorker.close();
        auditWorker = null;
        logger.info('Audit worker stopped');
    }
}
