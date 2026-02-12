import { env, logger, connectDatabase, disconnectDatabase, disconnectRedis, initTracing, shutdownTracing } from './config';
import { startEmailWorker, stopEmailWorker, startAuditWorker, stopAuditWorker, closeQueues } from './infrastructure/queue';
import app from './app';

async function bootstrap(): Promise<void> {
    try {
        // 1. Initialize tracing (must be first for auto-instrumentation)
        initTracing();

        // 2. Connect to database
        await connectDatabase();

        // 3. Redis is initialized lazily via getRedisClient()

        // 4. Start background workers
        startEmailWorker();
        startAuditWorker();

        // 5. Start HTTP server
        const server = app.listen(env.PORT, () => {
            logger.info(`🚀 Server running on port ${env.PORT} [${env.NODE_ENV}]`);
            logger.info(`📡 API prefix: ${env.API_PREFIX}`);
            logger.info(`🏥 Health check: http://localhost:${env.PORT}${env.API_PREFIX}/health`);
        });

        // ── Graceful Shutdown ────────────────────────
        const shutdown = async (signal: string): Promise<void> => {
            logger.info(`${signal} received. Starting graceful shutdown...`);

            // Stop accepting new connections
            server.close(() => {
                logger.info('HTTP server closed');
            });

            // Stop workers
            await stopEmailWorker();
            await stopAuditWorker();

            // Close queues
            await closeQueues();

            // Disconnect services
            await disconnectRedis();
            await disconnectDatabase();
            await shutdownTracing();

            logger.info('Graceful shutdown complete');
            process.exit(0);
        };

        process.on('SIGTERM', () => { void shutdown('SIGTERM'); });
        process.on('SIGINT', () => { void shutdown('SIGINT'); });

        // Handle uncaught exceptions
        process.on('uncaughtException', (error: Error) => {
            logger.error('Uncaught Exception', { error: error.message, stack: error.stack });
            void shutdown('uncaughtException');
        });

        process.on('unhandledRejection', (reason: unknown) => {
            logger.error('Unhandled Rejection', { reason });
            void shutdown('unhandledRejection');
        });
    } catch (error) {
        logger.error('Failed to start server', {
            error: error instanceof Error ? error.message : 'Unknown error',
        });
        process.exit(1);
    }
}

void bootstrap();
