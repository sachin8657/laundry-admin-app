export interface Engineer {
  id: string;
  name: string;
  email: string;
  phone: string;
  specialties: string[];
  isAvailable: boolean;
  assignedBookings: string[]; // Array of booking IDs
  joinedDate: string;
}
