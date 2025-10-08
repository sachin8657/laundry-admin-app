import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BookingService } from '../../services/booking.service';
import { EngineerService } from '../../services/engineer.service';
import { Booking } from '../../models/booking.model';
import { Engineer } from '../../models/engineer.model';

interface ReportMetrics {
  totalBookings: number;
  completedBookings: number;
  pendingBookings: number;
  assignedBookings: number;
  totalRevenue: number;
  averageCompletionTime: number;
  customerSatisfaction: number;
  engineerUtilization: number;
}

interface ServiceTypeReport {
  name: string;
  count: number;
  percentage: number;
  revenue: number;
  averageTime: number;
}

interface EngineerPerformance {
  engineer: Engineer;
  completedJobs: number;
  averageRating: number;
  utilization: number;
  revenue: number;
}

interface DailyReport {
  date: string;
  bookings: number;
  completed: number;
  revenue: number;
}

@Component({
  selector: 'app-reports',
  imports: [CommonModule, FormsModule],
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.scss'
})
export class ReportsComponent implements OnInit {
  
  // Data
  bookings: Booking[] = [];
  engineers: Engineer[] = [];
  
  // Report data
  metrics: ReportMetrics = {
    totalBookings: 0,
    completedBookings: 0,
    pendingBookings: 0,
    assignedBookings: 0,
    totalRevenue: 0,
    averageCompletionTime: 2.5,
    customerSatisfaction: 4.7,
    engineerUtilization: 85
  };
  
  serviceTypeReports: ServiceTypeReport[] = [];
  engineerPerformance: EngineerPerformance[] = [];
  dailyReports: DailyReport[] = [];
  
  // Filters
  selectedTimeRange: string = '30days';
  selectedMetric: string = 'revenue';
  
  // UI State
  selectedTab: string = 'overview';

  constructor(
    private bookingService: BookingService,
    private engineerService: EngineerService
  ) {}

  ngOnInit() {
    this.loadData();
    this.calculateMetrics();
    this.generateReports();
  }

  loadData() {
    this.bookings = this.bookingService.getBookings();
    this.engineers = this.engineerService.getEngineers();
  }

  calculateMetrics() {
    const filteredBookings = this.getFilteredBookings();
    
    this.metrics.totalBookings = filteredBookings.length;
    this.metrics.completedBookings = filteredBookings.filter(b => b.status === 'completed').length;
    this.metrics.pendingBookings = filteredBookings.filter(b => b.status === 'pending').length;
    this.metrics.assignedBookings = filteredBookings.filter(b => b.status === 'assigned').length;
    
    // Mock revenue calculation ($35 average per completed booking)
    this.metrics.totalRevenue = this.metrics.completedBookings * 35;
    
    // Calculate engineer utilization
    const activeEngineers = this.engineers.filter(e => e.isAvailable).length;
    const totalEngineers = this.engineers.length;
    this.metrics.engineerUtilization = totalEngineers > 0 ? Math.round((activeEngineers / totalEngineers) * 100) : 0;
  }

  generateReports() {
    this.generateServiceTypeReports();
    this.generateEngineerPerformance();
    this.generateDailyReports();
  }

  generateServiceTypeReports() {
    const serviceTypes = new Map<string, ServiceTypeReport>();
    const filteredBookings = this.getFilteredBookings();
    
    filteredBookings.forEach(booking => {
      const type = booking.serviceType;
      if (!serviceTypes.has(type)) {
        serviceTypes.set(type, {
          name: type,
          count: 0,
          percentage: 0,
          revenue: 0,
          averageTime: this.getAverageTimeForService(type)
        });
      }
      
      const report = serviceTypes.get(type)!;
      report.count++;
      if (booking.status === 'completed') {
        report.revenue += 35; // Mock revenue per service
      }
    });

    // Calculate percentages
    const total = filteredBookings.length;
    serviceTypes.forEach(report => {
      report.percentage = total > 0 ? Math.round((report.count / total) * 100) : 0;
    });

    this.serviceTypeReports = Array.from(serviceTypes.values())
      .sort((a, b) => b.count - a.count);
  }

  generateEngineerPerformance() {
    this.engineerPerformance = this.engineers.map(engineer => {
      const engineerBookings = this.bookings.filter(b => b.engineerId === engineer.id);
      const completedJobs = engineerBookings.filter(b => b.status === 'completed').length;
      
      return {
        engineer,
        completedJobs,
        averageRating: this.getMockRating(engineer.name),
        utilization: this.calculateEngineerUtilization(engineer),
        revenue: completedJobs * 35
      };
    }).sort((a, b) => b.completedJobs - a.completedJobs);
  }

