import React, { useState } from 'react';
import { TrendingUp, BarChart2, CheckCircle2, Pill, Flame } from 'lucide-react';
import { useMedicineContext } from '../context/MedicineContext';
import { format, subDays, eachDayOfInterval } from 'date-fns';

type Range = 7 | 14 | 30;

const Reports = () => {
  const { medicines, reminderLogs, getAdherenceRate, getCurrentStreak } = useMedicineContext();
  const [range, setRange] = useState<Range>(7);
  const adherenceRate = getAdherenceRate();
  const streak = getCurrentStreak();

  const days = eachDayOfInterval({ start: subDays(new Date(), range - 1), end: new Date() });

  const dailyStats = days.map(day => {
    const dayStr = format(day, 'yyyy-MM-dd');
    const dayLogs = reminderLogs.filter(r => r.scheduledDate === dayStr);
    const completed = dayLogs.filter(r => r.completed).length;
    return {
      label: range === 7 ? format(day, 'EEE') : format(day, 'M/d'),
      total: dayLogs.length,
      completed,
      rate: dayLogs.length > 0 ? Math.round((completed / dayLogs.length) * 100) : 0,
    };
  });

  const maxTotal = Math.max(...dailyStats.map(d => d.total), 1);

  const typeBreakdown = (['tablet', 'capsule', 'syrup', 'injection'] as const).map(type => ({
    type,
    count: medicines.filter(m => m.type === type).length,
    label: type.charAt(0).toUpperCase() + type.slice(1),
  })).filter(t => t.count > 0);

  const totalCompleted = reminderLogs.filter(r => r.completed).length;
  const totalLogged = reminderLogs.length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Reports</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Analyze your medication adherence</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950 flex items-center justify-center">
              <TrendingUp className="w-4.5 h-4.5 text-emerald-600 dark:text-emerald-400" style={{ width: 18, height: 18 }} />
            </div>
            <span className="text-sm text-gray-500 dark:text-gray-400">Adherence</span>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{adherenceRate}%</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Based on logged doses</p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950 flex items-center justify-center">
              <CheckCircle2 className="w-4.5 h-4.5 text-blue-600 dark:text-blue-400" style={{ width: 18, height: 18 }} />
            </div>
            <span className="text-sm text-gray-500 dark:text-gray-400">Completed</span>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{totalCompleted}</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">of {totalLogged} logged</p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 rounded-xl bg-sky-50 dark:bg-sky-950 flex items-center justify-center">
              <Pill className="w-4.5 h-4.5 text-sky-600 dark:text-sky-400" style={{ width: 18, height: 18 }} />
            </div>
            <span className="text-sm text-gray-500 dark:text-gray-400">Active</span>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{medicines.filter(m => m.active).length}</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">of {medicines.length} total</p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 rounded-xl bg-orange-50 dark:bg-orange-950 flex items-center justify-center">
              <Flame className="w-4.5 h-4.5 text-orange-500 dark:text-orange-400" style={{ width: 18, height: 18 }} />
            </div>
            <span className="text-sm text-gray-500 dark:text-gray-400">Streak</span>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{streak}</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{streak === 1 ? 'day' : 'days'} in a row</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950 flex items-center justify-center">
                <BarChart2 className="w-4.5 h-4.5 text-blue-600 dark:text-blue-400" style={{ width: 18, height: 18 }} />
              </div>
              <h2 className="font-semibold text-gray-900 dark:text-white">Daily Adherence</h2>
            </div>
            <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
              {([7, 14, 30] as Range[]).map(r => (
                <button
                  key={r}
                  onClick={() => setRange(r)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                    range === r
                      ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                  }`}
                >
                  {r}d
                </button>
              ))}
            </div>
          </div>
          {totalLogged === 0 ? (
            <div className="h-40 flex items-center justify-center">
              <p className="text-gray-400 dark:text-gray-500 text-sm">No data yet. Start tracking to see your progress.</p>
            </div>
          ) : (
            <div className="flex items-end gap-1 h-40 overflow-hidden">
              {dailyStats.map((day, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1 min-w-0">
                  <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">{day.rate > 0 ? `${day.rate}%` : ''}</span>
                  <div className="w-full relative" style={{ height: '80px' }}>
                    <div
                      className="absolute bottom-0 w-full bg-blue-100 dark:bg-blue-900/40 rounded-t-md transition-all"
                      style={{ height: `${day.total > 0 ? (day.total / maxTotal) * 100 : 0}%` }}
                    />
                    <div
                      className="absolute bottom-0 w-full bg-blue-500 dark:bg-blue-500 rounded-t-md transition-all"
                      style={{ height: `${day.total > 0 ? (day.completed / maxTotal) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-400 dark:text-gray-500 truncate w-full text-center">{day.label}</span>
                </div>
              ))}
            </div>
          )}
          <div className="flex gap-4 mt-3 pt-3 border-t border-gray-50 dark:border-gray-800">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm bg-blue-500" />
              <span className="text-xs text-gray-500 dark:text-gray-400">Completed</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm bg-blue-100 dark:bg-blue-900/40" />
              <span className="text-xs text-gray-500 dark:text-gray-400">Scheduled</span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950 flex items-center justify-center">
              <Pill className="w-4.5 h-4.5 text-emerald-600 dark:text-emerald-400" style={{ width: 18, height: 18 }} />
            </div>
            <h2 className="font-semibold text-gray-900 dark:text-white">Medicine Types</h2>
          </div>
          {medicines.length === 0 ? (
            <div className="h-40 flex items-center justify-center">
              <p className="text-gray-400 dark:text-gray-500 text-sm">No medicines added yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {typeBreakdown.map(({ type, count, label }) => (
                <div key={type} className="flex items-center gap-3">
                  <span className="text-sm text-gray-600 dark:text-gray-400 w-20">{label}</span>
                  <div className="flex-1 bg-gray-100 dark:bg-gray-700 rounded-full h-2.5">
                    <div
                      className="bg-emerald-500 h-2.5 rounded-full transition-all"
                      style={{ width: `${(count / medicines.length) * 100}%` }}
                    />
                  </div>
                  <span className="text-sm font-bold text-gray-700 dark:text-gray-300 w-5 text-right">{count}</span>
                </div>
              ))}
            </div>
          )}

          {medicines.length > 0 && (
            <div className="mt-5 pt-4 border-t border-gray-50 dark:border-gray-800">
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Per Medicine Adherence</h3>
              <div className="space-y-2">
                {medicines.map(medicine => {
                  const medicineLogs = reminderLogs.filter(r => r.medicineId === medicine.id);
                  const medicineCompleted = medicineLogs.filter(r => r.completed).length;
                  const medicineRate = medicineLogs.length > 0
                    ? Math.round((medicineCompleted / medicineLogs.length) * 100)
                    : null;
                  return (
                    <div key={medicine.id} className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: medicine.color }} />
                      <span className="text-xs text-gray-600 dark:text-gray-400 flex-1 truncate">{medicine.name}</span>
                      {medicineRate !== null ? (
                        <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">{medicineRate}%</span>
                      ) : (
                        <span className="text-xs text-gray-400 dark:text-gray-500">no data</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reports;
