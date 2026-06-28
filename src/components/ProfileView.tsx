import React, { useState } from 'react';
import { 
  User, 
  Mail, 
  Lock, 
  Award, 
  CheckCircle2, 
  Layers, 
  Clock,
  Sparkles,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { User as UserType, Task } from '../types';
import UserAvatar from './UserAvatar';

interface ProfileViewProps {
  currentUser: UserType;
  tasks: Task[];
  onUpdateProfile: (name: string, email: string) => Promise<void>;
}

export default function ProfileView({ currentUser, tasks, onUpdateProfile }: ProfileViewProps) {
  const [name, setName] = useState(currentUser.name);
  const [email, setEmail] = useState(currentUser.email);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const assignedTasks = tasks.filter(t => t.assignedTo === currentUser.id);
  const completedTasks = assignedTasks.filter(t => t.status === 'completed').length;
  const inProgressTasks = assignedTasks.filter(t => t.status === 'in_progress').length;
  const todoTasks = assignedTasks.filter(t => t.status === 'todo').length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) {
      setError('Name and Email cannot be empty.');
      return;
    }
    setLoading(true);
    setError('');
    setMessage('');

    try {
      await onUpdateProfile(name, email);
      setMessage('Profile updated successfully!');
    } catch (err: any) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="border-b border-slate-100 pb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 font-sans">Profile & Performance</h1>
        <p className="text-sm text-slate-500 font-sans">Manage your personal credentials, and audit your execution metrics.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Profile Card & Avatar */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xxs p-6 flex flex-col items-center text-center space-y-4">
          <div className="relative">
            <UserAvatar 
              name={currentUser.name} 
              role={currentUser.role} 
              size="xl" 
            />
            <div className="absolute bottom-0 right-0 p-1.5 bg-indigo-600 rounded-full border-2 border-white shadow-sm text-white z-20">
              <Award className="w-4 h-4" />
            </div>
          </div>

          <div className="space-y-1">
            <h2 className="font-bold text-slate-900 text-lg">{currentUser.name}</h2>
            <span className="text-xs text-slate-400 font-mono">{currentUser.email}</span>
          </div>

          <div className="pt-2 w-full">
            <span className="inline-flex px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border bg-indigo-50 border-indigo-200 text-indigo-700">
              {currentUser.role} Level Access
            </span>
          </div>

          <div className="w-full border-t border-slate-100 pt-4 grid grid-cols-3 gap-1 text-center text-xs">
            <div>
              <span className="text-slate-400 text-xxs font-semibold uppercase block">To Do</span>
              <span className="font-bold text-slate-800 text-base">{todoTasks}</span>
            </div>
            <div>
              <span className="text-slate-400 text-xxs font-semibold uppercase block">In Play</span>
              <span className="font-bold text-slate-800 text-base text-blue-600">{inProgressTasks}</span>
            </div>
            <div>
              <span className="text-slate-400 text-xxs font-semibold uppercase block">Done</span>
              <span className="font-bold text-slate-800 text-base text-emerald-600">{completedTasks}</span>
            </div>
          </div>
        </div>

        {/* Edit profile credentials */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xxs p-6 md:col-span-2 space-y-5">
          <h3 className="font-semibold text-slate-900 text-base">Account Configuration</h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-rose-50 border border-rose-100 text-rose-700 rounded-lg text-xs flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {message && (
              <div className="p-3 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-lg text-xs flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{message}</span>
              </div>
            )}

            {/* Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-slate-400" />
                Your Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
              />
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                Email Address (Credentials)
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
              />
            </div>

            {/* Access Role (read only) */}
            <div className="space-y-1.5 opacity-70">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-slate-400" />
                Authorized Security Role
              </label>
              <input
                type="text"
                disabled
                value={currentUser.role.toUpperCase()}
                className="w-full text-xs font-semibold border border-slate-300 bg-slate-50 text-slate-600 rounded-lg px-3 py-2 cursor-not-allowed uppercase"
              />
            </div>

            <div className="border-t border-slate-100 pt-4 flex items-center justify-end">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-all disabled:opacity-50"
              >
                {loading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                {loading ? 'Saving Changes...' : 'Save Configuration'}
              </button>
            </div>
          </form>
        </div>

      </div>
    </div>
  );
}
