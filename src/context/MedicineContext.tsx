import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { Medicine, ReminderLog } from '../types';
import { format, addDays, parseISO } from 'date-fns';
import { parseTime } from '../utils/timeUtils';
import { seedSampleData } from '../utils/sampleData';

interface MedicineContextType {
  medicines: Medicine[];
  reminderLogs: ReminderLog[];
  loading: boolean;
  addMedicine: (medicine: Omit<Medicine, 'id'>) => Promise<void>;
  updateMedicine: (medicine: Medicine) => Promise<void>;
  deleteMedicine: (id: string) => Promise<void>;
  toggleMedicineActive: (id: string) => Promise<void>;
  toggleReminderLog: (medicineId: string, date: string, time: string) => Promise<void>;
  getRemindersForDate: (date: Date) => Array<{ medicine: Medicine; time: string; log: ReminderLog | null }>;
  getTodayStats: () => { total: number; completed: number; pending: number };
  getAdherenceRate: () => number;
  getNextReminder: () => { medicine: Medicine; time: string } | null;
  getCurrentStreak: () => number;
}

const MedicineContext = createContext<MedicineContextType | undefined>(undefined);

function rowToMedicine(row: Record<string, unknown>): Medicine {
  return {
    id: row.id as string,
    name: row.name as string,
    dosage: row.dosage as string,
    type: row.type as Medicine['type'],
    times: row.times as string[],
    frequency: row.frequency as Medicine['frequency'],
    notes: (row.notes as string) || undefined,
    active: row.active as boolean,
    color: row.color as string,
    startDate: row.start_date as string,
    endDate: row.end_date as string | null,
    createdAt: row.created_at as string,
  };
}

function rowToReminderLog(row: Record<string, unknown>): ReminderLog {
  return {
    id: row.id as string,
    medicineId: row.medicine_id as string,
    scheduledDate: row.scheduled_date as string,
    scheduledTime: row.scheduled_time as string,
    completed: row.completed as boolean,
    completedAt: row.completed_at as string | null,
  };
}

function shouldTakeMedicineOnDate(medicine: Medicine, date: Date): boolean {
  const startDate = parseISO(medicine.startDate);
  const endDate = medicine.endDate ? parseISO(medicine.endDate) : null;

  const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const startOnly = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
  const endOnly = endDate ? new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate()) : null;

  if (dateOnly < startOnly) return false;
  if (endOnly && dateOnly > endOnly) return false;

  const daysDiff = Math.floor((dateOnly.getTime() - startOnly.getTime()) / (1000 * 60 * 60 * 24));

  if (medicine.frequency === 'daily') return true;
  if (medicine.frequency === 'alternate') return daysDiff % 2 === 0;
  if (medicine.frequency === 'weekly') return daysDiff % 7 === 0;

  return false;
}

