export interface User {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
  avatar?: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  expiresAt: Date;
}

export type UserRole = 'admin' | 'manager' | 'operator';

export interface UserPermissions {
  canManageUsers: boolean;
  canManageBookings: boolean;
  canManageEngineers: boolean;
  canViewReports: boolean;
  canAssignEngineers: boolean;
  canExportData: boolean;
}

// Role-based permissions
export const ROLE_PERMISSIONS: Record<UserRole, UserPermissions> = {
  admin: {
    canManageUsers: true,
    canManageBookings: true,
    canManageEngineers: true,
    canViewReports: true,
    canAssignEngineers: true,
    canExportData: true,
  },
  manager: {
    canManageUsers: false,
    canManageBookings: true,
    canManageEngineers: true,
    canViewReports: true,
    canAssignEngineers: true,
    canExportData: true,
  },
  operator: {
    canManageUsers: false,
    canManageBookings: true,
    canManageEngineers: false,
    canViewReports: false,
    canAssignEngineers: true,
    canExportData: false,
  },
};
