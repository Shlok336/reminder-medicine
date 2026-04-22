import React, { useState, useEffect } from 'react';
import { Clock as ClockIcon, Bell, CheckCircle, AlertCircle } from 'lucide-react';
import { useMedicineContext } from '../context/MedicineContext';
import { format, formatDistanceToNow } from 'date-fns';

const Clock: React.FC = () => {
  const [time, setTime] = useState(new Date());
  const { getNextReminder, getTodayStats } = useMedicineContext();
  const nextReminder = getNextReminder();
  const stats = getTodayStats();

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const getNextReminderDistance = (reminderTime: string): string => {
    const match = reminderTime.match(/(\d+):(\d+)\s*(AM|PM)/i);
    if (!match) return '';
    let hours = parseInt(match[1]);
    const minutes = parseInt(match[2]);
    const period = match[3].toUpperCase();
    if (period === 'PM' && hours !== 12) hours += 12;
    if (period === 'AM' && hours === 12) hours = 0;
    const reminderDate = new Date();
    reminderDate.setHours(hours, minutes, 0, 0);
    if (reminderDate < new Date()) return 'now';
    return formatDistanceToNow(reminderDate, { addSuffix: true });
  };

  const completionPct = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm p-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-200 dark:shadow-blue-900/40 shrink-0">
            <ClockIcon className="w-7 h-7 text-white" />
          </div>
          <div>
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white font-mono tracking-tight leading-none">
              {format(time, 'hh:mm')}
              <span className="text-2xl text-gray-400 dark:text-gray-500 ml-1">{format(time, 'a')}</span>
            </h2>
            <p className="text-gray-500 dark:text-gray-400 mt-0.5">
              {format(time, 'EEEE, MMMM d, yyyy')}
            </p>
          </div>
        </div>

        <div className="flex gap-3 w-full sm:w-auto">
          {stats.total > 0 && (
            <div className="flex-1 sm:flex-initial bg-gray-50 dark:bg-gray-800 rounded-xl p-4 min-w-[140px]">
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Today's Progress</p>
              <div className="flex items-baseline gap-1 mb-2">
                <span className="text-2xl font-bold text-gray-900 dark:text-white">{stats.completed}</span>
                <span className="text-gray-400 dark:text-gray-500">/ {stats.total}</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                <div
                  className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500"
                  style={{ width: `${completionPct}%` }}
                />
              </div>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{completionPct}% complete</p>
            </div>
          )}

          {nextReminder ? (
            <div className="flex-1 sm:flex-initial bg-amber-50 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-900/50 rounded-xl p-4 min-w-[160px]">
              <div className="flex items-center gap-2 mb-1">
                <Bell className="w-4 h-4 text-amber-600 dark:text-amber-500" />
                <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wide">Next Dose</p>
              </div>
              <p className="font-semibold text-gray-900 dark:text-white text-sm leading-tight">{nextReminder.medicine.name}</p>
              <p className="text-amber-600 dark:text-amber-400 text-sm font-medium">{nextReminder.time}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{getNextReminderDistance(nextReminder.time)}</p>
            </div>
          ) : stats.total > 0 ? (
            <div className="flex-1 sm:flex-initial bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/50 rounded-xl p-4 min-w-[140px] flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">All done!</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">No more doses today</p>
              </div>
            </div>
          ) : (
            <div className="flex-1 sm:flex-initial bg-gray-50 dark:bg-gray-800 rounded-xl p-4 min-w-[140px] flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-gray-400 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-gray-600 dark:text-gray-300">No medicines</p>
                <p className="text-xs text-gray-400 dark:text-gray-500">Add a medicine to track</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Clock;
