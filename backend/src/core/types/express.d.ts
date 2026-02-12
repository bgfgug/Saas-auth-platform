/* eslint-disable @typescript-eslint/no-namespace */

import { AccessTokenPayload } from '../utils/token';

declare global {
    namespace Express {
        interface Request {
            user?: AccessTokenPayload;
            sessionId?: string;
            traceId?: string;
            startTime?: number;
        }
    }
}

export { };
