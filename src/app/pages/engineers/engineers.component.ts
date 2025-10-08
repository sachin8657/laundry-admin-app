import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EngineerService } from '../../services/engineer.service';
import { BookingService } from '../../services/booking.service';
import { Engineer } from '../../models/engineer.model';
import { Booking } from '../../models/booking.model';

@Component({
  selector: 'app-engineers',
  imports: [CommonModule, FormsModule],
  templateUrl: './engineers.component.html',
  styleUrl: './engineers.component.scss'
})
export class EngineersComponent implements OnInit {
  engineers: Engineer[] = [];
  filteredEngineers: Engineer[] = [];
  bookings: Booking[] = [];
  
  // Form data
  showAddForm = false;
  editingEngineer: Engineer | null = null;
  newEngineer: Partial<Engineer> = {};
  
  // Filters
  availabilityFilter = 'all';
  searchTerm = '';
  specialtyFilter = 'all';
  
  // Pagination
  currentPage = 1;
  itemsPerPage = 8;
  totalPages = 1;

  // Available specialties
  availableSpecialties = [
    'Wash & Fold',
    'Dry Cleaning',
    'Wash & Press',
    'Express Cleaning',
    'Delicate Care',
    'Alterations',
    'Steam Cleaning',
    'Leather Care',
    'Wedding Dress Care',
    'Commercial Laundry'
  ];

  // Assignment details modal
  showAssignmentsModal = false;
  selectedEngineerForAssignments: Engineer | null = null;
  engineerAssignments: Booking[] = [];

  constructor(
    private engineerService: EngineerService,
    private bookingService: BookingService
  ) {}

  ngOnInit() {
    this.loadData();
    this.initializeSampleData();
  }

  loadData() {
    this.engineers = this.engineerService.getEngineers();
    this.bookings = this.bookingService.getBookings();
    this.applyFilters();
  }

  initializeSampleData() {
    // Add more sample engineers if we only have the basic ones
    if (this.engineers.length <= 3) {
      const additionalEngineers: Engineer[] = [
        {
          id: 'eng4',
          name: 'Emily Rodriguez',
          email: 'emily@laundry.com',
          phone: '+1-234-567-8904',
          specialties: ['Wedding Dress Care', 'Delicate Care', 'Steam Cleaning'],
          isAvailable: true,
          assignedBookings: [],
          joinedDate: '2025-01-10'
        },
        {
          id: 'eng5',
          name: 'David Chen',
          email: 'david@laundry.com',
          phone: '+1-234-567-8905',
          specialties: ['Commercial Laundry', 'Express Cleaning'],
          isAvailable: true,
          assignedBookings: [],
          joinedDate: '2025-02-15'
        },
        {
          id: 'eng6',
          name: 'Lisa Thompson',
          email: 'lisa@laundry.com',
          phone: '+1-234-567-8906',
          specialties: ['Leather Care', 'Alterations', 'Dry Cleaning'],
          isAvailable: false,
          assignedBookings: [],
          joinedDate: '2024-12-01'
        }
      ];

      additionalEngineers.forEach(engineer => {
        this.engineerService.addEngineer(engineer);
      });
    }
    this.loadData();
  }

  applyFilters() {
    let filtered = [...this.engineers];

    // Availability filter
    if (this.availabilityFilter !== 'all') {
      const isAvailable = this.availabilityFilter === 'available';
      filtered = filtered.filter(e => e.isAvailable === isAvailable);
    }

    // Specialty filter
    if (this.specialtyFilter !== 'all') {
      filtered = filtered.filter(e => 
        e.specialties.includes(this.specialtyFilter)
      );
    }

    // Search filter
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(e => 
        e.name.toLowerCase().includes(term) ||
        e.email.toLowerCase().includes(term) ||
        e.phone.includes(term) ||
        e.specialties.some(s => s.toLowerCase().includes(term))
      );
    }

