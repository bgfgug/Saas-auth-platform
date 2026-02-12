import { env } from './env.config';

export const siemConfig = {
    enabled: env.SIEM_ENABLED,
    endpoint: env.SIEM_ENDPOINT,
    apiKey: env.SIEM_API_KEY,
    serviceName: env.OTEL_SERVICE_NAME,
} as const;
