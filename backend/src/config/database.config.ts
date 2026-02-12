import { PrismaClient } from '@prisma/client';
import { env } from './env.config';
import { logger } from './logger.config';

let prisma: PrismaClient;

export function getPrismaClient(): PrismaClient {
    if (!prisma) {
        prisma = new PrismaClient({
            datasourceUrl: env.DATABASE_URL,
            log:
                env.NODE_ENV === 'development'
                    ? [
                        { emit: 'event', level: 'query' },
                        { emit: 'event', level: 'error' },
                        { emit: 'event', level: 'warn' },
                    ]
                    : [{ emit: 'event', level: 'error' }],
        });

        if (env.NODE_ENV === 'development') {
            (prisma.$on as (event: string, callback: (e: { query: string; duration: number }) => void) => void)(
                'query',
                (e: { query: string; duration: number }) => {
                    logger.debug(`Prisma Query: ${e.query} [${e.duration}ms]`);
                },
            );
        }
    }
    return prisma;
}

export async function connectDatabase(): Promise<void> {
    const client = getPrismaClient();
    try {
        await client.$connect();
        logger.info('✅ Database connected successfully');
    } catch (error) {
        logger.error('❌ Database connection failed', { error });
        process.exit(1);
    }
}

export async function disconnectDatabase(): Promise<void> {
    if (prisma) {
        await prisma.$disconnect();
        logger.info('Database disconnected');
    }
}

export { prisma };
