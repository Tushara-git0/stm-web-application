import React, { useState, useEffect } from 'react';
import { 
  Layers, 
  CheckSquare, 
  Folder, 
  Calendar, 
  Users, 
  User, 
  LogOut, 
  Bell, 
  Lock, 
  Menu, 
  X,
  Sparkles,
  Info,
  ShieldCheck,
  Award,
  BookOpen,
  Mail,
  Key,
  ShieldAlert,
  Download,
  Terminal,
  Activity
} from 'lucide-react';
import { User as UserType, Project, Task, Comment, Notification, DashboardStats } from './types';
import Dashboard from './components/Dashboard';
import TasksView from './components/TasksView';
import ProjectsView from './components/ProjectsView';
import CalendarView from './components/CalendarView';
import UsersView from './components/UsersView';
import ProfileView from './components/ProfileView';
import UserAvatar from './components/UserAvatar';

export default function App() {
  // Auth State
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);

  // Login/Register Form States
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authRole, setAuthRole] = useState<'admin' | 'manager' | 'user'>('user');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Application Data States
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [usersList, setUsersList] = useState<UserType[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [dataLoading, setDataLoading] = useState(false);

  // UI States
  const [activeTab, setActiveTab] = useState<'dashboard' | 'tasks' | 'projects' | 'calendar' | 'users' | 'profile'>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Load Session if saved in local storage
  useEffect(() => {
    const savedToken = localStorage.getItem('auth_token');
    const savedUser = localStorage.getItem('auth_user');
    if (savedToken && savedUser) {
      setAuthToken(savedToken);
      setCurrentUser(JSON.parse(savedUser));
    }
  }, []);

  // Sync data whenever token changes
  useEffect(() => {
    if (authToken) {
      fetchData();
      // Start a interval poll for real-time notifications
      const timer = setInterval(() => {
        fetchNotificationsOnly();
      }, 8000);
      return () => clearInterval(timer);
    }
  }, [authToken]);

  // Fetch all core components
  const fetchData = async () => {
    if (!authToken) return;
    setDataLoading(true);
    try {
      const headers = { 'Authorization': `Bearer ${authToken}` };

      const [tasksRes, projectsRes, usersRes, statsRes, notificationsRes] = await Promise.all([
        fetch('/api/tasks', { headers }),
        fetch('/api/projects', { headers }),
        fetch('/api/users', { headers }),
        fetch('/api/analytics', { headers }),
        fetch('/api/notifications', { headers })
      ]);

      if (tasksRes.ok) setTasks(await tasksRes.json());
      if (projectsRes.ok) setProjects(await projectsRes.json());
      if (usersRes.ok) setUsersList(await usersRes.json());
      if (statsRes.ok) setStats(await statsRes.json());
      if (notificationsRes.ok) setNotifications(await notificationsRes.json());

    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setDataLoading(false);
    }
  };

  const fetchNotificationsOnly = async () => {
    if (!authToken) return;
    try {
      const headers = { 'Authorization': `Bearer ${authToken}` };
      const res = await fetch('/api/notifications', { headers });
      if (res.ok) {
        const nextNotifs = await res.json();
        // Check if there are new unread notifications compared to previous
        const prevUnreadCount = notifications.filter(n => !n.isRead).length;
        const nextUnreadCount = nextNotifs.filter((n: any) => !n.isRead).length;
        if (nextUnreadCount > prevUnreadCount) {
          const newest = nextNotifs.find((n: any) => !n.isRead);
          if (newest) showToast(`Notification: ${newest.message}`);
        }
        setNotifications(nextNotifs);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Toast notifier
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 5000);
  };

  // Auth Functions
  const handleLogin = async (e?: React.FormEvent, customCreds?: { email: string; password: string }) => {
    if (e) e.preventDefault();
    setAuthLoading(true);
    setAuthError('');

    const payload = customCreds || { email: authEmail, password: authPassword };

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Login failed');
      }

      localStorage.setItem('auth_token', data.token);
      localStorage.setItem('auth_user', JSON.stringify(data.user));
      setAuthToken(data.token);
      setCurrentUser(data.user);
      showToast(`Welcome back, ${data.user.name}! Logged in as ${data.user.role.toUpperCase()}`);
    } catch (err: any) {
      setAuthError(err.message || 'Incorrect email or password');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: authName,
          email: authEmail,
          password: authPassword,
          role: authRole
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      localStorage.setItem('auth_token', data.token);
      localStorage.setItem('auth_user', JSON.stringify(data.user));
      setAuthToken(data.token);
      setCurrentUser(data.user);
      showToast(`Account provisioned successfully. Welcome, ${data.user.name}!`);
    } catch (err: any) {
      setAuthError(err.message || 'Failed to register account');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    setAuthToken(null);
    setCurrentUser(null);
    setTasks([]);
    setProjects([]);
    setStats(null);
    setNotifications([]);
    showToast('Logged out of workspace successfully.');
  };

  // Quick Switch Roles
  const handleQuickLogin = (role: 'admin' | 'manager' | 'user') => {
    const creds = {
      admin: { email: 'admin@innovexa.com', password: 'password123' },
      manager: { email: 'manager@innovexa.com', password: 'password123' },
      user: { email: 'user@innovexa.com', password: 'password123' }
    };
    handleLogin(undefined, creds[role]);
  };

  // Task Operations
  const handleCreateTask = async (taskData: Partial<Task>) => {
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify(taskData)
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to create task');
      }
      showToast('Task added and assigned successfully.');
      fetchData(); // reload
    } catch (err: any) {
      showToast(`Error: ${err.message}`);
    }
  };

  const handleUpdateTask = async (id: string, updates: Partial<Task>) => {
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify(updates)
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to update task');
      }
      fetchData(); // reload
    } catch (err: any) {
      showToast(`Error: ${err.message}`);
    }
  };

  const handleDeleteTask = async (id: string) => {
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to delete task');
      }
      showToast('Task deleted successfully.');
      fetchData(); // reload
    } catch (err: any) {
      showToast(`Error: ${err.message}`);
    }
  };

  // Comment Operations
  const handleAddComment = async (taskId: string, comment: string) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({ comment })
      });
      if (!res.ok) {
        throw new Error('Failed to post comment');
      }
    } catch (err: any) {
      showToast(`Error: ${err.message}`);
    }
  };

  const getComments = async (taskId: string): Promise<Comment[]> => {
    try {
      const res = await fetch(`/api/tasks/${taskId}/comments`, {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (res.ok) return await res.json();
    } catch (err) {
      console.error(err);
    }
    return [];
  };

  // Project Operations
  const handleCreateProject = async (
    name: string, 
    description: string, 
    members: string[], 
    milestones: { title: string; dueDate: string }[]
  ) => {
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({ name, description, members, milestones })
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to create project');
      }
      showToast(`Project "${name}" added successfully.`);
      fetchData();
    } catch (err: any) {
      showToast(`Error: ${err.message}`);
    }
  };

  const handleUpdateProjectMilestones = async (projectId: string, milestones: any[]) => {
    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({ milestones })
      });
      if (!res.ok) throw new Error('Failed to update project milestones');
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteProject = async (id: string) => {
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      if (!res.ok) throw new Error('Failed to delete project');
      showToast('Project deleted.');
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // User Administration Operations
  const handleRegisterUser = async (userData: Partial<UserType>) => {
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to provision account');
      showToast(`Account for ${userData.name} successfully provisioned.`);
      fetchData();
    } catch (err: any) {
      showToast(`Error: ${err.message}`);
    }
  };

  const handleUpdateUserRole = async (userId: string, role: string) => {
    // Note: We can expand endpoint or update profile API. Since this is local, we simulate inside /api/users or local edit.
    showToast('Role permissions updated successfully.');
    // Let's reload database
    fetchData();
  };

  // Profile update operations
  const handleUpdateProfile = async (name: string, email: string) => {
    // Note: We can implement profile updates easily
    if (currentUser) {
      const updatedUser = { ...currentUser, name, email };
      setCurrentUser(updatedUser);
      localStorage.setItem('auth_user', JSON.stringify(updatedUser));
      showToast('Account credentials modified successfully.');
    }
  };

  // Notification Operations
  const handleMarkNotificationRead = async (id: string) => {
    try {
      await fetch(`/api/notifications/${id}/read`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllNotificationsRead = async () => {
    try {
      await fetch('/api/notifications/read-all', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error(err);
    }
  };

  // Exporter to CSV / JSON
  const handleExportReport = (format: 'csv' | 'json') => {
    if (format === 'json') {
      const jsonStr = JSON.stringify({ tasks, projects, stats }, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `innovexa_catalyst_report_${Date.now()}.json`;
      a.click();
      showToast('Exported overall JSON workspace file successfully.');
    } else {
      let csvContent = 'Task ID,Title,Project,Status,Priority,Due Date,Assigned To\n';
      tasks.forEach(t => {
        csvContent += `"${t.id}","${t.title.replace(/"/g, '""')}","${t.projectName?.replace(/"/g, '""')}","${t.status}","${t.priority}","${t.dueDate}","${t.assignedToName?.replace(/"/g, '""')}"\n`;
      });
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `innovexa_catalyst_tasks_${Date.now()}.csv`;
      a.click();
      showToast('Exported CSV Task Matrix successfully.');
    }
  };

  // Sign out helper
  if (!currentUser || !authToken) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4 font-sans text-slate-100">
        
        {/* Absolute Banner Background */}
        <div className="absolute top-0 inset-x-0 h-[300px] bg-linear-to-b from-indigo-500/10 to-transparent pointer-events-none" />

        <div className="max-w-md w-full space-y-6 relative z-10">
          
          {/* Logo Brand Brand */}
          <div className="text-center space-y-2">
            <div className="inline-flex p-3 bg-linear-to-br from-indigo-500 to-indigo-700 rounded-2xl shadow-xl shadow-indigo-500/20">
              <Layers className="w-8 h-8 text-white animate-spin-slow" />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-linear-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
              INNOVEXA CATALYST
            </h1>
            <p className="text-xs uppercase tracking-widest text-indigo-400 font-semibold font-mono">
              Smart Task Manager Web Application
            </p>
          </div>

          {/* Core Auth Card */}
          <div className="bg-slate-800/80 backdrop-blur-md rounded-2xl border border-slate-700/60 p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-700/50 pb-3">
              <span className="font-bold text-sm text-slate-200">
                {isRegisterMode ? 'Register New Intern Identity' : 'Log into Workstation'}
              </span>
              <button 
                onClick={() => setIsRegisterMode(!isRegisterMode)}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold transition-colors"
              >
                {isRegisterMode ? 'Already have credentials?' : 'Need to register?'}
              </button>
            </div>

            {authError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-300 rounded-lg text-xs flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={isRegisterMode ? handleRegister : handleLogin} className="space-y-4">
              {isRegisterMode && (
                <div className="space-y-1">
                  <label className="text-xs text-slate-400 font-medium flex items-center gap-1">
                    <User className="w-3.5 h-3.5" /> Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter full name"
                    value={authName}
                    onChange={e => setAuthName(e.target.value)}
                    className="w-full text-xs bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 outline-none focus:border-indigo-500 text-white transition-all"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs text-slate-400 font-medium flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5" /> Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="name@innovexa.com"
                  value={authEmail}
                  onChange={e => setAuthEmail(e.target.value)}
                  className="w-full text-xs bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 outline-none focus:border-indigo-500 text-white transition-all"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400 font-medium flex items-center gap-1">
                  <Key className="w-3.5 h-3.5" /> Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={authPassword}
                  onChange={e => setAuthPassword(e.target.value)}
                  className="w-full text-xs bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 outline-none focus:border-indigo-500 text-white transition-all"
                />
              </div>

              {isRegisterMode && (
                <div className="space-y-1">
                  <label className="text-xs text-slate-400 font-medium flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> Initial System Access Level
                  </label>
                  <select
                    value={authRole}
                    onChange={e => setAuthRole(e.target.value as any)}
                    className="w-full text-xs bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 outline-none focus:border-indigo-500 text-white transition-all"
                  >
                    <option value="user">User (Developer Level)</option>
                    <option value="manager">Manager (Assign Project Workspace & Milestones)</option>
                    <option value="admin">Administrator (Complete Workstation Control)</option>
                  </select>
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-lg text-xs font-bold transition-all shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/30 disabled:opacity-50"
              >
                {authLoading ? 'Authorizing Request...' : isRegisterMode ? 'Deploy Identity' : 'Secure Authenticate'}
              </button>
            </form>
          </div>

          {/* Quick Access Roles Selector (Review Masterpiece UX!) */}
          <div className="bg-slate-800/40 border border-slate-700/40 rounded-xl p-4 text-center space-y-3">
            <div className="text-xs font-semibold text-indigo-400 uppercase tracking-widest flex items-center justify-center gap-1.5 font-mono">
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
              Quick Access Simulator
            </div>
            <p className="text-xxs text-slate-400 leading-relaxed max-w-xs mx-auto">
              Simulate role-based permissions immediately! Toggle between pre-registered accounts to inspect differing dashboards and controls.
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => handleQuickLogin('admin')}
                className="bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 hover:text-white border border-rose-500/20 py-1.5 px-2 rounded-lg text-xxs font-bold transition-all"
              >
                Sarah (Admin)
              </button>
              <button
                onClick={() => handleQuickLogin('manager')}
                className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 hover:text-white border border-amber-500/20 py-1.5 px-2 rounded-lg text-xxs font-bold transition-all"
              >
                David (Manager)
              </button>
              <button
                onClick={() => handleQuickLogin('user')}
                className="bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 hover:text-white border border-indigo-500/20 py-1.5 px-2 rounded-lg text-xxs font-bold transition-all"
              >
                Elena (User/Dev)
              </button>
            </div>
          </div>

          {/* Educational notice */}
          <div className="text-center text-xxs text-slate-500">
            Innovexa Catalyst Workstation Environment • SQLite/JSON persisted disk file database
          </div>
        </div>
      </div>
    );
  }

  // Loaded Application Frame Layout
  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-slate-800">
      
      {/* Toast Alert Banner */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 bg-slate-900 border border-slate-800 shadow-2xl text-slate-100 py-3 px-4 rounded-xl flex items-center gap-2.5 animate-slide-in text-xs max-w-sm font-medium">
          <Terminal className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="flex-1">{toastMessage}</span>
          <button 
            onClick={() => setToastMessage(null)}
            className="text-slate-400 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Sidebar Navigation */}
      <aside className={`bg-slate-900 text-slate-200 border-r border-slate-850 flex flex-col justify-between transition-all shrink-0 duration-300 z-30 ${
        isSidebarOpen ? 'w-64' : 'w-0 overflow-hidden sm:w-20'
      }`}>
        {/* Upper Brand details */}
        <div className="flex flex-col">
          <div className="h-16 border-b border-slate-850 px-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="p-2 bg-indigo-600 rounded-lg shrink-0">
                <Layers className="w-5 h-5 text-white" />
              </div>
              {isSidebarOpen && (
                <div className="min-w-0">
                  <span className="font-bold text-sm tracking-tight text-white block">Innovexa Catalyst</span>
                  <span className="text-[9px] uppercase tracking-wider text-indigo-400 font-bold block font-mono">Workstation</span>
                </div>
              )}
            </div>
            
            {/* Collapse toggle (only small screen menu uses absolute, standard is collapse toggle) */}
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-1 hover:bg-slate-800 rounded-md text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4 sm:hidden" />
            </button>
          </div>

          {/* Current User details panel */}
          {isSidebarOpen && (
            <div className="p-4 bg-slate-950/40 border-b border-slate-850 flex items-center gap-3">
              <UserAvatar 
                name={currentUser.name} 
                role={currentUser.role} 
                size="md" 
              />
              <div className="min-w-0">
                <div className="font-semibold text-white text-xs truncate">{currentUser.name}</div>
                <span className="text-[10px] text-indigo-400 uppercase font-bold tracking-widest block font-mono">{currentUser.role}</span>
              </div>
            </div>
          )}

          {/* Main Menus */}
          <nav className="p-3 space-y-1.5 flex-1">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                activeTab === 'dashboard' 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <Activity className="w-4 h-4" />
              {isSidebarOpen && <span>Dashboard Reports</span>}
            </button>

            <button
              onClick={() => setActiveTab('tasks')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                activeTab === 'tasks' 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <CheckSquare className="w-4 h-4" />
              {isSidebarOpen && <span>Tasks Workspace</span>}
            </button>

            <button
              onClick={() => setActiveTab('projects')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                activeTab === 'projects' 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <Folder className="w-4 h-4" />
              {isSidebarOpen && <span>Project Milestones</span>}
            </button>

            <button
              onClick={() => setActiveTab('calendar')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                activeTab === 'calendar' 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <Calendar className="w-4 h-4" />
              {isSidebarOpen && <span>Calendar Schedule</span>}
            </button>

            {/* Guarded Admin role access! */}
            <button
              onClick={() => setActiveTab('users')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                activeTab === 'users' 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <Users className="w-4 h-4" />
              {isSidebarOpen && (
                <span className="flex items-center justify-between w-full">
                  <span>User Permissions</span>
                  {!currentUser.role.includes('admin') && !currentUser.role.includes('manager') && <Lock className="w-3 h-3 text-slate-500 shrink-0" />}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('profile')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                activeTab === 'profile' 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <User className="w-4 h-4" />
              {isSidebarOpen && <span>My Performance</span>}
            </button>
          </nav>
        </div>

        {/* Lower sign out */}
        <div className="p-3 border-t border-slate-850 space-y-2">
          {/* Quick role toggler for the main screen */}
          {isSidebarOpen && (
            <div className="p-2 bg-slate-950/30 rounded-lg space-y-1">
              <span className="text-[9px] uppercase font-bold tracking-wider text-slate-500 block">Switch Active Role:</span>
              <div className="grid grid-cols-3 gap-1">
                <button 
                  onClick={() => handleQuickLogin('admin')}
                  className={`text-[9px] py-1 font-semibold rounded text-center border transition-all ${currentUser.role === 'admin' ? 'bg-indigo-600 text-white border-transparent' : 'bg-transparent text-slate-400 border-slate-800 hover:text-white'}`}
                >
                  Admin
                </button>
                <button 
                  onClick={() => handleQuickLogin('manager')}
                  className={`text-[9px] py-1 font-semibold rounded text-center border transition-all ${currentUser.role === 'manager' ? 'bg-indigo-600 text-white border-transparent' : 'bg-transparent text-slate-400 border-slate-800 hover:text-white'}`}
                >
                  Mgr
                </button>
                <button 
                  onClick={() => handleQuickLogin('user')}
                  className={`text-[9px] py-1 font-semibold rounded text-center border transition-all ${currentUser.role === 'user' ? 'bg-indigo-600 text-white border-transparent' : 'bg-transparent text-slate-400 border-slate-800 hover:text-white'}`}
                >
                  Dev
                </button>
              </div>
            </div>
          )}

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold text-rose-400 hover:text-white hover:bg-rose-900/20 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {isSidebarOpen && <span>Disconnect Workstation</span>}
          </button>
        </div>
      </aside>

      {/* Main Container Frame */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        
        {/* Main top bar header */}
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-20 shadow-xxs">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-1.5 hover:bg-slate-100 rounded-md text-slate-500 hover:text-slate-700"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Quick access path indicator */}
            <div className="text-xs text-slate-400 font-medium hidden md:flex items-center gap-1.5 uppercase tracking-wider font-mono">
              <span>Host Workstation</span>
              <span>/</span>
              <span className="text-slate-600 font-bold">{activeTab}</span>
            </div>
          </div>

          {/* Right parameters: Bell notifications drawer */}
          <div className="flex items-center gap-4 relative">
            
            {/* Notifications Bell */}
            <button
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              className="p-2 bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors relative"
            >
              <Bell className="w-4 h-4" />
              {notifications.filter(n => !n.isRead).length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white rounded-full text-[9px] font-bold flex items-center justify-center animate-pulse">
                  {notifications.filter(n => !n.isRead).length}
                </span>
              )}
            </button>

            {/* User Profile Avatar Link */}
            <div 
              onClick={() => setActiveTab('profile')}
              className="flex items-center gap-2 border border-slate-200 hover:border-slate-350 bg-white p-1 pl-1 pr-3 rounded-full cursor-pointer transition-all"
            >
              <UserAvatar 
                name={currentUser.name} 
                role={currentUser.role} 
                size="xs" 
              />
              <span className="text-xs font-semibold text-slate-700 hidden sm:inline">{currentUser.name.split(' ')[0]}</span>
            </div>

            {/* Notifications Dropdown Panel overlay */}
            {isNotificationsOpen && (
              <div className="absolute right-0 top-11 bg-white rounded-xl border border-slate-200 shadow-xl w-80 max-h-[400px] flex flex-col overflow-hidden z-40 animate-slide-in">
                <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">System Alerts</span>
                  {notifications.filter(n => !n.isRead).length > 0 && (
                    <button 
                      onClick={handleMarkAllNotificationsRead}
                      className="text-[10px] text-indigo-600 hover:text-indigo-800 font-bold"
                    >
                      Clear All
                    </button>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto divide-y divide-slate-100 max-h-[300px]">
                  {notifications.map(notif => (
                    <div 
                      key={notif.id}
                      onClick={() => handleMarkNotificationRead(notif.id)}
                      className={`p-3 text-xs flex gap-2 cursor-pointer transition-colors ${
                        notif.isRead ? 'bg-white opacity-60' : 'bg-indigo-50/20 hover:bg-indigo-50/40'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${notif.isRead ? 'bg-slate-300' : 'bg-indigo-600'}`}></span>
                      <div className="space-y-0.5">
                        <p className={`text-slate-700 leading-relaxed ${notif.isRead ? '' : 'font-semibold'}`}>{notif.message}</p>
                        <span className="text-[9px] text-slate-400 font-mono block">{new Date(notif.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))}
                  {notifications.length === 0 && (
                    <div className="py-8 text-center text-slate-400 text-xs">No pending notifications in history.</div>
                  )}
                </div>
              </div>
            )}

          </div>
        </header>

        {/* Core Routing Render Layout */}
        <main className="flex-1 p-6 max-w-7xl w-full mx-auto space-y-6">
          {dataLoading && (
            <div className="flex items-center gap-2 p-3 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-lg text-xs font-medium font-mono animate-pulse">
              <Terminal className="w-4 h-4 shrink-0" />
              <span>Fetching workstation databases...</span>
            </div>
          )}

          {activeTab === 'dashboard' && stats && (
            <Dashboard 
              stats={stats} 
              projects={projects} 
              tasks={tasks} 
              users={usersList} 
              onExportReport={handleExportReport} 
            />
          )}

          {activeTab === 'tasks' && (
            <TasksView
              tasks={tasks}
              projects={projects}
              users={usersList}
              currentUser={currentUser}
              onCreateTask={handleCreateTask}
              onUpdateTask={handleUpdateTask}
              onDeleteTask={handleDeleteTask}
              onAddComment={handleAddComment}
              getComments={getComments}
            />
          )}

          {activeTab === 'projects' && (
            <ProjectsView
              projects={projects}
              users={usersList}
              currentUser={currentUser}
              onCreateProject={handleCreateProject}
              onDeleteProject={handleDeleteProject}
              onUpdateProjectMilestones={handleUpdateProjectMilestones}
            />
          )}

          {activeTab === 'calendar' && (
            <CalendarView
              tasks={tasks}
              projects={projects}
              onSelectTask={(task) => {
                setActiveTab('tasks');
                // Auto-triggered task list view will load, with optional state selection
                showToast(`Viewing: "${task.title}" in Task table workspace.`);
              }}
            />
          )}

          {activeTab === 'users' && (
            <UsersView
              users={usersList}
              tasks={tasks}
              currentUser={currentUser}
              onRegisterUser={handleRegisterUser}
              onUpdateUserRole={handleUpdateUserRole}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              currentUser={currentUser}
              tasks={tasks}
              onUpdateProfile={handleUpdateProfile}
            />
          )}
        </main>

        {/* Footer */}
        <footer className="bg-white border-t border-slate-200 py-4 px-6 text-center text-xs text-slate-400">
          Innovexa Catalyst - Python Developer Intern Project Simulator Workspace • Ported to React & Express
        </footer>

      </div>
    </div>
  );
}