    this.filteredEngineers = filtered;
    this.calculatePagination();
  }

  calculatePagination() {
    this.totalPages = Math.ceil(this.filteredEngineers.length / this.itemsPerPage);
    if (this.currentPage > this.totalPages) {
      this.currentPage = 1;
    }
  }

  get paginatedEngineers(): Engineer[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredEngineers.slice(startIndex, startIndex + this.itemsPerPage);
  }

  // CRUD Operations
  openAddForm() {
    this.newEngineer = {
      name: '',
      email: '',
      phone: '',
      specialties: [],
      isAvailable: true,
      assignedBookings: [],
      joinedDate: new Date().toISOString().split('T')[0]
    };
    this.showAddForm = true;
    this.editingEngineer = null;
  }

  openEditForm(engineer: Engineer) {
    this.editingEngineer = { ...engineer };
    this.newEngineer = { ...engineer };
    this.showAddForm = true;
  }

  saveEngineer() {
    if (!this.newEngineer.name || !this.newEngineer.email || !this.newEngineer.phone) {
      alert('Please fill in all required fields');
      return;
    }

    if (!this.isValidEmail(this.newEngineer.email)) {
      alert('Please enter a valid email address');
      return;
    }

    if (this.editingEngineer) {
      // Update existing engineer
      this.engineerService.updateEngineer(this.editingEngineer.id, this.newEngineer);
    } else {
      // Add new engineer
      const engineer: Engineer = {
        id: 'eng_' + Date.now(),
        name: this.newEngineer.name!,
        email: this.newEngineer.email!,
        phone: this.newEngineer.phone!,
        specialties: this.newEngineer.specialties || [],
        isAvailable: this.newEngineer.isAvailable ?? true,
        assignedBookings: [],
        joinedDate: this.newEngineer.joinedDate || new Date().toISOString().split('T')[0]
      };
      this.engineerService.addEngineer(engineer);
    }

    this.cancelForm();
    this.loadData();
  }

  deleteEngineer(engineer: Engineer) {
    const assignedBookingsCount = this.getAssignedBookingsCount(engineer.id);
    
    if (assignedBookingsCount > 0) {
      if (!confirm(`${engineer.name} has ${assignedBookingsCount} assigned booking(s). Deleting will unassign these bookings. Continue?`)) {
        return;
      }
      
      // Unassign bookings before deleting engineer
      this.bookings
        .filter(b => b.engineerId === engineer.id)
        .forEach(booking => {
          this.bookingService.updateBooking(booking.id, { 
            engineerId: undefined, 
            status: 'pending' 
          });
        });
    } else {
      if (!confirm(`Are you sure you want to delete ${engineer.name}?`)) {
        return;
      }
    }

    this.engineerService.deleteEngineer(engineer.id);
    this.loadData();
  }

  toggleAvailability(engineer: Engineer) {
    this.engineerService.updateEngineer(engineer.id, { 
      isAvailable: !engineer.isAvailable 
    });
    this.loadData();
  }

  cancelForm() {
    this.showAddForm = false;
    this.editingEngineer = null;
    this.newEngineer = {};
  }

  // Show engineer assignments
  viewAssignments(engineer: Engineer) {
    this.selectedEngineerForAssignments = engineer;
    this.engineerAssignments = this.bookings.filter(booking => 
      booking.engineerId === engineer.id && 
      (booking.status === 'assigned' || booking.status === 'completed')
    );
    this.showAssignmentsModal = true;
  }

  closeAssignmentsModal() {
    this.showAssignmentsModal = false;
    this.selectedEngineerForAssignments = null;
    this.engineerAssignments = [];
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'completed': return 'status-completed';
      case 'assigned': return 'status-assigned';
      case 'pending': return 'status-pending';
      default: return '';
    }
  }

  // Helper methods for assignments modal
  getActiveAssignmentsCount(): number {
    return this.engineerAssignments.filter(b => b.status === 'assigned').length;
  }

  getCompletedAssignmentsCount(): number {
    return this.engineerAssignments.filter(b => b.status === 'completed').length;
  }

  markAsCompleted(booking: Booking) {
    this.bookingService.updateBooking(booking.id, {
      status: 'completed',
      completedDate: new Date().toISOString().split('T')[0]
    });
    
    // Refresh the assignments
    this.viewAssignments(this.selectedEngineerForAssignments!);
    
    // Also refresh the main data
    this.loadData();
  }

  // Utility methods
  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  getAssignedBookingsCount(engineerId: string): number {
    return this.bookings.filter(b => b.engineerId === engineerId).length;
  }

  getWorkloadStatus(engineer: Engineer): string {
    const count = this.getAssignedBookingsCount(engineer.id);
    if (count === 0) return 'No assignments';
    if (count <= 2) return 'Light workload';
    if (count <= 4) return 'Medium workload';
    return 'Heavy workload';
  }

  getWorkloadClass(engineer: Engineer): string {
    const count = this.getAssignedBookingsCount(engineer.id);
    if (count === 0) return 'workload-none';
    if (count <= 2) return 'workload-light';
    if (count <= 4) return 'workload-medium';
    return 'workload-heavy';
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString();
  }

  formatPhone(phone: string): string {
    // Format phone number for display
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 11) {
      return `+${cleaned.substring(0, 1)}-${cleaned.substring(1, 4)}-${cleaned.substring(4, 7)}-${cleaned.substring(7)}`;
    }
    return phone;
  }

  // Specialty management
  addSpecialty(specialty: string) {
    if (!this.newEngineer.specialties) {
      this.newEngineer.specialties = [];
    }
    if (!this.newEngineer.specialties.includes(specialty)) {
      this.newEngineer.specialties.push(specialty);
    }
  }

  removeSpecialty(specialty: string) {
    if (this.newEngineer.specialties) {
      this.newEngineer.specialties = this.newEngineer.specialties.filter(s => s !== specialty);
    }
  }

  isSpecialtySelected(specialty: string): boolean {
    return this.newEngineer.specialties?.includes(specialty) || false;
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

  // Stats calculations
  getAvailableEngineersCount(): number {
    return this.engineers.filter(e => e.isAvailable).length;
  }

  getBusyEngineersCount(): number {
    return this.engineers.filter(e => !e.isAvailable).length;
  }

  getEngineerInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  }
}