  generateDailyReports() {
    const last7Days = this.getLast7Days();
    
    this.dailyReports = last7Days.map(date => {
      const dayBookings = this.bookings.filter(b => 
        b.scheduledDate === date || b.assignedDate === date
      );
      const completed = dayBookings.filter(b => b.status === 'completed').length;
      
      return {
        date,
        bookings: dayBookings.length,
        completed,
        revenue: completed * 35
      };
    });
  }

  // Helper methods
  getFilteredBookings(): Booking[] {
    const now = new Date();
    const filterDate = new Date();
    
    switch (this.selectedTimeRange) {
      case '7days':
        filterDate.setDate(now.getDate() - 7);
        break;
      case '30days':
        filterDate.setDate(now.getDate() - 30);
        break;
      case '90days':
        filterDate.setDate(now.getDate() - 90);
        break;
      default:
        return this.bookings;
    }
    
    return this.bookings.filter(booking => {
      const bookingDate = new Date(booking.scheduledDate);
      return bookingDate >= filterDate;
    });
  }

  getAverageTimeForService(serviceType: string): number {
    const serviceTimes: { [key: string]: number } = {
      'Wash & Fold': 2.0,
      'Dry Cleaning': 3.5,
      'Wash & Press': 2.5,
      'Express Cleaning': 1.5,
      'Delicate Care': 4.0
    };
    return serviceTimes[serviceType] || 2.5;
  }

  getMockRating(engineerName: string): number {
    // Generate consistent mock ratings based on name
    const hash = engineerName.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
    return Number((4.0 + (hash % 10) / 10).toFixed(1));
  }

  calculateEngineerUtilization(engineer: Engineer): number {
    const assignments = engineer.assignedBookings?.length || 0;
    const maxCapacity = 5; // Assume max 5 assignments per engineer
    return Math.min(Math.round((assignments / maxCapacity) * 100), 100);
  }

  getLast7Days(): string[] {
    const days: string[] = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      days.push(date.toISOString().split('T')[0]);
    }
    return days;
  }

  getEngineerInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('');
  }

  // Tab management
  selectTab(tab: string) {
    this.selectedTab = tab;
  }

  // Filter management
  onTimeRangeChange() {
    this.calculateMetrics();
    this.generateReports();
  }

  // Export functionality
  exportReport(format: string) {
    const reportData = {
      metrics: this.metrics,
      serviceTypes: this.serviceTypeReports,
      engineers: this.engineerPerformance,
      dailyData: this.dailyReports,
      generatedAt: new Date().toISOString()
    };

    if (format === 'json') {
      const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
      this.downloadFile(blob, 'laundry-report.json');
    } else if (format === 'csv') {
      const csv = this.convertToCSV(reportData);
      const blob = new Blob([csv], { type: 'text/csv' });
      this.downloadFile(blob, 'laundry-report.csv');
    }
  }

  private downloadFile(blob: Blob, filename: string) {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  private convertToCSV(data: any): string {
    const headers = ['Metric', 'Value'];
    const rows = [
      ['Total Bookings', data.metrics.totalBookings],
      ['Completed Bookings', data.metrics.completedBookings],
      ['Total Revenue', `$${data.metrics.totalRevenue}`],
      ['Engineer Utilization', `${data.metrics.engineerUtilization}%`]
    ];

    const csvContent = [headers, ...rows]
      .map(row => row.join(','))
      .join('\n');

    return csvContent;
  }

  // Getters for template
  get completionRate(): number {
    return this.metrics.totalBookings > 0 
      ? Math.round((this.metrics.completedBookings / this.metrics.totalBookings) * 100) 
      : 0;
  }

  get pendingRate(): number {
    return this.metrics.totalBookings > 0 
      ? Math.round((this.metrics.pendingBookings / this.metrics.totalBookings) * 100) 
      : 0;
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'completed': return 'status-completed';
      case 'assigned': return 'status-assigned';
      case 'pending': return 'status-pending';
      default: return '';
    }
  }

  getPerformanceClass(value: number, threshold: number = 50): string {
    if (value >= threshold * 1.5) return 'performance-excellent';
    if (value >= threshold) return 'performance-good';
    if (value >= threshold * 0.5) return 'performance-fair';
    return 'performance-poor';
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
  }
}
