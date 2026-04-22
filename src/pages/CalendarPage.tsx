import React from 'react';
import Calendar from '../components/Calendar';
import { CalendarClock, CheckCircle2, Clock } from 'lucide-react';
import { useMedicineContext } from '../context/MedicineContext';
import { format } from 'date-fns';

const CalendarPage = () => {
  const { getRemindersForDate, reminderLogs } = useMedicineContext();
  const today = new Date();
  const todayReminders = getRemindersForDate(today);

  const completedThisMonth = reminderLogs.filter(r => {
    const date = new Date(r.scheduledDate);
    return r.completed &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();
  }).length;

  const totalThisMonth = reminderLogs.filter(r => {
    const date = new Date(r.scheduledDate);
    return date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();
  }).length;

  const missedThisMonth = totalThisMonth - completedThisMonth;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Calendar</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">View and manage your medication schedule</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <Calendar />
        </div>

        <div className="space-y-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950 flex items-center justify-center">
                <CalendarClock className="w-4.5 h-4.5 text-blue-600 dark:text-blue-400" style={{ width: 18, height: 18 }} />
              </div>
              <h2 className="font-semibold text-gray-900 dark:text-white">Today's Schedule</h2>
            </div>
            {todayReminders.length === 0 ? (
              <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-4">No doses scheduled today</p>
            ) : (
              <div className="space-y-2">
                {todayReminders.map(({ medicine, time, log }) => (
                  <div
                    key={`${medicine.id}-${time}`}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-gray-50 dark:bg-gray-800"
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: medicine.color }}
                      />
                      <div>
                        <p className="text-sm font-medium text-gray-800 dark:text-gray-200 leading-tight">{medicine.name}</p>
                        <p className="text-xs text-gray-400 dark:text-gray-500">{time}</p>
                      </div>
                    </div>
                    {log?.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    ) : (
                      <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
              {format(today, 'MMMM')} Overview
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600 dark:text-gray-400">Logged doses</span>
                <span className="text-sm font-bold text-gray-900 dark:text-gray-100">{totalThisMonth}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600 dark:text-gray-400">Completed</span>
                <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{completedThisMonth}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600 dark:text-gray-400">Missed</span>
                <span className="text-sm font-bold text-red-500 dark:text-red-400">{missedThisMonth}</span>
              </div>
              {totalThisMonth > 0 && (
                <div className="pt-2">
                  <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-emerald-500 h-2 rounded-full transition-all"
                      style={{ width: `${Math.round((completedThisMonth / totalThisMonth) * 100)}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                    {Math.round((completedThisMonth / totalThisMonth) * 100)}% adherence
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarPage;
