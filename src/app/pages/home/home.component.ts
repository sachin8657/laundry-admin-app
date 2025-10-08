import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { BookingService } from '../../services/booking.service';
import { Booking } from '../../models/booking.model';

@Component({
  selector: 'app-home',
  imports: [CommonModule, RouterModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
  // Dashboard metrics
  totalBookings = 0;
  pendingAssignments = 0;
  completedToday = 0;
  totalRevenue = 0;
  engineersAvailable = 5; // This will be dynamic once we implement engineer service

  // Recent bookings
  recentBookings: Booking[] = [];

  constructor(private bookingService: BookingService) {}

  ngOnInit() {
    this.loadDashboardData();
    this.initializeSampleData();
  }

  loadDashboardData() {
    const bookings = this.bookingService.getBookings();
    
    this.totalBookings = bookings.length;
    this.pendingAssignments = bookings.filter(b => b.status === 'pending').length;
    
    // Get today's completed bookings
    const today = new Date().toISOString().split('T')[0];
    this.completedToday = bookings.filter(b => 
      b.status === 'completed' && b.scheduledDate === today
    ).length;

    // Calculate mock revenue (each service = $25-50)
    this.totalRevenue = bookings.filter(b => b.status === 'completed').length * 35;

    // Get recent bookings (last 5)
    this.recentBookings = bookings
      .sort((a, b) => new Date(b.scheduledDate).getTime() - new Date(a.scheduledDate).getTime())
      .slice(0, 5);
  }

  initializeSampleData() {
    // Add some sample data if no bookings exist
    const existingBookings = this.bookingService.getBookings();
    if (existingBookings.length === 0) {
      const sampleBookings: Booking[] = [
        {
          id: '1',
          customerName: 'John Smith',
          serviceType: 'Wash & Fold',
          scheduledDate: '2025-10-02',
          status: 'pending'
        },
        {
          id: '2',
          customerName: 'Sarah Johnson',
          serviceType: 'Dry Cleaning',
          scheduledDate: '2025-10-01',
          status: 'completed',
          engineerId: 'eng1'
        },
        {
          id: '3',
          customerName: 'Mike Davis',
          serviceType: 'Wash & Press',
          scheduledDate: '2025-10-03',
          status: 'assigned',
          engineerId: 'eng2'
        },
        {
          id: '4',
          customerName: 'Emily Brown',
          serviceType: 'Express Cleaning',
          scheduledDate: '2025-10-02',
          status: 'pending'
        },
        {
          id: '5',
          customerName: 'Robert Wilson',
          serviceType: 'Wash & Fold',
          scheduledDate: '2025-10-01',
          status: 'completed',
          engineerId: 'eng1'
        }
      ];

      sampleBookings.forEach(booking => {
        this.bookingService.addBooking(booking);
      });

      // Reload data after adding samples
      this.loadDashboardData();
    }
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'completed': return 'status-completed';
      case 'assigned': return 'status-assigned';
      case 'pending': return 'status-pending';
      default: return '';
    }
  }
}
