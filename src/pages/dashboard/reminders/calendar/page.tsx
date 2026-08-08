import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { listReminderCycles } from '@/lib/dataClient';
import type { VehicleReminderCycle } from '@/types';
import StatusBadge from '@/components/feature/StatusBadge';

export default function ReminderCalendar() {
  const { user } = useAuth();
  const [cycles, setCycles] = useState<VehicleReminderCycle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  const garageId = user?.garageId || '';

  useEffect(() => { if (garageId) loadData(); }, [garageId]);

  async function loadData() {
    setLoading(true);
    try {
      const data = await listReminderCycles(garageId);
      setCycles(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay();

  function prevMonth() {
    if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear(currentYear - 1); }
    else setCurrentMonth(currentMonth - 1);
  }
  function nextMonth() {
    if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear(currentYear + 1); }
    else setCurrentMonth(currentMonth + 1);
  }

  function getRemindersForDay(day: number): VehicleReminderCycle[] {
    return cycles.filter(c => {
      if (!c.targetDate) return false;
      const d = new Date(c.targetDate);
      return d.getDate() === day && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });
  }

  if (loading) return <CalendarShell prevMonth={prevMonth} nextMonth={nextMonth} monthNames={monthNames} currentMonth={currentMonth} currentYear={currentYear}><p className="text-sm text-foreground-500 text-center py-8">Loading...</p></CalendarShell>;
  if (error) return <CalendarShell prevMonth={prevMonth} nextMonth={nextMonth} monthNames={monthNames} currentMonth={currentMonth} currentYear={currentYear}><p className="text-sm text-red-600 text-center py-8">{error}</p></CalendarShell>;

  const days: React.ReactNode[] = [];
  for (let i = 0; i < firstDayOfWeek; i++) days.push(<div key={`empty-${i}`} className="h-24" />);
  for (let day = 1; day <= daysInMonth; day++) {
    const reminders = getRemindersForDay(day);
    const isToday = day === new Date().getDate() && currentMonth === new Date().getMonth() && currentYear === new Date().getFullYear();
    days.push(
      <div key={day} className={`h-24 border border-background-200 rounded-md p-1.5 overflow-hidden ${isToday ? 'ring-2 ring-primary-300' : ''}`}>
        <p className="text-xs font-semibold text-foreground-700">{day}</p>
        <div className="space-y-0.5 mt-0.5">
          {reminders.slice(0, 3).map(r => (
            <div key={r.id} className="text-[10px] leading-tight px-1 py-0.5 rounded truncate" style={{ backgroundColor: r.reminderType === 'mot' ? '#fef3c7' : '#dbeafe' }}>
              {r.reminderType.toUpperCase()} — {r.vehicleRegistration || '?'}
            </div>
          ))}
          {reminders.length > 3 && <p className="text-[10px] text-foreground-400">+{reminders.length - 3} more</p>}
        </div>
      </div>
    );
  }

  return (
    <CalendarShell prevMonth={prevMonth} nextMonth={nextMonth} monthNames={monthNames} currentMonth={currentMonth} currentYear={currentYear}>
      <div className="grid grid-cols-7 gap-1 mb-1">
        {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => (
          <div key={d} className="text-center text-[11px] font-semibold text-foreground-500 uppercase py-1">{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">{days}</div>
    </CalendarShell>
  );
}

function CalendarShell({ children, prevMonth, nextMonth, monthNames, currentMonth, currentYear }: any) {
  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-foreground-950 font-heading">Reminder Calendar</h1>
          <p className="text-sm text-foreground-500 mt-0.5">Upcoming MOT and service dates</p>
        </div>
        <Link to="/dashboard/reminders" className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold bg-background-100 text-foreground-700 hover:bg-background-200 rounded-md transition-colors whitespace-nowrap">
          <i className="ri-arrow-left-line" aria-hidden="true"></i> Back to List
        </Link>
      </div>

      <div className="bg-background-50 border border-background-200 rounded-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <button onClick={prevMonth} className="w-8 h-8 flex items-center justify-center rounded hover:bg-background-100 transition-colors">
            <i className="ri-arrow-left-s-line text-lg text-foreground-600"></i>
          </button>
          <h2 className="text-lg font-bold text-foreground-900 font-heading">{monthNames[currentMonth]} {currentYear}</h2>
          <button onClick={nextMonth} className="w-8 h-8 flex items-center justify-center rounded hover:bg-background-100 transition-colors">
            <i className="ri-arrow-right-s-line text-lg text-foreground-600"></i>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}