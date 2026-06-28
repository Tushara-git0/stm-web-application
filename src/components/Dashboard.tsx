import React, { useState, useEffect } from 'react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  PieChart, 
  Pie, 
  Cell, 
  Legend,
  BarChart,
  Bar
} from 'recharts';
import { 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Layers, 
  FileSpreadsheet, 
  Calendar, 
  TrendingUp,
  UserCheck
} from 'lucide-react';
import { DashboardStats, Project, Task, User } from '../types';

interface DashboardProps {
  stats: DashboardStats;
  projects: Project[];
  tasks: Task[];
  users: User[];
  onExportReport: (format: 'csv' | 'json') => void;
}

export default function Dashboard({ stats, projects, tasks, users, onExportReport }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'projects'>('overview');

  // Custom colors matching the beautiful Innovexa Catalyst Slate Theme
  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
  const STATUS_COLORS = {
    'To Do': '#64748b',
    'In Progress': '#3b82f6',
    'Completed': '#10b981'
  };
  const PRIORITY_COLORS = {
    'low': '#10b981',
    'medium': '#f59e0b',
    'high': '#ef4444'
  };

  const overdueRate = stats.totalTasks > 0 ? Math.round((stats.overdueTasks / stats.totalTasks) * 100) : 0;
  const completedRate = stats.totalTasks > 0 ? Math.round((stats.completedTasks / stats.totalTasks) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Upper header action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Analytics Dashboard</h1>
          <p className="text-sm text-slate-500">Real-time reports, task distribution, and productivity analytics.</p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="text-xs font-medium text-slate-500 mr-1">Export:</span>
          <button 
            onClick={() => onExportReport('csv')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-md transition-colors"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            CSV Report
          </button>
          <button 
            onClick={() => onExportReport('json')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-md transition-colors"
          >
            <Layers className="w-3.5 h-3.5" />
            JSON Data
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Tasks */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Total Tasks</span>
            <div className="text-2xl font-bold text-slate-900">{stats.totalTasks}</div>
            <div className="text-xs text-slate-500 flex items-center gap-1">
              <span className="text-emerald-600 font-medium">100%</span> trackability active
            </div>
          </div>
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
            <Layers className="w-6 h-6" />
          </div>
        </div>

        {/* In Progress */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Active Progress</span>
            <div className="text-2xl font-bold text-slate-900">{stats.inProgressTasks}</div>
            <div className="text-xs text-slate-500 flex items-center gap-1">
              <span className="text-blue-600 font-medium">{stats.totalTasks > 0 ? Math.round((stats.inProgressTasks / stats.totalTasks) * 100) : 0}%</span> active density
            </div>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        {/* Completed */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Completed Tasks</span>
            <div className="text-2xl font-bold text-slate-900">{stats.completedTasks}</div>
            <div className="text-xs text-slate-500 flex items-center gap-1">
              <span className="text-emerald-600 font-medium">{completedRate}%</span> completion rate
            </div>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        {/* Overdue */}
        <div className={`bg-white p-5 rounded-xl border shadow-xs flex items-center justify-between transition-all ${
          stats.overdueTasks > 0 
            ? 'border-rose-200 bg-rose-50/10' 
            : 'border-slate-200/80'
        }`}>
          <div className="space-y-1">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Overdue Alerts</span>
            <div className={`text-2xl font-bold ${stats.overdueTasks > 0 ? 'text-rose-600 animate-pulse' : 'text-slate-900'}`}>
              {stats.overdueTasks}
            </div>
            <div className="text-xs text-slate-500 flex items-center gap-1">
              <span className={stats.overdueTasks > 0 ? 'text-rose-600 font-semibold' : 'text-slate-500'}>
                {overdueRate}%
              </span> action recommended
            </div>
          </div>
          <div className={`p-3 rounded-lg ${
            stats.overdueTasks > 0 ? 'bg-rose-100 text-rose-600' : 'bg-slate-100 text-slate-500'
          }`}>
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Line Chart: Productivity Trend */}
        <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-xs lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h3 className="font-semibold text-slate-900 text-base">Productivity Trend</h3>
              <p className="text-xs text-slate-500">Completed vs newly created tasks over the last 7 days.</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <span className="flex items-center gap-1.5 text-emerald-600">
                <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></span>
                Completed
              </span>
              <span className="flex items-center gap-1.5 text-blue-600">
                <span className="w-2.5 h-2.5 bg-blue-500 rounded-full"></span>
                Created
              </span>
            </div>
          </div>

          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.productivityTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} allowDecimals={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="completed" 
                  stroke="#10b981" 
                  strokeWidth={2.5} 
                  dot={{ r: 4, strokeWidth: 2 }} 
                  activeDot={{ r: 6 }} 
                />
                <Line 
                  type="monotone" 
                  dataKey="created" 
                  stroke="#3b82f6" 
                  strokeWidth={2.5} 
                  dot={{ r: 4, strokeWidth: 2 }} 
                  activeDot={{ r: 6 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart: Task Status Distribution */}
        <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="space-y-1">
            <h3 className="font-semibold text-slate-900 text-base">Status Breakdown</h3>
            <p className="text-xs text-slate-500">Proportional representation of task states.</p>
          </div>

          <div className="h-[220px] w-full flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.statusDistribution.filter(d => d.value > 0)}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {stats.statusDistribution.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={STATUS_COLORS[entry.name as keyof typeof STATUS_COLORS] || COLORS[index % COLORS.length]} 
                    />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value} Tasks`]} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute text-center">
              <div className="text-2xl font-bold text-slate-900">{stats.totalTasks}</div>
              <div className="text-xxs text-slate-400 uppercase tracking-wider font-semibold">Total Tasks</div>
            </div>
          </div>

          {/* Legend Items */}
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            {stats.statusDistribution.map((item, idx) => (
              <div key={idx} className="p-1.5 bg-slate-50 rounded border border-slate-100 space-y-0.5">
                <span className="text-xxs font-medium text-slate-500 flex items-center justify-center gap-1">
                  <span 
                    className="w-1.5 h-1.5 rounded-full" 
                    style={{ backgroundColor: STATUS_COLORS[item.name as keyof typeof STATUS_COLORS] }}
                  ></span>
                  {item.name}
                </span>
                <div className="font-bold text-slate-800">{item.value}</div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Grid: Priority + Active Team Members */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Bar Chart: Priority Distribution */}
        <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="space-y-1">
            <h3 className="font-semibold text-slate-900 text-base">Priority Load</h3>
            <p className="text-xs text-slate-500">Distribution across task priority scales.</p>
          </div>

          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.priorityDistribution} margin={{ top: 10, right: 10, left: -30, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} allowDecimals={false} />
                <Tooltip cursor={{ fill: 'rgba(226, 232, 240, 0.4)' }} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {stats.priorityDistribution.map((entry, index) => {
                    const color = PRIORITY_COLORS[entry.name.toLowerCase() as keyof typeof PRIORITY_COLORS] || '#3b82f6';
                    return <Cell key={`cell-${index}`} fill={color} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Projects Progress Overview */}
        <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-xs lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h3 className="font-semibold text-slate-900 text-base">Project Milestone Tracks</h3>
              <p className="text-xs text-slate-500">Overall milestone completion rates across active projects.</p>
            </div>
            <span className="text-xs font-semibold bg-indigo-50 text-indigo-700 px-2 py-1 rounded-md">
              {projects.length} Active
            </span>
          </div>

          <div className="divide-y divide-slate-100 max-h-[220px] overflow-y-auto pr-2 space-y-4">
            {projects.map(proj => {
              const projectTasks = tasks.filter(t => t.projectId === proj.id);
              const completedProjTasks = projectTasks.filter(t => t.status === 'completed').length;
              const progressPct = projectTasks.length > 0 
                ? Math.round((completedProjTasks / projectTasks.length) * 100) 
                : 0;

              const totalMilestones = proj.milestones?.length || 0;
              const completedMilestones = proj.milestones?.filter(m => m.status === 'completed').length || 0;

              return (
                <div key={proj.id} className="pt-3 first:pt-0 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-800 truncate max-w-[200px]">{proj.name}</span>
                    <span className="text-slate-500 font-medium">
                      {completedProjTasks}/{projectTasks.length} tasks ({progressPct}%)
                    </span>
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-indigo-600 h-full rounded-full transition-all duration-500" 
                      style={{ width: `${progressPct}%` }}
                    ></div>
                  </div>

                  {/* Milestones status pill */}
                  <div className="flex items-center justify-between text-[10px] text-slate-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      Milestones: {completedMilestones}/{totalMilestones} completed
                    </span>
                    <span className="truncate text-slate-400">Created by: {proj.createdByName || 'Manager'}</span>
                  </div>
                </div>
              );
            })}
            {projects.length === 0 && (
              <div className="py-8 text-center text-slate-400 text-sm">No projects currently tracked.</div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
