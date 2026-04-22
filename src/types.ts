export interface Medicine {
  id: string;
  name: string;
  dosage: string;
  type: 'tablet' | 'capsule' | 'syrup' | 'injection';
  times: string[];
  frequency: 'daily' | 'alternate' | 'weekly';
  notes?: string;
  active: boolean;
  color: string;
  startDate: string;
  endDate: string | null;
  createdAt?: string;
}

export interface ReminderLog {
  id: string;
  medicineId: string;
  scheduledDate: string;
  scheduledTime: string;
  completed: boolean;
  completedAt: string | null;
}
