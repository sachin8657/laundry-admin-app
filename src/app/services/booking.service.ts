import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Booking } from '../models/booking.model';

@Injectable({
  providedIn: 'root'
})
export class BookingService {

  constructor(@Inject(PLATFORM_ID) private platformId: Object) { }

  private key = 'bookings';

  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  getBookings(): Booking[] {
    if (!this.isBrowser()) {
      return []; // Return empty array during SSR
    }
    
    try {
      return JSON.parse(localStorage.getItem(this.key) || '[]');
    } catch (error) {
      console.warn('Error reading from localStorage:', error);
      return [];
    }
  }

  addBooking(booking: Booking): void {
    if (!this.isBrowser()) {
      return; // Skip during SSR
    }
    
    try {
      const bookings = this.getBookings();
      bookings.push(booking);
      localStorage.setItem(this.key, JSON.stringify(bookings));
    } catch (error) {
      console.warn('Error writing to localStorage:', error);
    }
  }

  updateBooking(id: string, update: Partial<Booking>): void {
    if (!this.isBrowser()) {
      return; // Skip during SSR
    }
    
    try {
      const bookings = this.getBookings().map(b =>
        b.id === id ? { ...b, ...update } : b
      );
      localStorage.setItem(this.key, JSON.stringify(bookings));
    } catch (error) {
      console.warn('Error updating localStorage:', error);
    }
  }

  deleteBooking(id: string): void {
    if (!this.isBrowser()) {
      return; // Skip during SSR
    }
    
    try {
      const bookings = this.getBookings().filter(b => b.id !== id);
      localStorage.setItem(this.key, JSON.stringify(bookings));
    } catch (error) {
      console.warn('Error deleting from localStorage:', error);
    }
  }
}