export function MedicineProvider({ children, userId }: { children: React.ReactNode; userId: string }) {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [reminderLogs, setReminderLogs] = useState<ReminderLog[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMedicines = useCallback(async () => {
    const { data, error } = await supabase
      .from('medicines')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setMedicines(data.map(rowToMedicine));
    }
  }, [userId]);

  const fetchReminderLogs = useCallback(async () => {
    const thirtyDaysAgo = format(addDays(new Date(), -30), 'yyyy-MM-dd');
    const thirtyDaysAhead = format(addDays(new Date(), 30), 'yyyy-MM-dd');

    const { data, error } = await supabase
      .from('reminder_logs')
      .select('*, medicines!inner(user_id)')
      .eq('medicines.user_id', userId)
      .gte('scheduled_date', thirtyDaysAgo)
      .lte('scheduled_date', thirtyDaysAhead);

    if (!error && data) {
      setReminderLogs(data.map(rowToReminderLog));
    }
  }, [userId]);

  useEffect(() => {
    setMedicines([]);
    setReminderLogs([]);
    const load = async () => {
      setLoading(true);
      await seedSampleData(userId);
      await Promise.all([fetchMedicines(), fetchReminderLogs()]);
      setLoading(false);
    };
    load();
  }, [fetchMedicines, fetchReminderLogs, userId]);

  const addMedicine = async (medicine: Omit<Medicine, 'id'>) => {
    const { data, error } = await supabase
      .from('medicines')
      .insert({
        name: medicine.name,
        dosage: medicine.dosage,
        type: medicine.type,
        times: medicine.times,
        frequency: medicine.frequency,
        notes: medicine.notes || '',
        color: medicine.color,
        start_date: medicine.startDate,
        end_date: medicine.endDate,
        active: medicine.active,
        user_id: userId,
      })
      .select()
      .single();

    if (!error && data) {
      setMedicines(prev => [rowToMedicine(data as Record<string, unknown>), ...prev]);
    }
  };

  const updateMedicine = async (medicine: Medicine) => {
    const { data, error } = await supabase
      .from('medicines')
      .update({
        name: medicine.name,
        dosage: medicine.dosage,
        type: medicine.type,
        times: medicine.times,
        frequency: medicine.frequency,
        notes: medicine.notes || '',
        color: medicine.color,
        start_date: medicine.startDate,
        end_date: medicine.endDate,
        active: medicine.active,
      })
      .eq('id', medicine.id)
      .select()
      .single();

    if (!error && data) {
      setMedicines(prev => prev.map(m => m.id === medicine.id ? rowToMedicine(data as Record<string, unknown>) : m));
    }
  };

  const deleteMedicine = async (id: string) => {
    const { error } = await supabase.from('medicines').delete().eq('id', id);
    if (!error) {
      setMedicines(prev => prev.filter(m => m.id !== id));
      setReminderLogs(prev => prev.filter(r => r.medicineId !== id));
    }
  };

  const toggleMedicineActive = async (id: string) => {
    const medicine = medicines.find(m => m.id === id);
    if (!medicine) return;

    const newActive = !medicine.active;
    const { error } = await supabase
      .from('medicines')
      .update({ active: newActive })
      .eq('id', id);

    if (!error) {
      setMedicines(prev => prev.map(m => m.id === id ? { ...m, active: newActive } : m));
    }
  };

  const toggleReminderLog = async (medicineId: string, date: string, time: string) => {
    const existing = reminderLogs.find(
      r => r.medicineId === medicineId && r.scheduledDate === date && r.scheduledTime === time
    );

    if (existing) {
      const newCompleted = !existing.completed;
      const { error } = await supabase
        .from('reminder_logs')
        .update({
          completed: newCompleted,
          completed_at: newCompleted ? new Date().toISOString() : null,
        })
        .eq('id', existing.id);

      if (!error) {
        setReminderLogs(prev =>
          prev.map(r =>
            r.id === existing.id
              ? { ...r, completed: newCompleted, completedAt: newCompleted ? new Date().toISOString() : null }
              : r
          )
        );
      }
    } else {
      const { data, error } = await supabase
        .from('reminder_logs')
        .insert({
          medicine_id: medicineId,
          scheduled_date: date,
          scheduled_time: time,
          completed: true,
          completed_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (!error && data) {
        setReminderLogs(prev => [...prev, rowToReminderLog(data as Record<string, unknown>)]);
      }
    }
  };

  const getRemindersForDate = useCallback((date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    const result: Array<{ medicine: Medicine; time: string; log: ReminderLog | null }> = [];

    for (const medicine of medicines) {
      if (!medicine.active) continue;
      if (!shouldTakeMedicineOnDate(medicine, date)) continue;

      for (const time of medicine.times) {
        const log = reminderLogs.find(
          r => r.medicineId === medicine.id && r.scheduledDate === dateStr && r.scheduledTime === time
        ) || null;
        result.push({ medicine, time, log });
      }
    }

    result.sort((a, b) => parseTime(a.time) - parseTime(b.time));
    return result;
  }, [medicines, reminderLogs]);

  const getTodayStats = useCallback(() => {
    const today = new Date();
    const reminders = getRemindersForDate(today);
    const completed = reminders.filter(r => r.log?.completed).length;
    return { total: reminders.length, completed, pending: reminders.length - completed };
  }, [getRemindersForDate]);

  const getAdherenceRate = useCallback(() => {
    if (reminderLogs.length === 0) return 0;
    const completed = reminderLogs.filter(r => r.completed).length;
    return Math.round((completed / reminderLogs.length) * 100);
  }, [reminderLogs]);

  const getNextReminder = useCallback((): { medicine: Medicine; time: string } | null => {
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const todayReminders = getRemindersForDate(now).filter(r => {
      if (r.log?.completed) return false;
      return parseTime(r.time) > currentMinutes;
    });

    if (todayReminders.length === 0) return null;
    return todayReminders[0];
  }, [getRemindersForDate]);

  const getCurrentStreak = useCallback((): number => {
    let streak = 0;
    let checkDate = new Date();

    for (let i = 0; i < 60; i++) {
      const dateStr = format(checkDate, 'yyyy-MM-dd');
      const dayReminders = getRemindersForDate(checkDate);

      if (dayReminders.length === 0) {
        checkDate = addDays(checkDate, -1);
        continue;
      }

      const allCompleted = dayReminders.every(r => {
        const log = reminderLogs.find(
          l => l.scheduledDate === dateStr && l.scheduledTime === r.time && l.medicineId === r.medicine.id
        );
        return log?.completed;
      });

      if (!allCompleted) break;
      streak++;
      checkDate = addDays(checkDate, -1);
    }

    return streak;
  }, [getRemindersForDate, reminderLogs]);

  return (
    <MedicineContext.Provider value={{
      medicines,
      reminderLogs,
      loading,
      addMedicine,
      updateMedicine,
      deleteMedicine,
      toggleMedicineActive,
      toggleReminderLog,
      getRemindersForDate,
      getTodayStats,
      getAdherenceRate,
      getNextReminder,
      getCurrentStreak,
    }}>
      {children}
    </MedicineContext.Provider>
  );
}

export function useMedicineContext() {
  const context = useContext(MedicineContext);
  if (!context) throw new Error('useMedicineContext must be used within MedicineProvider');
  return context;
}
