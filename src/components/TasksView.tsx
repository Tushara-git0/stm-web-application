import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  ArrowUpDown, 
  Plus, 
  Trash2, 
  Edit3, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Eye, 
  UserPlus, 
  MessageSquare, 
  History, 
  Sparkles, 
  X, 
  CheckSquare, 
  ChevronRight,
  User,
  Calendar,
  Layers,
  Check,
  AlertCircle
} from 'lucide-react';
import { Task, Project, User as UserType, TaskStatus, TaskPriority, Comment } from '../types';
import UserAvatar from './UserAvatar';

interface TasksViewProps {
  tasks: Task[];
  projects: Project[];
  users: UserType[];
  currentUser: UserType;
  onCreateTask: (taskData: Partial<Task>) => Promise<void>;
  onUpdateTask: (id: string, updates: Partial<Task>) => Promise<void>;
  onDeleteTask: (id: string) => Promise<void>;
  onAddComment: (taskId: string, comment: string) => Promise<void>;
  getComments: (taskId: string) => Promise<Comment[]>;
}

export default function TasksView({
  tasks,
  projects,
  users,
  currentUser,
  onCreateTask,
  onUpdateTask,
  onDeleteTask,
  onAddComment,
  getComments
}: TasksViewProps) {
  // Helper to find user role for avatar styling
  const getUserRole = (userId: string, userName?: string) => {
    const found = users.find(u => u.id === userId || (userName && u.name === userName));
    return found ? found.role : 'user';
  };
  // Navigation / Tab states
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeTaskDetails, setActiveTaskDetails] = useState<Task | null>(null);

  // Filter & Search States
  const [searchQuery, setSearchQuery] = useState('');
  const [filterProject, setFilterProject] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [filterAssignee, setFilterAssignee] = useState('');
  const [sortBy, setSortBy] = useState<'dueDate' | 'priority' | 'createdAt'>('dueDate');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Task Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [dueDate, setDueDate] = useState('');
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  // Active Task Detail states
  const [comments, setComments] = useState<Comment[]>([]);
  const [newCommentText, setNewCommentText] = useState('');
  const [aiBreakdown, setAiBreakdown] = useState<{ tasks: string[]; estimatedHours: string } | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  // Fetch comments when details panel opens
  useEffect(() => {
    if (activeTaskDetails) {
      getComments(activeTaskDetails.id).then(setComments).catch(console.error);
      setAiBreakdown(null);
    }
  }, [activeTaskDetails, getComments]);

  // Handle task submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !projectId || !assignedTo) {
      setFormError('Title, Project Workspace, and Assignee are required.');
      return;
    }
    setFormLoading(true);
    setFormError('');

    try {
      await onCreateTask({
        title,
        description,
        projectId,
        assignedTo,
        priority,
        status,
        dueDate: dueDate || new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      });
      // Clear form
      setTitle('');
      setDescription('');
      setProjectId('');
      setAssignedTo('');
      setPriority('medium');
      setStatus('todo');
      setDueDate('');
      setShowCreateModal(false);
    } catch (err: any) {
      setFormError(err.message || 'Failed to create task');
    } finally {
      setFormLoading(false);
    }
  };

  // Handle direct comment submission
  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim() || !activeTaskDetails) return;
    try {
      await onAddComment(activeTaskDetails.id, newCommentText);
      setNewCommentText('');
      // Reload comments and task data
      const updatedComments = await getComments(activeTaskDetails.id);
      setComments(updatedComments);
      // Find latest task update to refresh activity log in view
      const updatedTask = tasks.find(t => t.id === activeTaskDetails.id);
      if (updatedTask) {
        setActiveTaskDetails(updatedTask);
      }
    } catch (err) {
      console.error('Failed to add comment:', err);
    }
  };

  // Ask server side Gemini to generate a subtask checklist
  const handleAIBreakdown = async () => {
    if (!activeTaskDetails) return;
    setAiLoading(true);
    try {
      const res = await fetch('/api/ai/breakdown', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentUser.id}`
        },
        body: JSON.stringify({
          title: activeTaskDetails.title,
          description: activeTaskDetails.description
        })
      });
      if (res.ok) {
        const data = await res.json();
        setAiBreakdown(data);
      } else {
        throw new Error('AI Breakdown request failed');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAiLoading(false);
    }
  };

  // Inline Quick status updater
  const handleStatusChange = async (taskId: string, nextStatus: TaskStatus) => {
    try {
      await onUpdateTask(taskId, { status: nextStatus });
      // update details panel if open
      if (activeTaskDetails && activeTaskDetails.id === taskId) {
        setActiveTaskDetails(prev => prev ? { ...prev, status: nextStatus } : null);
      }
    } catch (err) {
      console.error('Failed to update status', err);
    }
  };

  // Inline Quick priority updater
  const handlePriorityChange = async (taskId: string, nextPriority: TaskPriority) => {
    try {
      await onUpdateTask(taskId, { priority: nextPriority });
      if (activeTaskDetails && activeTaskDetails.id === taskId) {
        setActiveTaskDetails(prev => prev ? { ...prev, priority: nextPriority } : null);
      }
    } catch (err) {
      console.error('Failed to update priority', err);
    }
  };

  // Filtered & Sorted Tasks calculation
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          task.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesProject = filterProject ? task.projectId === filterProject : true;
    const matchesStatus = filterStatus ? task.status === filterStatus : true;
    const matchesPriority = filterPriority ? task.priority === filterPriority : true;
    const matchesAssignee = filterAssignee ? task.assignedTo === filterAssignee : true;

    return matchesSearch && matchesProject && matchesStatus && matchesPriority && matchesAssignee;
  }).sort((a, b) => {
    let comp = 0;
    if (sortBy === 'dueDate') {
      comp = a.dueDate.localeCompare(b.dueDate);
    } else if (sortBy === 'createdAt') {
      comp = a.createdAt.localeCompare(b.createdAt);
    } else if (sortBy === 'priority') {
      const priorityWeights = { high: 3, medium: 2, low: 1 };
      comp = priorityWeights[b.priority] - priorityWeights[a.priority];
    }
    return sortOrder === 'asc' ? comp : -comp;
  });

  const isAuthorizedToManage = currentUser.role === 'admin' || currentUser.role === 'manager';

  // Colors mapping helpers
  const getPriorityBadge = (p: TaskPriority) => {
    const colors = {
      low: 'bg-emerald-50 text-emerald-700 border-emerald-200/50',
      medium: 'bg-amber-50 text-amber-700 border-amber-200/50',
      high: 'bg-rose-50 text-rose-700 border-rose-200/50'
    };
    return colors[p] || 'bg-slate-50 text-slate-700 border-slate-200';
  };

  const getStatusBadge = (s: TaskStatus) => {
    const colors = {
      todo: 'bg-slate-100 text-slate-700 border-slate-250',
      in_progress: 'bg-blue-50 text-blue-700 border-blue-200/50',
      completed: 'bg-emerald-50 text-emerald-700 border-emerald-200/50'
    };
    return colors[s] || 'bg-slate-50 text-slate-700 border-slate-200';
  };

  return (
    <div className="space-y-6">
      
      {/* Upper header action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Task Management</h1>
          <p className="text-sm text-slate-500">Track milestones, assign deadlines, and run collaborative checklists.</p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          {/* Toggle Views */}
          <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50">
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                viewMode === 'list' ? 'bg-white shadow-xxs text-indigo-700' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Table View
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                viewMode === 'kanban' ? 'bg-white shadow-xxs text-indigo-700' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Kanban Board
            </button>
          </div>

          {/* Create Task Button */}
          {isAuthorizedToManage ? (
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-all hover:translate-y-[-1px]"
            >
              <Plus className="w-4 h-4" />
              Add Task
            </button>
          ) : (
            <div className="text-xxs font-semibold bg-slate-100 border border-slate-200 text-slate-500 px-2.5 py-2 rounded-md">
              Create: Admin/Manager only
            </div>
          )}
        </div>
      </div>

      {/* Advanced Filters Dashboard Grid */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xxs grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search keywords..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-9 pr-3 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all bg-slate-50/20"
          />
        </div>

        {/* Project Filter */}
        <div className="relative">
          <select
            value={filterProject}
            onChange={e => setFilterProject(e.target.value)}
            className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all bg-white appearance-none"
          >
            <option value="">All Projects</option>
            {projects.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-400">
            <Filter className="w-3 h-3" />
          </div>
        </div>

        {/* Status Filter */}
        <div className="relative">
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all bg-white appearance-none"
          >
            <option value="">All Statuses</option>
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-400">
            <Filter className="w-3 h-3" />
          </div>
        </div>

        {/* Priority Filter */}
        <div className="relative">
          <select
            value={filterPriority}
            onChange={e => setFilterPriority(e.target.value)}
            className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all bg-white appearance-none"
          >
            <option value="">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-400">
            <Filter className="w-3 h-3" />
          </div>
        </div>

        {/* Assignee Filter */}
        <div className="relative">
          <select
            value={filterAssignee}
            onChange={e => setFilterAssignee(e.target.value)}
            className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all bg-white appearance-none"
          >
            <option value="">All Assignees</option>
            {users.map(u => (
              <option key={u.id} value={u.id}>{u.name}</option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-400">
            <Filter className="w-3 h-3" />
          </div>
        </div>
      </div>

      {/* Sorting bar */}
      <div className="flex items-center justify-between text-xs font-semibold text-slate-600 bg-slate-50 px-4 py-2 rounded-lg border border-slate-200/60">
        <span>Displaying {filteredTasks.length} matching tasks</span>
        <div className="flex items-center gap-2">
          <span>Sort:</span>
          <select 
            value={sortBy} 
            onChange={e => setSortBy(e.target.value as any)}
            className="bg-transparent border-none py-1 pl-1 pr-4 outline-none text-indigo-700 cursor-pointer font-bold"
          >
            <option value="dueDate">Due Date</option>
            <option value="priority">Priority Load</option>
            <option value="createdAt">Created Date</option>
          </select>
          <button 
            onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
            className="p-1 hover:bg-slate-200 rounded text-indigo-600 font-bold"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* VIEW MODES */}
      {viewMode === 'list' ? (
        /* TABLE LIST VIEW */
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xxs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Task Details</th>
                  <th className="py-3 px-4">Workspace Project</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Due Date</th>
                  <th className="py-3 px-4">Assignee</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150 text-sm">
                {filteredTasks.map(task => {
                  const todayStr = new Date().toISOString().split('T')[0];
                  const isOverdue = task.status !== 'completed' && task.dueDate < todayStr;

                  return (
                    <tr 
                      key={task.id} 
                      className="hover:bg-slate-50/75 transition-colors group cursor-pointer"
                      onClick={() => setActiveTaskDetails(task)}
                    >
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="space-y-0.5">
                          <span className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors block truncate">
                            {task.title}
                          </span>
                          <span className="text-xs text-slate-500 truncate block max-w-xs font-sans">
                            {task.description || 'No description provided.'}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-xs font-medium text-slate-600">
                        <div className="truncate max-w-[120px]">{task.projectName || 'Unassigned'}</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-xxs font-bold uppercase tracking-wider border ${getPriorityBadge(task.priority)}`}>
                          {task.priority}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-mono text-xs">
                        <div className="flex items-center gap-1.5">
                          <Calendar className={`w-3.5 h-3.5 shrink-0 ${isOverdue ? 'text-rose-500' : 'text-slate-400'}`} />
                          <span className={isOverdue ? 'text-rose-600 font-semibold' : 'text-slate-600'}>
                            {task.dueDate}
                          </span>
                          {isOverdue && (
                            <span className="text-[9px] bg-rose-100 text-rose-700 px-1 py-0.2 rounded font-bold uppercase shrink-0">
                              Overdue
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <UserAvatar 
                            name={task.assignedToName} 
                            role={getUserRole(task.assignedTo, task.assignedToName)} 
                            size="xs" 
                          />
                          <span className="text-xs font-medium text-slate-700 truncate max-w-[100px]">{task.assignedToName}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4" onClick={e => e.stopPropagation() /* Prevent modal activation */}>
                        <select
                          value={task.status}
                          onChange={e => handleStatusChange(task.id, e.target.value as TaskStatus)}
                          disabled={currentUser.role === 'user' && task.assignedTo !== currentUser.id}
                          className={`text-xs px-2.5 py-1 border rounded-md font-semibold ${getStatusBadge(task.status)} focus:outline-none cursor-pointer disabled:cursor-not-allowed`}
                        >
                          <option value="todo">To Do</option>
                          <option value="in_progress">In Progress</option>
                          <option value="completed">Completed</option>
                        </select>
                      </td>

                      <td className="py-3.5 px-4 text-right" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setActiveTaskDetails(task)}
                            className="p-1 hover:bg-slate-100 rounded text-slate-500 hover:text-slate-700"
                            title="Inspect Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {isAuthorizedToManage && (
                            <button
                              onClick={() => {
                                if (confirm('Are you sure you want to delete this task?')) {
                                  onDeleteTask(task.id);
                                }
                              }}
                              className="p-1 hover:bg-rose-50 rounded text-slate-400 hover:text-rose-600"
                              title="Delete Task"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredTasks.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400 font-sans">
                      No matching tasks currently logged. Add or update criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* KANBAN BOARD VIEW */
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* TO DO COLUMN */}
          <div className="bg-slate-50/50 rounded-xl p-4 border border-slate-200/60 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <span className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-slate-400"></span>
                To Do
              </span>
              <span className="text-xs bg-slate-250 text-slate-600 px-2 py-0.5 rounded-full font-bold">
                {filteredTasks.filter(t => t.status === 'todo').length}
              </span>
            </div>

            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
              {filteredTasks.filter(t => t.status === 'todo').map(task => (
                <div 
                  key={task.id} 
                  onClick={() => setActiveTaskDetails(task)}
                  className="bg-white p-4 rounded-lg border border-slate-200 shadow-xxs hover:border-indigo-400 transition-all cursor-pointer group space-y-3"
                >
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">
                      {task.projectName}
                    </span>
                    <h4 className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors text-sm truncate">
                      {task.title}
                    </h4>
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-2">{task.description}</p>
                  
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xxs">
                    <span className="text-slate-400 font-mono">Due: {task.dueDate}</span>
                    <UserAvatar 
                      name={task.assignedToName} 
                      role={getUserRole(task.assignedTo, task.assignedToName)} 
                      size="xs" 
                    />
                  </div>

                  <div className="pt-2 flex gap-1 justify-end" onClick={e => e.stopPropagation()}>
                    <button 
                      onClick={() => handleStatusChange(task.id, 'in_progress')}
                      className="text-xxs font-semibold bg-blue-50 border border-blue-200 text-blue-700 px-2 py-1 rounded hover:bg-blue-100 transition-all flex items-center gap-0.5"
                    >
                      In Progress <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
              {filteredTasks.filter(t => t.status === 'todo').length === 0 && (
                <div className="py-12 border border-dashed border-slate-300 rounded-lg text-center text-xs text-slate-400 font-sans">
                  No pending tasks here.
                </div>
              )}
            </div>
          </div>

          {/* IN PROGRESS COLUMN */}
          <div className="bg-slate-50/50 rounded-xl p-4 border border-slate-200/60 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <span className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                In Progress
              </span>
              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-bold">
                {filteredTasks.filter(t => t.status === 'in_progress').length}
              </span>
            </div>

            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
              {filteredTasks.filter(t => t.status === 'in_progress').map(task => (
                <div 
                  key={task.id} 
                  onClick={() => setActiveTaskDetails(task)}
                  className="bg-white p-4 rounded-lg border border-slate-200 shadow-xxs hover:border-indigo-400 transition-all cursor-pointer group space-y-3"
                >
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">
                      {task.projectName}
                    </span>
                    <h4 className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors text-sm truncate">
                      {task.title}
                    </h4>
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-2">{task.description}</p>
                  
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xxs">
                    <span className="text-slate-400 font-mono">Due: {task.dueDate}</span>
                    <UserAvatar 
                      name={task.assignedToName} 
                      role={getUserRole(task.assignedTo, task.assignedToName)} 
                      size="xs" 
                    />
                  </div>

                  <div className="pt-2 flex gap-1 justify-between" onClick={e => e.stopPropagation()}>
                    <button 
                      onClick={() => handleStatusChange(task.id, 'todo')}
                      className="text-xxs font-semibold bg-slate-50 border border-slate-200 text-slate-600 px-1.5 py-1 rounded hover:bg-slate-100 transition-all"
                    >
                      To Do
                    </button>
                    <button 
                      onClick={() => handleStatusChange(task.id, 'completed')}
                      className="text-xxs font-semibold bg-emerald-50 border border-emerald-200 text-emerald-700 px-2 py-1 rounded hover:bg-emerald-100 transition-all flex items-center gap-0.5"
                    >
                      Complete <Check className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
              {filteredTasks.filter(t => t.status === 'in_progress').length === 0 && (
                <div className="py-12 border border-dashed border-slate-300 rounded-lg text-center text-xs text-slate-400 font-sans">
                  No active tasks being executed.
                </div>
              )}
            </div>
          </div>

          {/* COMPLETED COLUMN */}
          <div className="bg-slate-50/50 rounded-xl p-4 border border-slate-200/60 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <span className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                Completed
              </span>
              <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-bold">
                {filteredTasks.filter(t => t.status === 'completed').length}
              </span>
            </div>

            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
              {filteredTasks.filter(t => t.status === 'completed').map(task => (
                <div 
                  key={task.id} 
                  onClick={() => setActiveTaskDetails(task)}
                  className="bg-white p-4 rounded-lg border border-slate-200 shadow-xxs hover:border-indigo-400 transition-all cursor-pointer group space-y-3 opacity-80"
                >
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                      {task.projectName}
                    </span>
                    <h4 className="font-semibold text-slate-900 line-through text-sm truncate">
                      {task.title}
                    </h4>
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-2">{task.description}</p>
                  
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xxs">
                    <span className="text-emerald-600 font-mono flex items-center gap-0.5 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Checked Out
                    </span>
                    <UserAvatar 
                      name={task.assignedToName} 
                      role={getUserRole(task.assignedTo, task.assignedToName)} 
                      size="xs" 
                    />
                  </div>

                  <div className="pt-2 flex gap-1 justify-start" onClick={e => e.stopPropagation()}>
                    <button 
                      onClick={() => handleStatusChange(task.id, 'in_progress')}
                      className="text-xxs font-semibold bg-slate-50 border border-slate-200 text-slate-600 px-2 py-1 rounded hover:bg-slate-100 transition-all"
                    >
                      Move to In Progress
                    </button>
                  </div>
                </div>
              ))}
              {filteredTasks.filter(t => t.status === 'completed').length === 0 && (
                <div className="py-12 border border-dashed border-slate-300 rounded-lg text-center text-xs text-slate-400 font-sans">
                  No completed tasks logged yet.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* CREATE TASK MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xl max-w-lg w-full max-h-[95vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-semibold text-slate-900 text-lg flex items-center gap-2">
                <Plus className="w-5 h-5 text-indigo-600" />
                Add New Task
              </h2>
              <button 
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-50 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-100 text-rose-700 rounded-lg text-xs flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Title */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Task Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Implement JWT Verification Routes"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                />
              </div>

              {/* Project workspace selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Project Workspace *</label>
                  <select
                    required
                    value={projectId}
                    onChange={e => setProjectId(e.target.value)}
                    className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                  >
                    <option value="">Select Project...</option>
                    {projects.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Assign To Team Member *</label>
                  <select
                    required
                    value={assignedTo}
                    onChange={e => setAssignedTo(e.target.value)}
                    className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                  >
                    <option value="">Select Assignee...</option>
                    {users.map(u => (
                      <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Description / Details</label>
                <textarea
                  rows={3}
                  placeholder="Detail the instructions, context, and validation steps..."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                />
              </div>

              {/* Priority, Status, Due date row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Priority Level</label>
                  <select
                    value={priority}
                    onChange={e => setPriority(e.target.value as TaskPriority)}
                    className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Status</label>
                  <select
                    value={status}
                    onChange={e => setStatus(e.target.value as TaskStatus)}
                    className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                  >
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Target Due Date</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={e => setDueDate(e.target.value)}
                    className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="border-t border-slate-100 pt-4 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-all disabled:opacity-50"
                >
                  {formLoading ? 'Creating...' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DETAILED TASK EXPLORER PANEL / MODAL */}
      {activeTaskDetails && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-xs flex items-center justify-end">
          <div className="bg-white w-full max-w-2xl h-full shadow-2xl flex flex-col overflow-y-auto border-l border-slate-200 animate-slide-in">
            {/* Drawer Header */}
            <div className="px-6 py-4 bg-slate-550 border-b border-slate-150 flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-[10px] uppercase font-extrabold tracking-widest text-indigo-600">Task Details & Collaboration</span>
                <h3 className="font-bold text-slate-900 text-lg">{activeTaskDetails.title}</h3>
              </div>
              <button 
                onClick={() => setActiveTaskDetails(null)}
                className="text-slate-400 hover:text-slate-600 p-1.5 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 p-6 space-y-6">
              
              {/* Core Parameters grid */}
              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200/60 text-xs">
                <div className="space-y-1">
                  <span className="text-slate-400 uppercase tracking-wider font-bold">Workspace Project</span>
                  <div className="font-semibold text-slate-800 flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5 text-indigo-500" />
                    {activeTaskDetails.projectName || 'Default Workspace'}
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-slate-400 uppercase tracking-wider font-bold">Target Due Date</span>
                  <div className="font-semibold text-slate-800 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                    {activeTaskDetails.dueDate}
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-slate-400 uppercase tracking-wider font-bold">Status State</span>
                  <div>
                    <select
                      value={activeTaskDetails.status}
                      onChange={e => handleStatusChange(activeTaskDetails.id, e.target.value as TaskStatus)}
                      disabled={currentUser.role === 'user' && activeTaskDetails.assignedTo !== currentUser.id}
                      className={`font-semibold border rounded px-2 py-0.5 ${getStatusBadge(activeTaskDetails.status)}`}
                    >
                      <option value="todo">To Do</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-slate-400 uppercase tracking-wider font-bold">Priority Scale</span>
                  <div>
                    <select
                      value={activeTaskDetails.priority}
                      onChange={e => handlePriorityChange(activeTaskDetails.id, e.target.value as TaskPriority)}
                      disabled={!isAuthorizedToManage}
                      className={`font-semibold border rounded px-2 py-0.5 ${getPriorityBadge(activeTaskDetails.priority)}`}
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                </div>

                <div className="col-span-2 border-t border-slate-150 pt-3 flex items-center gap-2">
                  <span className="text-slate-400 uppercase tracking-wider font-bold">Assigned To:</span>
                  <div className="flex items-center gap-1.5 bg-white border border-slate-200 py-0.5 pl-1 pr-2.5 rounded-full">
                    <UserAvatar 
                      name={activeTaskDetails.assignedToName} 
                      role={getUserRole(activeTaskDetails.assignedTo, activeTaskDetails.assignedToName)} 
                      size="xs" 
                    />
                    <span className="font-semibold text-slate-700 text-xs">{activeTaskDetails.assignedToName}</span>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1">
                  Task Scope / Description
                </h4>
                <div className="bg-slate-50/50 p-4 border border-slate-150 rounded-xl text-sm text-slate-600 font-sans whitespace-pre-line leading-relaxed">
                  {activeTaskDetails.description || 'No detailed instructions written for this task.'}
                </div>
              </div>

              {/* AI ASSISTANT SMART TASK BREAKDOWN */}
              <div className="border border-indigo-150 bg-indigo-50/20 p-4 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-600 animate-pulse" />
                    <span className="font-bold text-indigo-900 text-sm">Innovexa AI Task Advisor</span>
                  </div>
                  <button
                    onClick={handleAIBreakdown}
                    disabled={aiLoading}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-md shadow-sm transition-all disabled:opacity-50"
                  >
                    {aiLoading ? 'Analyzing...' : 'Generate Action Checklist'}
                  </button>
                </div>

                {aiBreakdown && (
                  <div className="bg-white p-3 rounded-lg border border-indigo-100 text-xs space-y-2 text-slate-700">
                    <div className="font-semibold text-indigo-800 flex items-center justify-between">
                      <span>Suggested subtask checklist:</span>
                      <span className="text-xxs text-indigo-500 bg-indigo-50 px-1.5 py-0.5 rounded">Est: {aiBreakdown.estimatedHours}</span>
                    </div>
                    <ul className="space-y-1.5 pl-1">
                      {aiBreakdown.tasks?.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <CheckSquare className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {!aiBreakdown && !aiLoading && (
                  <p className="text-xxs text-slate-400">
                    Need technical planning? The AI Assistant can analyze this task and draft an actionable bulleted step-by-step resolution roadmap.
                  </p>
                )}
              </div>

              {/* Tabs for Timeline and Comments */}
              <div className="grid grid-cols-2 gap-4 border-t border-slate-150 pt-4">
                
                {/* Task Activity Timeline (Bonus Feature!) */}
                <div className="space-y-3">
                  <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                    <History className="w-4 h-4 text-slate-500" />
                    Activity Log
                  </h4>
                  <div className="relative border-l-2 border-slate-100 pl-4 space-y-4 max-h-[220px] overflow-y-auto pr-2">
                    {activeTaskDetails.activityLog?.map((log, index) => (
                      <div key={log.id} className="relative text-xs">
                        <span className="absolute -left-[21px] top-1.5 w-2 h-2 rounded-full bg-indigo-600 ring-4 ring-white"></span>
                        <div className="font-semibold text-slate-800">{log.action}</div>
                        <div className="text-[10px] text-slate-400">
                          {log.userName} • {new Date(log.timestamp).toLocaleDateString()} {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    ))}
                    {!activeTaskDetails.activityLog?.length && (
                      <span className="text-slate-400 text-xs font-sans block">No logged movements.</span>
                    )}
                  </div>
                </div>

                {/* Collaboration Comments (Requirement!) */}
                <div className="space-y-3 flex flex-col">
                  <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4 text-slate-500" />
                    Collaborators Chat
                  </h4>

                  {/* Comments Box */}
                  <div className="border border-slate-150 bg-slate-50/50 rounded-xl p-3 flex-1 flex flex-col justify-between max-h-[220px]">
                    <div className="space-y-2.5 overflow-y-auto pr-1 flex-1 mb-3">
                      {comments.map(c => (
                        <div key={c.id} className="text-xs space-y-0.5">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-indigo-700">{c.userName}</span>
                            <span className="text-[9px] text-slate-400">{new Date(c.createdAt).toLocaleDateString()}</span>
                          </div>
                          <p className="text-slate-600 bg-white p-2 rounded-lg border border-slate-150">{c.comment}</p>
                        </div>
                      ))}
                      {comments.length === 0 && (
                        <span className="text-slate-400 text-xs font-sans text-center block py-8">
                          No messages yet. Start team collaboration!
                        </span>
                      )}
                    </div>

                    {/* Quick input form */}
                    <form onSubmit={handleCommentSubmit} className="flex gap-1.5 border-t border-slate-200/65 pt-2">
                      <input
                        type="text"
                        placeholder="Write a message..."
                        value={newCommentText}
                        onChange={e => setNewCommentText(e.target.value)}
                        className="w-full text-xs px-2.5 py-1.5 border border-slate-300 bg-white rounded-lg outline-none focus:border-indigo-500"
                      />
                      <button
                        type="submit"
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-2.5 py-1.5 rounded-lg text-xs font-semibold shadow-sm"
                      >
                        Send
                      </button>
                    </form>
                  </div>

                </div>

              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
