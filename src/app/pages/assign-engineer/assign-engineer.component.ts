import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BookingService } from '../../services/booking.service';
import { EngineerService } from '../../services/engineer.service';
import { Booking } from '../../models/booking.model';
import { Engineer } from '../../models/engineer.model';

interface AssignmentMatch {
  engineer: Engineer;
  matchScore: number;
  reasons: string[];
  availability: 'available' | 'busy' | 'overloaded';
}

@Component({
  selector: 'app-assign-engineer',
  imports: [CommonModule, FormsModule],
  templateUrl: './assign-engineer.component.html',
  styleUrl: './assign-engineer.component.scss'
})
export class AssignEngineerComponent implements OnInit {
  
  // Data
  pendingBookings: Booking[] = [];
  allEngineers: Engineer[] = [];
  
  // Current assignment workflow
  selectedBooking: Booking | null = null;
  suggestedMatches: AssignmentMatch[] = [];
  selectedEngineerId: string = '';
  
  // Filters and search
  searchTerm: string = '';
  filterStatus: string = 'all';
  filterServiceType: string = 'all';
  sortBy: string = 'date';
  
  // UI state
  isAssigning: boolean = false;
  showAssignmentModal: boolean = false;
  assignmentNotes: string = '';

  constructor(
    private bookingService: BookingService,
    private engineerService: EngineerService
  ) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    const allBookings = this.bookingService.getBookings();
    this.pendingBookings = allBookings.filter(b => b.status === 'pending');
    this.allEngineers = this.engineerService.getEngineers();
  }

  // Smart matching algorithm
  findBestMatches(booking: Booking): AssignmentMatch[] {
    const matches: AssignmentMatch[] = [];
    
    this.allEngineers.forEach(engineer => {
      const match: AssignmentMatch = {
        engineer,
        matchScore: 0,
        reasons: [],
        availability: this.getEngineerAvailability(engineer)
      };

      // Base availability check
      if (!engineer.isAvailable) {
        match.matchScore -= 50;
        match.reasons.push('Currently unavailable');
      } else {
        match.matchScore += 20;
        match.reasons.push('Available for assignment');
      }

      // Specialty matching
      const hasMatchingSpecialty = engineer.specialties.some(specialty => 
        this.isSpecialtyMatch(specialty, booking.serviceType)
      );
      
      if (hasMatchingSpecialty) {
        match.matchScore += 40;
        match.reasons.push(`Specializes in ${booking.serviceType}`);
      }

      // Workload consideration
      const currentLoad = engineer.assignedBookings?.length || 0;
      if (currentLoad === 0) {
        match.matchScore += 15;
        match.reasons.push('No current assignments');
      } else if (currentLoad <= 2) {
        match.matchScore += 10;
        match.reasons.push('Light workload');
      } else if (currentLoad <= 4) {
        match.matchScore += 5;
        match.reasons.push('Moderate workload');
      } else {
        match.matchScore -= 10;
        match.reasons.push('Heavy workload');
      }

      // Performance bonus (mock - in real app would be based on ratings)
      if (engineer.name.includes('John') || engineer.name.includes('Jane')) {
        match.matchScore += 10;
        match.reasons.push('High performance rating');
      }

      matches.push(match);
    });

    // Sort by match score
    return matches
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 5); // Top 5 matches
  }

  private isSpecialtyMatch(specialty: string, serviceType: string): boolean {
    const specialtyMap: { [key: string]: string[] } = {
      'Wash & Fold': ['Wash & Fold', 'General Laundry'],
      'Dry Cleaning': ['Dry Cleaning', 'Delicate Care', 'Stain Removal'],
      'Wash & Press': ['Wash & Press', 'Commercial Laundry'],
      'Express Cleaning': ['Express Service', 'Quick Service'],
      'Delicate Care': ['Delicate Care', 'Wedding Dress Care']
    };

    const relevantSpecialties = specialtyMap[serviceType] || [serviceType];
    return relevantSpecialties.some(relevant => 
      specialty.toLowerCase().includes(relevant.toLowerCase())
    );
  }

  private getEngineerAvailability(engineer: Engineer): 'available' | 'busy' | 'overloaded' {
    if (!engineer.isAvailable) return 'busy';
    
    const workload = engineer.assignedBookings?.length || 0;
    if (workload >= 5) return 'overloaded';
    if (workload >= 3) return 'busy';
    return 'available';
  }

  // Actions
  selectBookingForAssignment(booking: Booking) {
    this.selectedBooking = booking;
    this.suggestedMatches = this.findBestMatches(booking);
    this.selectedEngineerId = '';
    this.assignmentNotes = '';
    this.showAssignmentModal = true;
  }

  assignEngineer() {
    if (!this.selectedBooking || !this.selectedEngineerId) return;
    
    this.isAssigning = true;
    
    // Update booking
    this.bookingService.updateBooking(this.selectedBooking.id, {
      status: 'assigned',
      engineerId: this.selectedEngineerId,
      assignedDate: new Date().toISOString().split('T')[0],
      notes: this.assignmentNotes
    });

    // Update engineer's assigned bookings
    const engineer = this.allEngineers.find(e => e.id === this.selectedEngineerId);
    if (engineer) {
      const updatedBookings = [...(engineer.assignedBookings || []), this.selectedBooking.id];
      this.engineerService.updateEngineer(this.selectedEngineerId, {
        assignedBookings: updatedBookings
      });
    }

    // Close modal and refresh
    setTimeout(() => {
      this.isAssigning = false;
      this.showAssignmentModal = false;
      this.loadData();
      this.selectedBooking = null;
    }, 1000);
  }

  quickAssign(booking: Booking) {
    const matches = this.findBestMatches(booking);
    const bestMatch = matches[0];
    
    if (bestMatch && bestMatch.matchScore > 30 && bestMatch.availability === 'available') {
      this.selectedBooking = booking;
      this.selectedEngineerId = bestMatch.engineer.id;
      this.assignmentNotes = `Auto-assigned to best match: ${bestMatch.reasons.join(', ')}`;
      this.assignEngineer();
    } else {
      // Show manual assignment if no good auto-match
      this.selectBookingForAssignment(booking);
    }
  }

  closeModal() {
    this.showAssignmentModal = false;
    this.selectedBooking = null;
    this.selectedEngineerId = '';
    this.assignmentNotes = '';
  }

  // Getters for template
  get filteredBookings() {
    let filtered = [...this.pendingBookings];

    // Search filter
    if (this.searchTerm) {
      filtered = filtered.filter(booking =>
        booking.customerName.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        booking.serviceType.toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    }

    // Service type filter
    if (this.filterServiceType !== 'all') {
      filtered = filtered.filter(booking => booking.serviceType === this.filterServiceType);
    }

    // Sort
    if (this.sortBy === 'date') {
      filtered.sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime());
    } else if (this.sortBy === 'customer') {
      filtered.sort((a, b) => a.customerName.localeCompare(b.customerName));
    } else if (this.sortBy === 'service') {
      filtered.sort((a, b) => a.serviceType.localeCompare(b.serviceType));
    }

    return filtered;
  }

  get serviceTypes() {
    return [...new Set(this.pendingBookings.map(b => b.serviceType))];
  }

  getMatchScoreClass(score: number): string {
    if (score >= 50) return 'match-excellent';
    if (score >= 30) return 'match-good';
    if (score >= 10) return 'match-fair';
    return 'match-poor';
  }

  getAvailabilityClass(availability: string): string {
    switch (availability) {
      case 'available': return 'availability-good';
      case 'busy': return 'availability-warning';
      case 'overloaded': return 'availability-danger';
      default: return '';
    }
  }

  getPriorityClass(booking: Booking): string {
    const today = new Date();
    const scheduledDate = new Date(booking.scheduledDate);
    const daysDiff = Math.ceil((scheduledDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysDiff <= 0) return 'priority-urgent';
    if (daysDiff <= 1) return 'priority-high';
    if (daysDiff <= 3) return 'priority-medium';
    return 'priority-normal';
  }

  // Helper methods for template
  get availableEngineersCount(): number {
    return this.allEngineers.filter(e => e.isAvailable).length;
  }

  getDaysUntilScheduled(scheduledDate: string): number {
    const today = new Date();
    const scheduled = new Date(scheduledDate);
    return Math.ceil((scheduled.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  }

  getEngineerInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('');
  }

  getAssignedBookingsCount(engineer: Engineer): number {
    return engineer.assignedBookings?.length || 0;
  }
}
