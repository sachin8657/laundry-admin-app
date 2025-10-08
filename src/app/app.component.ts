import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { Router, RouterOutlet, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { AuthService } from './services/auth.service';
import { ThemeService, Theme, ThemeConfig } from './services/theme.service';
import { User } from './models/user.model';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterModule, CommonModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'laundry-admin-app';
  
  // User menu state
  isUserMenuOpen = false;
  
  // User and theme data
  currentUser: User | null = null;
  availableThemes: ThemeConfig[] = [];
  
  private destroy$ = new Subject<void>();

  constructor(
    public authService: AuthService,
    public themeService: ThemeService,
    private router: Router
  ) {}

  ngOnInit() {
    this.initializeComponent();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Initialize component data
  private initializeComponent() {
    // Subscribe to current user
    if (this.authService?.currentUser$) {
      this.authService.currentUser$
        .pipe(takeUntil(this.destroy$))
        .subscribe(user => {
          this.currentUser = user;
        });
    }

    // Get available themes
    if (this.themeService?.availableThemes) {
      this.availableThemes = this.themeService.availableThemes;
    }
  }

  // Close user menu when clicking outside
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event) {
    const target = event.target as HTMLElement;
    if (!target.closest('.user-profile-dropdown')) {
      this.isUserMenuOpen = false;
    }
  }

  // User menu methods
  toggleUserMenu() {
    this.isUserMenuOpen = !this.isUserMenuOpen;
  }

  closeUserMenu() {
    this.isUserMenuOpen = false;
  }

  // User info methods
  getUserInitials(): string {
    if (!this.currentUser) return '??';
    
    const first = this.currentUser.firstName?.charAt(0) || '';
    const last = this.currentUser.lastName?.charAt(0) || '';
    return (first + last).toUpperCase() || this.currentUser.username.charAt(0).toUpperCase();
  }

  getUserDisplayName(): string {
    if (!this.currentUser) return 'Guest';
    
    if (this.currentUser.firstName && this.currentUser.lastName) {
      return `${this.currentUser.firstName} ${this.currentUser.lastName}`;
    }
    return this.currentUser.username;
  }

  getUserRole(): string {
    return this.currentUser?.role || 'guest';
  }

  // Theme methods
  getCurrentThemeIcon(): string {
    if (!this.themeService) return '☀️';
    const currentTheme = this.themeService.currentTheme;
    const themeConfig = this.themeService.getThemeConfig(currentTheme);
    return themeConfig.icon;
  }

  getNextThemeName(): string {
    if (!this.themeService) return 'Light';
    const themes = this.themeService.availableThemes;
    const currentIndex = themes.findIndex(t => t.name === this.themeService.currentTheme);
    const nextIndex = (currentIndex + 1) % themes.length;
    return themes[nextIndex].displayName;
  }

  cycleTheme() {
    if (this.themeService) {
      this.themeService.cycleTheme();
    }
  }

  setTheme(theme: Theme) {
    if (this.themeService) {
      this.themeService.setTheme(theme);
    }
  }

  // Authentication methods
  logout() {
    if (this.authService) {
      this.authService.logout();
    }
    this.closeUserMenu();
    this.router.navigate(['/login']);
  }
}
