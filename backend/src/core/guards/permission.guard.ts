import { Request, Response, NextFunction } from 'express';
import { ForbiddenError, UnauthorizedError } from '../errors';
import { getPrismaClient, logger } from '../../config';

/**
 * Permission guard factory — checks if the authenticated user has the required permission.
 * @param requiredAction - The action required (e.g., 'create', 'read', 'delete')
 * @param requiredResource - The resource required (e.g., 'user', 'admin', 'audit')
 */
export function permissionGuard(requiredAction: string, requiredResource: string) {
    return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
        try {
            if (!req.user) {
                throw new UnauthorizedError('Authentication required');
            }

            const prisma = getPrismaClient();

            // Fetch user's permissions through their roles
            const userPermissions = await prisma.rolePermission.findMany({
                where: {
                    role: {
                        userRoles: {
                            some: {
                                userId: req.user.userId,
                            },
                        },
                    },
                },
                include: {
                    permission: true,
                },
            });

            const hasPermission = userPermissions.some(
                (rp) =>
                    rp.permission.action === requiredAction &&
                    rp.permission.resource === requiredResource,
            );

            if (!hasPermission) {
                logger.warn('Permission denied', {
                    userId: req.user.userId,
                    requiredAction,
                    requiredResource,
                    path: req.path,
                });
                throw new ForbiddenError(
                    `You do not have permission to ${requiredAction} on ${requiredResource}`,
                );
            }

            next();
        } catch (error) {
            next(error);
        }
    };
}

/**
 * Role guard factory — checks if the authenticated user has one of the required roles.
 */
export function roleGuard(...requiredRoles: string[]) {
    return (req: Request, _res: Response, next: NextFunction): void => {
        if (!req.user) {
            next(new UnauthorizedError('Authentication required'));
            return;
        }

        const hasRole = req.user.roles.some((role) => requiredRoles.includes(role));

        if (!hasRole) {
            logger.warn('Role check failed', {
                userId: req.user.userId,
                userRoles: req.user.roles,
                requiredRoles,
                path: req.path,
            });
            next(new ForbiddenError('Insufficient role privileges'));
            return;
        }

        next();
    };
}
