import React from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isToday, getDay, isSameMonth } from 'date-fns';
import { ChevronLeft, ChevronRight, CheckCircle2, Clock } from 'lucide-react';
import { useMedicineContext } from '../context/MedicineContext';

const Calendar: React.FC = () => {
  const [currentDate, setCurrentDate] = React.useState(new Date());
  const { getRemindersForDate, toggleReminderLog } = useMedicineContext();
  const today = new Date();

  const days = eachDayOfInterval({
    start: startOfMonth(currentDate),
    end: endOfMonth(currentDate),
  });

  const firstDayOfWeek = getDay(startOfMonth(currentDate));
  const isCurrentMonth = isSameMonth(currentDate, today);

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date(today.getFullYear(), today.getMonth(), 1));
  };

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
          {format(currentDate, 'MMMM yyyy')}
        </h2>
        <div className="flex items-center gap-1">
          {!isCurrentMonth && (
            <button
              onClick={goToToday}
              className="px-3 py-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950 rounded-lg transition-colors mr-1"
            >
              Today
            </button>
          )}
          <button
            onClick={previousMonth}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={nextMonth}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div key={day} className="text-center text-xs font-semibold text-gray-400 dark:text-gray-500 py-2 uppercase tracking-wide">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: firstDayOfWeek }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}

        {days.map((day) => {
          const reminders = getRemindersForDate(day);
          const hasReminders = reminders.length > 0;
          const allCompleted = hasReminders && reminders.every(r => r.log?.completed);
          const hasIncomplete = reminders.some(r => !r.log?.completed);
          const isCurrentDay = isToday(day);

          return (
            <div
              key={day.toString()}
              className={`min-h-[80px] p-1.5 rounded-xl relative transition-colors ${
                isCurrentDay
                  ? 'bg-blue-50 dark:bg-blue-950/50 ring-2 ring-blue-200 dark:ring-blue-800'
                  : hasReminders
                  ? 'bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800'
                  : 'hover:bg-gray-50 dark:hover:bg-gray-800/30'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span
                  className={`inline-flex w-6 h-6 items-center justify-center rounded-full text-xs font-semibold ${
                    isCurrentDay
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-700 dark:text-gray-300'
                  }`}
                >
                  {format(day, 'd')}
                </span>
                {hasIncomplete && (
                  <div className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                )}
                {allCompleted && hasReminders && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                )}
              </div>

              {hasReminders && (
                <div className="space-y-0.5">
                  {reminders.slice(0, 3).map(({ medicine, time, log }) => (
                    <button
                      key={`${medicine.id}-${time}`}
                      onClick={() => toggleReminderLog(medicine.id, format(day, 'yyyy-MM-dd'), time)}
                      className="w-full text-left"
                      title={`${medicine.name} ${time} - ${log?.completed ? 'Taken (click to undo)' : 'Click to mark taken'}`}
                    >
                      <div
                        className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-xs transition-all hover:scale-105 ${
                          log?.completed ? 'opacity-60' : ''
                        }`}
                        style={{ backgroundColor: `${medicine.color}25` }}
                      >
                        <span style={{ color: medicine.color }}>
                          {log?.completed ? (
                            <CheckCircle2 className="w-2.5 h-2.5" />
                          ) : (
                            <Clock className="w-2.5 h-2.5" />
                          )}
                        </span>
                        <span className="truncate font-medium" style={{ color: medicine.color, fontSize: '10px' }}>
                          {medicine.name.split(' ')[0]} {time}
                        </span>
                      </div>
                    </button>
                  ))}
                  {reminders.length > 3 && (
                    <div className="text-center text-gray-400 dark:text-gray-500" style={{ fontSize: '10px' }}>
                      +{reminders.length - 3} more
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Calendar;
