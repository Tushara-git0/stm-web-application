import React, { useState } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  Layers,
  Sparkles
} from 'lucide-react';
import { Task, Project } from '../types';

interface CalendarViewProps {
  tasks: Task[];
  projects: Project[];
  onSelectTask: (task: Task) => void;
}

export default function CalendarView({ tasks, projects, onSelectTask }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Helper to find days in month
  const getDaysInMonth = (y: number, m: number) => {
    return new Date(y, m + 1, 0).getDate();
  };

  // Helper to find starting weekday index (0 for Sunday, 1 for Monday...)
  const getFirstDayOfMonth = (y: number, m: number) => {
    return new Date(y, m, 1).getDay();
  };

  const daysInMonth = getDaysInMonth(year, month);
  const firstDayIndex = getFirstDayOfMonth(year, month);

  const prevMonthDays = getDaysInMonth(year, month - 1);

  const daysGrid = [];

  // Add padding days from previous month
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    daysGrid.push({
      day: prevMonthDays - i,
      isCurrentMonth: false,
      dateString: `${month === 0 ? year - 1 : year}-${String(month === 0 ? 12 : month).padStart(2, '0')}-${String(prevMonthDays - i).padStart(2, '0')}`
    });
  }

  // Add current month's days
  for (let d = 1; d <= daysInMonth; d++) {
    daysGrid.push({
      day: d,
      isCurrentMonth: true,
      dateString: `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    });
  }

  // Add padding days from next month to fill grid
  const totalCells = 42; // 6 rows * 7 days
  const remainingCells = totalCells - daysGrid.length;
  for (let d = 1; d <= remainingCells; d++) {
    daysGrid.push({
      day: d,
      isCurrentMonth: false,
      dateString: `${month === 11 ? year + 1 : year}-${String(month === 11 ? 1 : month + 2).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    });
  }

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Status colors helper
  const getTaskDotColor = (status: string) => {
    if (status === 'completed') return 'bg-emerald-500';
    if (status === 'in_progress') return 'bg-blue-500';
    return 'bg-slate-400';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 font-sans">Calendar Schedule</h1>
          <p className="text-sm text-slate-500 font-sans">Visual timeline showing task due dates and deliverables.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handlePrevMonth}
            className="p-2 border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors text-slate-600"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm font-semibold text-slate-800 min-w-[120px] text-center">
            {monthNames[month]} {year}
          </span>
          <button 
            onClick={handleNextMonth}
            className="p-2 border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors text-slate-600"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Calendar Grid card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xxs overflow-hidden">
        {/* Days of week header */}
        <div className="grid grid-cols-7 bg-slate-50 border-b border-slate-200 text-center text-xs font-semibold text-slate-500 py-3">
          <div>Sun</div>
          <div>Mon</div>
          <div>Tue</div>
          <div>Wed</div>
          <div>Thu</div>
          <div>Fri</div>
          <div>Sat</div>
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-7 divide-x divide-y divide-slate-150">
          {daysGrid.map((cell, idx) => {
            // Find tasks due on this date (dates are structured as YYYY-MM-DD)
            const dueTasks = tasks.filter(t => t.dueDate === cell.dateString);

            return (
              <div 
                key={idx} 
                className={`min-h-[100px] p-2 flex flex-col justify-between transition-colors ${
                  cell.isCurrentMonth ? 'bg-white' : 'bg-slate-50/50'
                } hover:bg-slate-50/25`}
              >
                {/* Day number */}
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-semibold ${
                    cell.isCurrentMonth ? 'text-slate-800' : 'text-slate-400'
                  }`}>
                    {cell.day}
                  </span>
                  {dueTasks.length > 0 && (
                    <span className="text-[10px] bg-indigo-50 text-indigo-700 font-bold px-1.5 rounded-full">
                      {dueTasks.length}
                    </span>
                  )}
                </div>

                {/* Due tasks list container */}
                <div className="mt-1 space-y-1 flex-1 overflow-y-auto max-h-[70px] pr-0.5 pt-0.5">
                  {dueTasks.slice(0, 3).map(task => (
                    <div 
                      key={task.id}
                      onClick={() => onSelectTask(task)}
                      className="text-[9px] font-semibold p-1 bg-slate-50 rounded border border-slate-200 hover:border-indigo-400 transition-all cursor-pointer truncate flex items-center gap-1"
                      title={task.title}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${getTaskDotColor(task.status)}`}></span>
                      <span className="truncate text-slate-700">{task.title}</span>
                    </div>
                  ))}
                  {dueTasks.length > 3 && (
                    <div className="text-[8px] font-bold text-indigo-600 text-center uppercase tracking-wider">
                      + {dueTasks.length - 3} More
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Guide indicators */}
      <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500 bg-slate-50 py-3 rounded-lg border border-slate-150">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-slate-400"></span>
          To Do
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
          In Progress
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
          Completed
        </span>
      </div>
    </div>
  );
}
