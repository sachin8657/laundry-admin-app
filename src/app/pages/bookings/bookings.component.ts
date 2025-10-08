import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BookingService } from '../../services/booking.service';
import { EngineerService } from '../../services/engineer.service';
import { Booking } from '../../models/booking.model';
import { Engineer } from '../../models/engineer.model';

@Component({
  selector: 'app-bookings',
  imports: [CommonModule, FormsModule],
  templateUrl: './bookings.component.html',
  styleUrl: './bookings.component.scss'
})
export class BookingsComponent implements OnInit {
  bookings: Booking[] = [];
  engineers: Engineer[] = [];
  filteredBookings: Booking[] = [];
  
  // Form data
  showAddForm = false;
  editingBooking: Booking | null = null;
  newBooking: Partial<Booking> = {};
  
  // Filters
  statusFilter = 'all';
  searchTerm = '';
  
  // Pagination
  currentPage = 1;
  itemsPerPage = 10;
  totalPages = 1;

  // Service types
  serviceTypes = [
    'Wash & Fold',
    'Dry Cleaning',
    'Wash & Press',
    'Express Cleaning',
    'Delicate Care',
    'Alterations'
  ];

  constructor(
    private bookingService: BookingService,
    private engineerService: EngineerService
  ) {}

  ngOnInit() {
    this.loadData();
    this.initializeSampleData();
  }

  loadData() {
    this.bookings = this.bookingService.getBookings();
    this.engineers = this.engineerService.getEngineers();
    this.applyFilters();
  }

  initializeSampleData() {
    // Initialize sample engineers if none exist
    if (this.engineers.length === 0) {
      const sampleEngineers: Engineer[] = [
        {
          id: 'eng1',
          name: 'John Smith',
          email: 'john@laundry.com',
          phone: '+1-234-567-8901',
          specialties: ['Dry Cleaning', 'Delicate Care'],
          isAvailable: true,
          assignedBookings: [],
          joinedDate: '2025-01-15'
        },
        {
          id: 'eng2',
          name: 'Sarah Johnson',
          email: 'sarah@laundry.com',
          phone: '+1-234-567-8902',
          specialties: ['Wash & Press', 'Alterations'],
          isAvailable: true,
          assignedBookings: [],
          joinedDate: '2025-02-01'
        },
        {
          id: 'eng3',
          name: 'Mike Davis',
          email: 'mike@laundry.com',
          phone: '+1-234-567-8903',
          specialties: ['Express Cleaning', 'Wash & Fold'],
          isAvailable: false,
          assignedBookings: [],
          joinedDate: '2025-01-20'
        }
      ];

      sampleEngineers.forEach(engineer => {
        this.engineerService.addEngineer(engineer);
      });
      this.engineers = this.engineerService.getEngineers();
    }

    this.loadData();
  }

  applyFilters() {
    let filtered = [...this.bookings];

    // Status filter
    if (this.statusFilter !== 'all') {
      filtered = filtered.filter(b => b.status === this.statusFilter);
    }

    // Search filter
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(b => 
        b.customerName.toLowerCase().includes(term) ||
        b.serviceType.toLowerCase().includes(term) ||
        b.id.toLowerCase().includes(term)
      );
    }

    this.filteredBookings = filtered;
    this.calculatePagination();
  }

  calculatePagination() {
    this.totalPages = Math.ceil(this.filteredBookings.length / this.itemsPerPage);
    if (this.currentPage > this.totalPages) {
      this.currentPage = 1;
    }
  }

  get paginatedBookings(): Booking[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredBookings.slice(startIndex, startIndex + this.itemsPerPage);
  }

  // CRUD Operations
  openAddForm() {
    this.newBooking = {
      customerName: '',
      serviceType: '',
      scheduledDate: new Date().toISOString().split('T')[0],
      status: 'pending'
    };
    this.showAddForm = true;
    this.editingBooking = null;
  }

  openEditForm(booking: Booking) {
    this.editingBooking = { ...booking };
    this.newBooking = { ...booking };
    this.showAddForm = true;
  }

  saveBooking() {
    if (!this.newBooking.customerName || !this.newBooking.serviceType || !this.newBooking.scheduledDate) {
      alert('Please fill in all required fields');
      return;
    }

    if (this.editingBooking) {
      // Update existing booking
      this.bookingService.updateBooking(this.editingBooking.id, this.newBooking);
    } else {
      // Add new booking
      const booking: Booking = {
        id: 'booking_' + Date.now(),
        customerName: this.newBooking.customerName!,
        serviceType: this.newBooking.serviceType!,
        scheduledDate: this.newBooking.scheduledDate!,
        status: this.newBooking.status as 'pending' | 'assigned' | 'completed' || 'pending',
        engineerId: this.newBooking.engineerId
      };
      this.bookingService.addBooking(booking);
    }

    this.cancelForm();
    this.loadData();
  }

  deleteBooking(booking: Booking) {
    if (confirm(`Are you sure you want to delete the booking for ${booking.customerName}?`)) {
      this.bookingService.deleteBooking(booking.id);
      this.loadData();
    }
  }

  cancelForm() {
    this.showAddForm = false;
    this.editingBooking = null;
    this.newBooking = {};
  }

  // Utility methods
  getStatusClass(status: string): string {
    switch (status) {
      case 'completed': return 'status-completed';
      case 'assigned': return 'status-assigned';
      case 'pending': return 'status-pending';
      default: return '';
    }
  }

  getEngineerName(engineerId?: string): string {
    if (!engineerId) return 'Unassigned';
    const engineer = this.engineers.find(e => e.id === engineerId);
    return engineer ? engineer.name : 'Unknown Engineer';
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString();
  }

  // Pagination methods
  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  get pageNumbers(): number[] {
    const pages: number[] = [];
    for (let i = 1; i <= this.totalPages; i++) {
      pages.push(i);
    }
    return pages;
  }
}
