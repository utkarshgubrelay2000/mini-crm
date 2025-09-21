import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../entities/user.entity';

export enum Permission {
  // Leads permissions
  LEADS_READ = 'leads:read',
  LEADS_WRITE = 'leads:write',

  // Accounts permissions
  ACCOUNTS_READ = 'accounts:read',
  ACCOUNTS_WRITE = 'accounts:write',

  // Activities permissions
  ACTIVITIES_READ = 'activities:read',
  ACTIVITIES_WRITE = 'activities:write',
}

export const PERMISSIONS_KEY = 'permissions';
export const Permissions = (...permissions: Permission[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);

// Define role-based permissions
export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  [UserRole.ADMIN]: [
    Permission.LEADS_READ,
    Permission.LEADS_WRITE,
    Permission.ACCOUNTS_READ,
    Permission.ACCOUNTS_WRITE,
    Permission.ACTIVITIES_READ,
    Permission.ACTIVITIES_WRITE,
  ],
  [UserRole.USER]: [
    Permission.LEADS_READ,
    Permission.ACCOUNTS_READ,
    Permission.ACTIVITIES_READ,
  ],
};
