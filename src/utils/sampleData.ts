import { format, subDays, addDays } from 'date-fns';
import { supabase } from '../lib/supabase';

interface SampleMedicine {
  name: string;
  dosage: string;
  type: 'tablet' | 'capsule' | 'syrup' | 'injection';
  times: string[];
  frequency: 'daily' | 'alternate' | 'weekly';
  notes: string;
  color: string;
  startDate: string;
  endDate: string | null;
  active: boolean;
}

function daysAgo(n: number): string {
  return format(subDays(new Date(), n), 'yyyy-MM-dd');
}

function daysFromNow(n: number): string {
  return format(addDays(new Date(), n), 'yyyy-MM-dd');
}

function getSampleMedicines(): SampleMedicine[] {
  return [
    {
      name: 'Metformin',
      dosage: '500mg',
      type: 'tablet',
      times: ['08:00 AM', '08:00 PM'],
      frequency: 'daily',
      notes: 'Take with meals to reduce stomach upset',
      color: '#3B82F6',
      startDate: daysAgo(60),
      endDate: null,
      active: true,
    },
    {
      name: 'Atorvastatin',
      dosage: '20mg',
      type: 'tablet',
      times: ['09:00 PM'],
      frequency: 'daily',
      notes: 'Take at bedtime for best effectiveness',
      color: '#F59E0B',
      startDate: daysAgo(45),
      endDate: null,
      active: true,
    },
    {
      name: 'Vitamin D3',
      dosage: '1000 IU',
      type: 'capsule',
      times: ['09:00 AM'],
      frequency: 'daily',
      notes: 'Take with breakfast for better absorption',
      color: '#10B981',
      startDate: daysAgo(30),
      endDate: null,
      active: true,
    },
    {
      name: 'Omega-3 Fish Oil',
      dosage: '1000mg',
      type: 'capsule',
      times: ['07:30 AM', '07:30 PM'],
      frequency: 'daily',
      notes: 'Supports heart and brain health',
      color: '#06B6D4',
      startDate: daysAgo(30),
      endDate: null,
      active: true,
    },
    {
      name: 'Amoxicillin',
      dosage: '500mg',
      type: 'capsule',
      times: ['08:00 AM', '02:00 PM', '08:00 PM'],
      frequency: 'daily',
      notes: 'Complete full course. Take with or without food.',
      color: '#EF4444',
      startDate: daysAgo(7),
      endDate: daysFromNow(3),
      active: true,
    },
    {
      name: 'Multivitamin',
      dosage: '1 tablet',
      type: 'tablet',
      times: ['08:30 AM'],
      frequency: 'daily',
      notes: 'General daily supplement',
      color: '#8B5CF6',
      startDate: daysAgo(90),
      endDate: null,
      active: true,
    },
    {
      name: 'Ibuprofen',
      dosage: '400mg',
      type: 'tablet',
      times: ['12:00 PM'],
      frequency: 'alternate',
      notes: 'Take with food. For joint pain management.',
      color: '#EC4899',
      startDate: daysAgo(14),
      endDate: daysFromNow(7),
      active: true,
    },
  ];
}

function shouldTakeOnDate(
  medicine: SampleMedicine,
  dateStr: string,
  medicineIndex: number
): boolean {
  const date = new Date(dateStr + 'T00:00:00');
  const start = new Date(medicine.startDate + 'T00:00:00');
  const end = medicine.endDate ? new Date(medicine.endDate + 'T00:00:00') : null;

  if (date < start) return false;
  if (end && date > end) return false;

  const daysDiff = Math.floor((date.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));

  if (medicine.frequency === 'daily') return true;
  if (medicine.frequency === 'alternate') return daysDiff % 2 === 0;
  if (medicine.frequency === 'weekly') return daysDiff % 7 === 0;

  return false;
}

function getAdherenceForDay(dateStr: string, dayIndex: number): boolean {
  const seed = dayIndex + parseInt(dateStr.replace(/-/g, '').slice(-4), 10);
  const pattern = [true, true, true, true, false, true, true, true, true, true];
  return pattern[seed % pattern.length];
}

export async function seedSampleData(userId: string): Promise<void> {
  const { data: existing } = await supabase
    .from('medicines')
    .select('id')
    .eq('user_id', userId)
    .limit(1);

  if (existing && existing.length > 0) return;

  const sampleMedicines = getSampleMedicines();

  const medicineInserts = sampleMedicines.map(m => ({
    name: m.name,
    dosage: m.dosage,
    type: m.type,
    times: m.times,
    frequency: m.frequency,
    notes: m.notes,
    color: m.color,
    start_date: m.startDate,
    end_date: m.endDate,
    active: m.active,
    user_id: userId,
  }));

  const { data: insertedMedicines, error: medError } = await supabase
    .from('medicines')
    .insert(medicineInserts)
    .select();

  if (medError || !insertedMedicines) return;

  const logInserts: {
    medicine_id: string;
    scheduled_date: string;
    scheduled_time: string;
    completed: boolean;
    completed_at: string | null;
  }[] = [];

  const today = new Date();

  for (let dayOffset = 29; dayOffset >= 1; dayOffset--) {
    const date = subDays(today, dayOffset);
    const dateStr = format(date, 'yyyy-MM-dd');

    insertedMedicines.forEach((med, medIndex) => {
      const sampleMed = sampleMedicines[medIndex];
      if (!shouldTakeOnDate(sampleMed, dateStr, medIndex)) return;

      sampleMed.times.forEach((time, timeIndex) => {
        const shouldComplete = getAdherenceForDay(dateStr, medIndex * 3 + timeIndex);
        logInserts.push({
          medicine_id: med.id,
          scheduled_date: dateStr,
          scheduled_time: time,
          completed: shouldComplete,
          completed_at: shouldComplete
            ? new Date(date.getFullYear(), date.getMonth(), date.getDate(), 8 + timeIndex, 15).toISOString()
            : null,
        });
      });
    });
  }

  const todayStr = format(today, 'yyyy-MM-dd');
  insertedMedicines.forEach((med, medIndex) => {
    const sampleMed = sampleMedicines[medIndex];
    if (!shouldTakeOnDate(sampleMed, todayStr, medIndex)) return;

    const currentHour = today.getHours();
    sampleMed.times.forEach((time, timeIndex) => {
      const timeHour = parseInt(time.split(':')[0], 10);
      const isPM = time.includes('PM') && timeHour !== 12;
      const hour24 = isPM ? timeHour + 12 : timeHour === 12 && time.includes('AM') ? 0 : timeHour;
      const isPast = hour24 < currentHour;

      if (isPast) {
        logInserts.push({
          medicine_id: med.id,
          scheduled_date: todayStr,
          scheduled_time: time,
          completed: true,
          completed_at: new Date(today.getFullYear(), today.getMonth(), today.getDate(), hour24, 5).toISOString(),
        });
      }
    });
  });

  if (logInserts.length > 0) {
    const chunkSize = 100;
    for (let i = 0; i < logInserts.length; i += chunkSize) {
      await supabase.from('reminder_logs').insert(logInserts.slice(i, i + chunkSize));
    }
  }
}
