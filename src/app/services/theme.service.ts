import { Injectable, Renderer2, RendererFactory2 } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type Theme = 'light' | 'dark';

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
    }
  ];

  private currentThemeSubject = new BehaviorSubject<Theme>('light');

  constructor(rendererFactory: RendererFactory2) {
    this.renderer = rendererFactory.createRenderer(null, null);
    this.initializeTheme();
  }

  // Public observables
  get currentTheme$() {
    return this.currentThemeSubject.asObservable();
  }

  get currentTheme(): Theme {
    return this.currentThemeSubject.value;
  }

  get isDarkMode(): boolean {
    return this.currentTheme === 'dark';
  }

  // Initialize theme from storage
  private initializeTheme(): void {
    let storedTheme: Theme = 'light';
    
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(this.STORAGE_KEY) as Theme;
      // Validate stored theme and fallback to light if invalid
      if (stored === 'light' || stored === 'dark') {
        storedTheme = stored;
      }
    }

    this.setTheme(storedTheme, false); // Don't save on initialization
  }

  // Set theme
  setTheme(theme: Theme, save: boolean = true): void {
    this.currentThemeSubject.next(theme);
    this.applyThemeToDOM(theme);
    
    if (save && typeof window !== 'undefined') {
      localStorage.setItem(this.STORAGE_KEY, theme);
    }
  }

  // Toggle between light and dark
  toggleTheme(): void {
    const currentTheme = this.currentTheme;
    const newTheme: Theme = currentTheme === 'light' ? 'dark' : 'light';
    this.setTheme(newTheme);
  }

  // Cycle through themes (now just toggles between light and dark)
  cycleTheme(): void {
    this.toggleTheme();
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

    // Add new theme class
    const themeClass = theme === 'dark' ? 'theme-dark' : 'theme-light';
    this.renderer.addClass(body, themeClass);

    // Update meta theme-color for mobile browsers
    this.updateMetaThemeColor(theme);
  }

  // Update meta theme color for mobile
  private updateMetaThemeColor(theme: Theme): void {
    if (typeof document === 'undefined') return;

    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    const color = theme === 'dark' ? '#1a1a1a' : '#71c6a5'; // Dark background or primary green color
    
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
    return this.currentTheme === 'light' ? 'dark' : 'light';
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

  // Reset to default (light theme)
  resetToDefault(): void {
    this.setTheme('light');
  }
}
