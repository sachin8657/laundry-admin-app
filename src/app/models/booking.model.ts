export interface Booking {
  id: string;
  customerName: string;
  serviceType: string;
  scheduledDate: string;
  status: 'pending' | 'assigned' | 'completed';
  engineerId?: string;
  assignedDate?: string;
  notes?: string;
  createdDate?: string;
  completedDate?: string;
}
