import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Engineer } from '../models/engineer.model';

@Injectable({
  providedIn: 'root'
})
export class EngineerService {

  constructor(@Inject(PLATFORM_ID) private platformId: Object) { }

  private key = 'engineers';

  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  getEngineers(): Engineer[] {
    if (!this.isBrowser()) {
      return []; // Return empty array during SSR
    }
    
    try {
      return JSON.parse(localStorage.getItem(this.key) || '[]');
    } catch (error) {
      console.warn('Error reading engineers from localStorage:', error);
      return [];
    }
  }

  addEngineer(engineer: Engineer): void {
    if (!this.isBrowser()) {
      return; // Skip during SSR
    }
    
    try {
      const engineers = this.getEngineers();
      engineers.push(engineer);
      localStorage.setItem(this.key, JSON.stringify(engineers));
    } catch (error) {
      console.warn('Error writing engineer to localStorage:', error);
    }
  }

  updateEngineer(id: string, update: Partial<Engineer>): void {
    if (!this.isBrowser()) {
      return; // Skip during SSR
    }
    
    try {
      const engineers = this.getEngineers().map(e =>
        e.id === id ? { ...e, ...update } : e
      );
      localStorage.setItem(this.key, JSON.stringify(engineers));
    } catch (error) {
      console.warn('Error updating engineer in localStorage:', error);
    }
  }

  deleteEngineer(id: string): void {
    if (!this.isBrowser()) {
      return; // Skip during SSR
    }
    
    try {
      const engineers = this.getEngineers().filter(e => e.id !== id);
      localStorage.setItem(this.key, JSON.stringify(engineers));
    } catch (error) {
      console.warn('Error deleting engineer from localStorage:', error);
    }
  }

  getAvailableEngineers(): Engineer[] {
    return this.getEngineers().filter(e => e.isAvailable);
  }

  getEngineerById(id: string): Engineer | undefined {
    return this.getEngineers().find(e => e.id === id);
  }
}
