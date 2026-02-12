import { Worker, Job } from 'bullmq';
import { getRedisClient, logger } from '../../../config';
import { QUEUE_NAMES, EmailJobData } from '../queue.service';
import { mailService } from '../../mail/mail.service';

let emailWorker: Worker | null = null;

export function startEmailWorker(): void {
    const connection = getRedisClient();

    emailWorker = new Worker<EmailJobData>(
        QUEUE_NAMES.EMAIL,
        async (job: Job<EmailJobData>) => {
            const { type, to, subject, templateData } = job.data;
            logger.info(`Processing email job: ${type} to ${to}`, { jobId: job.id });

            try {
                switch (type) {
                    case 'OTP':
                        await mailService.sendOtpEmail(to, templateData.otp as string);
                        break;
                    case 'WELCOME':
                        await mailService.sendWelcomeEmail(to, templateData.name as string);
                        break;
                    case 'ALERT':
                        await mailService.sendAlertEmail(to, subject, templateData);
                        break;
                    case 'PASSWORD_RESET':
                        await mailService.sendPasswordResetEmail(to, templateData.resetToken as string);
                        break;
                    default:
                        logger.warn(`Unknown email job type: ${type as string}`);
                }

                logger.info(`Email job completed: ${type} to ${to}`, { jobId: job.id });
            } catch (error) {
                logger.error(`Email job failed: ${type} to ${to}`, {
                    jobId: job.id,
                    error: error instanceof Error ? error.message : 'Unknown error',
                });
                throw error; // BullMQ will retry
            }
        },
        {
            connection,
            concurrency: 5,
            limiter: {
                max: 10,
                duration: 1000,
            },
        },
    );

    emailWorker.on('completed', (job: Job<EmailJobData>) => {
        logger.debug(`Email job ${job.id ?? 'unknown'} completed`);
    });

    emailWorker.on('failed', (job: Job<EmailJobData> | undefined, err: Error) => {
        logger.error(`Email job ${job?.id ?? 'unknown'} failed: ${err.message}`);
    });

    logger.info('✅ Email worker started');
}

export async function stopEmailWorker(): Promise<void> {
    if (emailWorker) {
        await emailWorker.close();
        emailWorker = null;
        logger.info('Email worker stopped');
    }
}
