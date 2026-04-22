import React, { useState } from 'react';
import { Bell, Clock, CheckCircle2, Pill, Droplets, Syringe, ChevronLeft, ChevronRight } from 'lucide-react';
import { useMedicineContext } from '../context/MedicineContext';
import { format, addDays, isToday } from 'date-fns';

const getMedicineIcon = (type: string) => {
  switch (type) {
    case 'syrup': return <Droplets className="w-4 h-4" />;
    case 'injection': return <Syringe className="w-4 h-4" />;
    default: return <Pill className="w-4 h-4" />;
  }
};

const Reminders = () => {
  const { medicines, getRemindersForDate, toggleReminderLog, getTodayStats } = useMedicineContext();
  const [viewDate, setViewDate] = useState(new Date());
  const dateStr = format(viewDate, 'yyyy-MM-dd');
  const dayReminders = getRemindersForDate(viewDate);
  const isViewingToday = isToday(viewDate);

  const todayStats = getTodayStats();
  const activeMedicines = medicines.filter(m => m.active);

  const completed = dayReminders.filter(r => r.log?.completed).length;
  const total = dayReminders.length;

  const goToPrevDay = () => setViewDate(d => addDays(d, -1));
  const goToNextDay = () => setViewDate(d => addDays(d, 1));
  const goToToday = () => setViewDate(new Date());

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Reminders</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your medication reminders and track doses</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <button
                  onClick={goToPrevDay}
                  className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors text-gray-500 dark:text-gray-400"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="text-center min-w-[160px]">
                  <h2 className="font-semibold text-gray-900 dark:text-white">
                    {isViewingToday ? "Today's Schedule" : format(viewDate, 'MMMM d, yyyy')}
                  </h2>
                  <p className="text-xs text-gray-400 dark:text-gray-500">{format(viewDate, 'EEEE')}</p>
                </div>
                <button
                  onClick={goToNextDay}
                  className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors text-gray-500 dark:text-gray-400"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              {!isViewingToday && (
                <button
                  onClick={goToToday}
                  className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950 px-3 py-1.5 rounded-lg transition-colors"
                >
                  Today
                </button>
              )}
            </div>

            {dayReminders.length === 0 ? (
              <div className="text-center py-10">
                <Bell className="w-10 h-10 text-gray-200 dark:text-gray-700 mx-auto mb-3" />
                <p className="text-gray-500 dark:text-gray-400 font-medium">No doses scheduled</p>
                <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                  {activeMedicines.length === 0
                    ? 'Add a medicine and toggle it to start tracking'
                    : 'No medicines scheduled for this day'}
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {dayReminders.map(({ medicine, time, log }) => (
                  <div
                    key={`${medicine.id}-${time}`}
                    className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                      log?.completed
                        ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-100 dark:border-emerald-900/50'
                        : 'bg-gray-50 dark:bg-gray-800 border-gray-100 dark:border-gray-700 hover:border-gray-200 dark:hover:border-gray-600'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                        style={{ backgroundColor: `${medicine.color}20`, color: medicine.color }}
                      >
                        {getMedicineIcon(medicine.type)}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">{medicine.name}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-gray-500 dark:text-gray-400">{medicine.dosage}</span>
                          <span className="text-gray-300 dark:text-gray-600">•</span>
                          <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {time}
                          </span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => toggleReminderLog(medicine.id, dateStr, time)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                        log?.completed
                          ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-200 dark:hover:bg-emerald-900'
                          : 'bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-blue-300 dark:hover:border-blue-600 hover:text-blue-600 dark:hover:text-blue-400'
                      }`}
                    >
                      {log?.completed ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          Taken
                        </>
                      ) : (
                        <>
                          <Clock className="w-4 h-4" />
                          Mark taken
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {activeMedicines.length > 0 && (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
              <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Active Medicines</h2>
              <div className="space-y-2">
                {activeMedicines.map(medicine => (
                  <div key={medicine.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: `${medicine.color}20`, color: medicine.color }}
                      >
                        {getMedicineIcon(medicine.type)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{medicine.name}</p>
                        <p className="text-xs text-gray-400 dark:text-gray-500">{medicine.times.join(', ')} &bull; {medicine.frequency === 'alternate' ? 'Every 2 days' : medicine.frequency}</p>
                      </div>
                    </div>
                    <span
                      className="text-xs font-medium px-2.5 py-1 rounded-full"
                      style={{ backgroundColor: `${medicine.color}15`, color: medicine.color }}
                    >
                      {medicine.dosage}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
            <h2 className="font-semibold text-gray-900 dark:text-white mb-4">
              {isViewingToday ? "Today's Stats" : format(viewDate, 'MMM d') + ' Stats'}
            </h2>
            <div className="space-y-4">
              <div className="text-center py-3">
                <div className="text-4xl font-bold text-gray-900 dark:text-white">{completed}</div>
                <div className="text-sm text-gray-400 dark:text-gray-500 mt-1">of {total} doses taken</div>
                {total > 0 && (
                  <div className="mt-3">
                    <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2.5">
                      <div
                        className="bg-emerald-500 h-2.5 rounded-full transition-all duration-700"
                        style={{ width: `${Math.round((completed / total) * 100)}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1.5">
                      {Math.round((completed / total) * 100)}% complete
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-2 pt-2 border-t border-gray-50 dark:border-gray-800">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Completed</span>
                  <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{completed}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Remaining</span>
                  <span className="text-sm font-bold text-amber-500 dark:text-amber-400">{total - completed}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Total scheduled</span>
                  <span className="text-sm font-bold text-gray-700 dark:text-gray-300">{total}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Medicine Summary</h3>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500 dark:text-gray-400">Total medicines</span>
                <span className="text-sm font-bold text-gray-900 dark:text-gray-100">{medicines.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500 dark:text-gray-400">Tracked (active)</span>
                <span className="text-sm font-bold text-blue-600 dark:text-blue-400">{activeMedicines.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500 dark:text-gray-400">Not tracked</span>
                <span className="text-sm font-bold text-gray-400 dark:text-gray-500">{medicines.length - activeMedicines.length}</span>
              </div>
            </div>
          </div>

          {isViewingToday && todayStats.total > 0 && (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Daily Overview</h3>
              <div className="flex items-center gap-3">
                <div className="flex-1 text-center p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl">
                  <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{todayStats.completed}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">taken</p>
                </div>
                <div className="flex-1 text-center p-3 bg-amber-50 dark:bg-amber-950/40 rounded-xl">
                  <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{todayStats.pending}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">pending</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reminders;
