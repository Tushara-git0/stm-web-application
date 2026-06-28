import React, { useState } from 'react';
import { 
  UserCheck, 
  UserPlus, 
  Mail, 
  ShieldAlert, 
  Trash2, 
  Award,
  AlertCircle,
  X,
  UserCheck2,
  Users
} from 'lucide-react';
import { User, UserRole, Task } from '../types';
import UserAvatar from './UserAvatar';

interface UsersViewProps {
  users: User[];
  tasks: Task[];
  currentUser: User;
  onRegisterUser: (user: Partial<User>) => Promise<void>;
  onUpdateUserRole: (userId: string, role: UserRole) => Promise<void>;
}

export default function UsersView({
  users,
  tasks,
  currentUser,
  onRegisterUser,
  onUpdateUserRole
}: UsersViewProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('user');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const isAdmin = currentUser.role === 'admin';
  const isManagerOrAdmin = currentUser.role === 'manager' || currentUser.role === 'admin';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) {
      setError('Name, email, and password are required.');
      return;
    }
    setLoading(true);
    setError('');

    try {
      await onRegisterUser({ name, email, password, role });
      setName('');
      setEmail('');
      setPassword('');
      setRole('user');
      setShowAddModal(false);
    } catch (err: any) {
      setError(err.message || 'Failed to create user');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId: string, nextRole: UserRole) => {
    try {
      await onUpdateUserRole(userId, nextRole);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 font-sans">User & Role Control</h1>
          <p className="text-sm text-slate-500 font-sans">Audit active system roles, assign permissions, and provision new accounts.</p>
        </div>
        <div>
          {isManagerOrAdmin ? (
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-all hover:translate-y-[-1px]"
            >
              <UserPlus className="w-4 h-4" />
              Provision Account
            </button>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-500 bg-slate-100 rounded-md border border-slate-200">
              <ShieldAlert className="w-3.5 h-3.5" />
              Provisioning Restricted
            </div>
          )}
        </div>
      </div>

      {/* Grid of users */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {users.map(user => {
          const userTasks = tasks.filter(t => t.assignedTo === user.id);
          const activeTasks = userTasks.filter(t => t.status !== 'completed').length;
          const completedTasks = userTasks.filter(t => t.status === 'completed').length;

          return (
            <div key={user.id} className="bg-white rounded-xl border border-slate-200 shadow-xxs p-5 flex flex-col justify-between hover:border-slate-350 transition-all">
              <div className="space-y-4">
                {/* Header profile info */}
                <div className="flex items-center gap-3">
                  <UserAvatar 
                    name={user.name} 
                    role={user.role} 
                    size="lg" 
                  />
                  <div className="min-w-0">
                    <h3 className="font-semibold text-slate-900 text-base truncate">{user.name}</h3>
                    <span className="text-xs text-slate-400 font-mono block truncate">{user.email}</span>
                  </div>
                </div>

                {/* Role badge selector */}
                <div className="flex items-center justify-between text-xs border-t border-slate-100 pt-3">
                  <span className="text-slate-400 font-medium">System Access Role:</span>
                  
                  {isAdmin && user.id !== currentUser.id ? (
                    <select
                      value={user.role}
                      onChange={e => handleRoleChange(user.id, e.target.value as UserRole)}
                      className="text-xs font-semibold px-2 py-1 border border-slate-300 rounded bg-white hover:border-indigo-500 focus:outline-none cursor-pointer"
                    >
                      <option value="user">User/Dev</option>
                      <option value="manager">Manager</option>
                      <option value="admin">Admin</option>
                    </select>
                  ) : (
                    <span className={`px-2 py-0.5 rounded text-xxs font-bold uppercase tracking-wider border ${
                      user.role === 'admin' 
                        ? 'bg-rose-50 text-rose-700 border-rose-200' 
                        : user.role === 'manager' 
                        ? 'bg-amber-50 text-amber-700 border-amber-200' 
                        : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                    }`}>
                      {user.role}
                    </span>
                  )}
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 text-center text-xs">
                  <div className="bg-slate-50 p-2 rounded border border-slate-100">
                    <span className="text-xxs text-slate-400 font-medium block">Active Tasks</span>
                    <span className="font-bold text-slate-800 text-sm">{activeTasks}</span>
                  </div>
                  <div className="bg-slate-50 p-2 rounded border border-slate-100">
                    <span className="text-xxs text-slate-400 font-medium block">Completed Tasks</span>
                    <span className="font-bold text-slate-800 text-sm">{completedTasks}</span>
                  </div>
                </div>
              </div>

              {/* Action notice */}
              <div className="text-[10px] text-slate-400 font-mono mt-4 text-right">
                ID: {user.id} {user.id === currentUser.id && '(Logged in)'}
              </div>
            </div>
          );
        })}
      </div>

      {/* PROVISION ACCOUNT MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xl max-w-md w-full">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-semibold text-slate-900 text-lg flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-indigo-600" />
                Provision Active Account
              </h2>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-50 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && (
                <div className="p-3 bg-rose-50 border border-rose-100 text-rose-700 rounded-lg text-xs flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Richard Hendricks"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                />
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. richard@hooli.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                />
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Login Password *</label>
                <input
                  type="password"
                  required
                  placeholder="Enter secure initial login passcode"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                />
              </div>

              {/* System Role */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Initial System Role</label>
                <select
                  value={role}
                  onChange={e => setRole(e.target.value as UserRole)}
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                >
                  <option value="user">User (Developer Role)</option>
                  <option value="manager">Manager (Assign Projects & Tasks)</option>
                  <option value="admin">Administrator (Complete Workspace Rights)</option>
                </select>
              </div>

              {/* Actions */}
              <div className="border-t border-slate-100 pt-4 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-all disabled:opacity-50"
                >
                  {loading ? 'Provisioning...' : 'Provision Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
