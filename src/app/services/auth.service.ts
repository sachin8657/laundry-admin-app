import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { delay, map, tap } from 'rxjs/operators';
import { User, LoginCredentials, AuthResponse, UserRole, ROLE_PERMISSIONS, UserPermissions } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly STORAGE_KEY = 'laundry_admin_auth';
  private readonly TOKEN_KEY = 'laundry_admin_token';
  
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);

  // Mock users for demo
  private mockUsers: (User & { password: string })[] = [
    {
      id: '1',
      username: 'admin',
      password: 'admin123',
      email: 'admin@laundryadmin.com',
      firstName: 'John',
      lastName: 'Admin',
      role: 'admin',
      isActive: true,
      createdAt: new Date('2024-01-01'),
      lastLogin: new Date(),
      avatar: 'JA'
    },
    {
      id: '2',
      username: 'manager',
      password: 'manager123',
      email: 'manager@laundryadmin.com',
      firstName: 'Sarah',
      lastName: 'Manager',
      role: 'manager',
      isActive: true,
      createdAt: new Date('2024-01-15'),
      lastLogin: new Date(),
      avatar: 'SM'
    },
    {
      id: '3',
      username: 'operator',
      password: 'operator123',
      email: 'operator@laundryadmin.com',
      firstName: 'Mike',
      lastName: 'Operator',
      role: 'operator',
      isActive: true,
      createdAt: new Date('2024-02-01'),
      lastLogin: new Date(),
      avatar: 'MO'
    }
  ];

  constructor() {
    this.initializeAuth();
  }

  // Public Observables
  get currentUser$(): Observable<User | null> {
    return this.currentUserSubject.asObservable();
  }

  get isAuthenticated$(): Observable<boolean> {
    return this.isAuthenticatedSubject.asObservable();
  }

  get currentUser(): User | null {
    return this.currentUserSubject.value;
  }

  get isAuthenticated(): boolean {
    return this.isAuthenticatedSubject.value;
  }

  // Initialize authentication state from storage
  private initializeAuth(): void {
    if (typeof window !== 'undefined') {
      const storedAuth = localStorage.getItem(this.STORAGE_KEY);
      const storedToken = localStorage.getItem(this.TOKEN_KEY);
      
      if (storedAuth && storedToken && this.isTokenValid(storedToken)) {
        const user: User = JSON.parse(storedAuth);
        this.currentUserSubject.next(user);
        this.isAuthenticatedSubject.next(true);
      } else {
        this.clearStoredAuth();
      }
    }
  }

  // Login method
  login(credentials: LoginCredentials): Observable<AuthResponse> {
    // Simulate API call delay
    return of(credentials).pipe(
      delay(1000),
      map((creds) => {
        const user = this.mockUsers.find(
          u => u.username === creds.username && u.password === creds.password && u.isActive
        );

        if (!user) {
          throw new Error('Invalid username or password');
        }

        // Create clean user object (without password)
        const cleanUser: User = {
          id: user.id,
          username: user.username,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          isActive: user.isActive,
          lastLogin: new Date(),
          createdAt: user.createdAt,
          avatar: user.avatar
        };

        // Generate mock token
        const token = this.generateToken(cleanUser);
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

        return {
          user: cleanUser,
          token,
          expiresAt
        };
      }),
      tap((authResponse) => {
        this.setAuthData(authResponse);
      })
    );
  }

  // Logout method
  logout(): void {
    this.clearStoredAuth();
    this.currentUserSubject.next(null);
    this.isAuthenticatedSubject.next(false);
  }

  // Get user permissions based on role
  getUserPermissions(): UserPermissions {
    const user = this.currentUser;
    if (!user) {
      return ROLE_PERMISSIONS.operator; // Default to minimal permissions
    }
    return ROLE_PERMISSIONS[user.role];
  }

  // Check if user has specific permission
  hasPermission(permission: keyof UserPermissions): boolean {
    const permissions = this.getUserPermissions();
    return permissions[permission];
  }

  // Check if user has specific role
  hasRole(role: UserRole): boolean {
    return this.currentUser?.role === role;
  }

  // Check if user has any of the specified roles
  hasAnyRole(roles: UserRole[]): boolean {
    return roles.includes(this.currentUser?.role as UserRole);
  }

  // Generate mock JWT token
  private generateToken(user: User): string {
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = btoa(JSON.stringify({
      sub: user.id,
      username: user.username,
      role: user.role,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours
    }));
    const signature = btoa(`mock_signature_${user.id}`);
    
    return `${header}.${payload}.${signature}`;
  }

  // Validate token (mock validation)
  private isTokenValid(token: string): boolean {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return false;
      
      const payload = JSON.parse(atob(parts[1]));
      const now = Math.floor(Date.now() / 1000);
      
      return payload.exp > now;
    } catch {
      return false;
    }
  }

  // Store authentication data
  private setAuthData(authResponse: AuthResponse): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(authResponse.user));
      localStorage.setItem(this.TOKEN_KEY, authResponse.token);
    }
    
    this.currentUserSubject.next(authResponse.user);
    this.isAuthenticatedSubject.next(true);
  }

  // Clear stored authentication data
  private clearStoredAuth(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(this.STORAGE_KEY);
      localStorage.removeItem(this.TOKEN_KEY);
    }
  }

  // Get stored token
  getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(this.TOKEN_KEY);
    }
    return null;
  }

  // Refresh token (mock implementation)
  refreshToken(): Observable<string> {
    const user = this.currentUser;
    if (!user) {
      return throwError(() => new Error('No user logged in'));
    }

    const newToken = this.generateToken(user);
    if (typeof window !== 'undefined') {
      localStorage.setItem(this.TOKEN_KEY, newToken);
    }

    return of(newToken);
  }

  // Update user profile
  updateProfile(updates: Partial<User>): Observable<User> {
    const currentUser = this.currentUser;
    if (!currentUser) {
      return throwError(() => new Error('No user logged in'));
    }

    const updatedUser = { ...currentUser, ...updates };
    
    // Update in mock storage
    const userIndex = this.mockUsers.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
      Object.assign(this.mockUsers[userIndex], updates);
    }

    // Update current user
    this.currentUserSubject.next(updatedUser);
    
    if (typeof window !== 'undefined') {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedUser));
    }

    return of(updatedUser).pipe(delay(500));
  }
}
