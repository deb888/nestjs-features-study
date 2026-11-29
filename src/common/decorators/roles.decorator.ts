import { SetMetadata } from '@nestjs/common';

// Custom decorator: attaches required roles as metadata for the RolesGuard.
export const ROLES_KEY = 'roles';
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
