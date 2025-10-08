import { Injectable, Renderer2, RendererFactory2 } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type Theme = 'light' | 'dark' | 'auto';

export interface ThemeConfig {
  name: Theme;
  displayName: string;
  icon: string;
  cssClass: string;
}

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private renderer: Renderer2;
  private readonly STORAGE_KEY = 'laundry_admin_theme';
  
  // Available themes
  readonly availableThemes: ThemeConfig[] = [
    { 
      name: 'light', 
      displayName: 'Light', 
      icon: '☀️', 
      cssClass: 'theme-light' 
    },
    { 
      name: 'dark', 
      displayName: 'Dark', 
      icon: '🌙', 
      cssClass: 'theme-dark' 
    },
    { 
      name: 'auto', 
      displayName: 'Auto', 
      icon: '🌓', 
      cssClass: 'theme-auto' 
    }
  ];

  private currentThemeSubject = new BehaviorSubject<Theme>('light');
  private systemPrefersDarkSubject = new BehaviorSubject<boolean>(false);

  constructor(rendererFactory: RendererFactory2) {
    this.renderer = rendererFactory.createRenderer(null, null);
    this.initializeTheme();
    this.listenToSystemThemeChanges();
  }

  // Public observables
  get currentTheme$() {
    return this.currentThemeSubject.asObservable();
  }

  get systemPrefersDark$() {
    return this.systemPrefersDarkSubject.asObservable();
  }

  get currentTheme(): Theme {
    return this.currentThemeSubject.value;
  }

  get isDarkMode(): boolean {
    const theme = this.currentTheme;
    if (theme === 'dark') return true;
    if (theme === 'light') return false;
    return this.systemPrefersDarkSubject.value; // auto mode
  }

  // Initialize theme from storage or system preference
  private initializeTheme(): void {
    let storedTheme: Theme = 'light';
    
    if (typeof window !== 'undefined') {
      storedTheme = (localStorage.getItem(this.STORAGE_KEY) as Theme) || 'light';
      
      // Check system preference for initial load
      if (window.matchMedia) {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        this.systemPrefersDarkSubject.next(prefersDark);
      }
    }

    this.setTheme(storedTheme, false); // Don't save on initialization
  }

  // Listen to system theme changes
  private listenToSystemThemeChanges(): void {
    if (typeof window !== 'undefined' && window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      
      mediaQuery.addEventListener('change', (e) => {
        this.systemPrefersDarkSubject.next(e.matches);
        
        // If current theme is auto, update the UI
        if (this.currentTheme === 'auto') {
          this.applyThemeToDOM(this.currentTheme);
        }
      });
    }
  }

  // Set theme
  setTheme(theme: Theme, save: boolean = true): void {
    this.currentThemeSubject.next(theme);
    this.applyThemeToDOM(theme);
    
    if (save && typeof window !== 'undefined') {
      localStorage.setItem(this.STORAGE_KEY, theme);
    }
  }

  // Toggle between light and dark (skips auto)
  toggleTheme(): void {
    const currentTheme = this.currentTheme;
    const newTheme: Theme = currentTheme === 'light' ? 'dark' : 'light';
    this.setTheme(newTheme);
  }

  // Cycle through all themes
  cycleTheme(): void {
    const currentIndex = this.availableThemes.findIndex(t => t.name === this.currentTheme);
    const nextIndex = (currentIndex + 1) % this.availableThemes.length;
    this.setTheme(this.availableThemes[nextIndex].name);
  }

  // Get theme config
  getThemeConfig(theme?: Theme): ThemeConfig {
    const targetTheme = theme || this.currentTheme;
    return this.availableThemes.find(t => t.name === targetTheme) || this.availableThemes[0];
  }

  // Apply theme to DOM
  private applyThemeToDOM(theme: Theme): void {
    if (typeof document === 'undefined') return;

    const body = document.body;
    
    // Remove existing theme classes
    this.availableThemes.forEach(t => {
      this.renderer.removeClass(body, t.cssClass);
    });

    // Determine actual theme to apply
    let actualTheme: 'light' | 'dark';
    if (theme === 'auto') {
      actualTheme = this.systemPrefersDarkSubject.value ? 'dark' : 'light';
    } else {
      actualTheme = theme;
    }

    // Add new theme class
    const themeClass = actualTheme === 'dark' ? 'theme-dark' : 'theme-light';
    this.renderer.addClass(body, themeClass);

    // Update meta theme-color for mobile browsers
    this.updateMetaThemeColor(actualTheme);
  }

  // Update meta theme color for mobile
  private updateMetaThemeColor(theme: 'light' | 'dark'): void {
    if (typeof document === 'undefined') return;

    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    const color = theme === 'dark' ? '#1a1a1a' : '#6366f1'; // Dark background or primary color
    
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', color);
    } else {
      // Create meta tag if it doesn't exist
      const meta = this.renderer.createElement('meta');
      this.renderer.setAttribute(meta, 'name', 'theme-color');
      this.renderer.setAttribute(meta, 'content', color);
      this.renderer.appendChild(document.head, meta);
    }
  }

  // Check if theme is available
  isThemeAvailable(theme: string): boolean {
    return this.availableThemes.some(t => t.name === theme);
  }

  // Get opposite theme (for toggle functionality)
  getOppositeTheme(): Theme {
    const current = this.currentTheme;
    if (current === 'light') return 'dark';
    if (current === 'dark') return 'light';
    return 'light'; // default for auto
  }

  // Export theme settings (for backup/restore)
  exportSettings(): { theme: Theme } {
    return {
      theme: this.currentTheme
    };
  }

  // Import theme settings
  importSettings(settings: { theme: Theme }): void {
    if (this.isThemeAvailable(settings.theme)) {
      this.setTheme(settings.theme);
    }
  }

  // Reset to system default
  resetToSystemDefault(): void {
    this.setTheme('auto');
  }
}
