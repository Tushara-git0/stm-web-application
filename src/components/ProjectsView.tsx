import React, { useState } from 'react';
import { 
  FolderPlus, 
  Trash2, 
  Users, 
  Calendar, 
  CheckSquare, 
  Square, 
  Plus, 
  X,
  Lock,
  ArrowRight,
  ClipboardList,
  AlertCircle
} from 'lucide-react';
import { Project, User, Milestone } from '../types';
import UserAvatar from './UserAvatar';

interface ProjectsViewProps {
  projects: Project[];
  users: User[];
  currentUser: User;
  onCreateProject: (name: string, description: string, members: string[], milestones: { title: string; dueDate: string }[]) => Promise<void>;
  onDeleteProject: (id: string) => Promise<void>;
  onUpdateProjectMilestones: (projectId: string, milestones: Milestone[]) => Promise<void>;
}

export default function ProjectsView({
  projects,
  users,
  currentUser,
  onCreateProject,
  onDeleteProject,
  onUpdateProjectMilestones
}: ProjectsViewProps) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [milestones, setMilestones] = useState<{ title: string; dueDate: string }[]>([]);
  const [newMilestoneTitle, setNewMilestoneTitle] = useState('');
  const [newMilestoneDueDate, setNewMilestoneDueDate] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const isAuthorizedToCreate = currentUser.role === 'admin' || currentUser.role === 'manager';

  const handleAddMilestone = () => {
    if (!newMilestoneTitle) return;
    setMilestones([...milestones, { 
      title: newMilestoneTitle, 
      dueDate: newMilestoneDueDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    }]);
    setNewMilestoneTitle('');
    setNewMilestoneDueDate('');
  };

  const handleRemoveMilestone = (idx: number) => {
    setMilestones(milestones.filter((_, i) => i !== idx));
  };

  const toggleMemberSelection = (userId: string) => {
    if (selectedMembers.includes(userId)) {
      setSelectedMembers(selectedMembers.filter(id => id !== userId));
    } else {
      setSelectedMembers([...selectedMembers, userId]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !description) {
      setError('Project Name and Description are required.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await onCreateProject(name, description, selectedMembers, milestones);
      setName('');
      setDescription('');
      setSelectedMembers([]);
      setMilestones([]);
      setShowCreateModal(false);
    } catch (err: any) {
      setError(err.message || 'Failed to create project');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleMilestone = async (project: Project, milestoneId: string) => {
    const updatedMilestones = project.milestones.map(m => {
      if (m.id === milestoneId) {
        return { ...m, status: (m.status === 'completed' ? 'pending' : 'completed') as 'pending' | 'completed' };
      }
      return m;
    });
    await onUpdateProjectMilestones(project.id, updatedMilestones);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 font-sans">Project Management</h1>
          <p className="text-sm text-slate-500 font-sans">Create and manage team workspaces, milestones, and member access.</p>
        </div>
        <div>
          {isAuthorizedToCreate ? (
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-all hover:translate-y-[-1px]"
            >
              <FolderPlus className="w-4 h-4" />
              New Project
            </button>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-500 bg-slate-100 rounded-md border border-slate-200">
              <Lock className="w-3 h-3" />
              Create Project (Managers/Admins)
            </div>
          )}
        </div>
      </div>

      {/* Grid of Projects */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {projects.map(proj => {
          const totalMilestones = proj.milestones?.length || 0;
          const completedMilestones = proj.milestones?.filter(m => m.status === 'completed').length || 0;
          const completionPct = totalMilestones > 0 
            ? Math.round((completedMilestones / totalMilestones) * 100) 
            : 0;

          return (
            <div key={proj.id} className="bg-white rounded-xl border border-slate-200 shadow-xxs flex flex-col hover:border-slate-300 transition-all">
              <div className="p-6 space-y-4 flex-1">
                {/* Title and delete */}
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                      Project
                    </span>
                    <h3 className="font-semibold text-slate-900 text-lg mt-1">{proj.name}</h3>
                  </div>

                  {(currentUser.role === 'admin' || proj.createdBy === currentUser.id) && (
                    <button
                      onClick={() => {
                        if (confirm('Are you sure you want to delete this project? All associated tasks will be removed.')) {
                          onDeleteProject(proj.id);
                        }
                      }}
                      className="text-slate-400 hover:text-rose-600 p-1 rounded-md hover:bg-rose-50 transition-colors"
                      title="Delete Project"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <p className="text-sm text-slate-600 leading-relaxed font-sans line-clamp-3">{proj.description}</p>

                {/* Team Members */}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                    <Users className="w-3.5 h-3.5" />
                    <span>Project Members ({proj.members?.length || 0})</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {proj.members?.map(memberId => {
                      const member = users.find(u => u.id === memberId);
                      if (!member) return null;
                      return (
                        <div 
                          key={memberId} 
                          className="inline-flex items-center gap-1 bg-slate-50 border border-slate-200 py-0.5 pl-1 pr-2 rounded-full text-xxs font-medium text-slate-600"
                        >
                          <UserAvatar 
                            name={member.name} 
                            role={member.role} 
                            size="xs" 
                          />
                          <span>{member.name}</span>
                          <span className="text-[9px] text-slate-400 capitalize">({member.role})</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Milestones Track */}
                <div className="space-y-2 border-t border-slate-100 pt-3">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                    <span className="flex items-center gap-1.5">
                      <ClipboardList className="w-3.5 h-3.5 text-slate-500" />
                      Milestones
                    </span>
                    <span className="text-slate-500">{completedMilestones}/{totalMilestones} ({completionPct}%)</span>
                  </div>

                  <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                    {proj.milestones?.map(milestone => {
                      const isCompleted = milestone.status === 'completed';
                      return (
                        <div 
                          key={milestone.id} 
                          onClick={() => handleToggleMilestone(proj, milestone.id)}
                          className="flex items-center justify-between p-1.5 rounded-md hover:bg-slate-50/80 cursor-pointer border border-transparent hover:border-slate-150 transition-all text-xs"
                        >
                          <div className="flex items-center gap-2 truncate pr-2">
                            {isCompleted ? (
                              <CheckSquare className="w-4 h-4 text-emerald-500 shrink-0" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-400 shrink-0" />
                            )}
                            <span className={`truncate font-medium ${isCompleted ? 'line-through text-slate-400 font-normal' : 'text-slate-700'}`}>
                              {milestone.title}
                            </span>
                          </div>
                          <span className={`text-[10px] shrink-0 font-medium font-mono ${isCompleted ? 'text-slate-400' : 'text-indigo-600'}`}>
                            {new Date(milestone.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                          </span>
                        </div>
                      );
                    })}
                    {totalMilestones === 0 && (
                      <div className="text-center py-4 text-slate-400 text-xs font-sans">No milestones declared yet.</div>
                    )}
                  </div>
                </div>
              </div>

              {/* Card Footer detail */}
              <div className="px-6 py-3 bg-slate-50 rounded-b-xl border-t border-slate-100 text-xxs text-slate-400 flex items-center justify-between">
                <span>Created: {new Date(proj.createdAt).toLocaleDateString()}</span>
                <span>ID: {proj.id}</span>
              </div>
            </div>
          );
        })}

        {projects.length === 0 && (
          <div className="col-span-full bg-white rounded-xl border border-dashed border-slate-300 py-16 text-center space-y-3">
            <ClipboardList className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="font-semibold text-slate-700 text-base">No Projects Found</h3>
            <p className="text-sm text-slate-400 max-w-sm mx-auto">
              Get started by creating a dedicated project workspace to organize your tasks, team members, and timelines.
            </p>
          </div>
        )}
      </div>

      {/* Creation Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-semibold text-slate-900 text-lg flex items-center gap-2">
                <FolderPlus className="w-5 h-5 text-indigo-600" />
                Create New Project Workspace
              </h2>
              <button 
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-50 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 flex-1">
              {error && (
                <div className="p-3 bg-rose-50 border border-rose-100 text-rose-700 rounded-lg text-xs flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Project Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Django Core Backend"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                />
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Description *</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Summarize the core targets and purpose of this project workspace..."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                />
              </div>

              {/* Members Checklist */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 flex items-center justify-between">
                  <span>Assign Team Members</span>
                  <span className="text-[10px] text-slate-400 font-normal">Yourself (Manager) will be included automatically</span>
                </label>
                <div className="border border-slate-200 rounded-lg p-3 max-h-[120px] overflow-y-auto space-y-2 bg-slate-50/50">
                  {users.filter(u => u.id !== currentUser.id).map(user => {
                    const isSelected = selectedMembers.includes(user.id);
                    return (
                      <div 
                        key={user.id}
                        onClick={() => toggleMemberSelection(user.id)}
                        className="flex items-center gap-2 text-xs cursor-pointer p-1 rounded-md hover:bg-white border border-transparent hover:border-slate-150 transition-all"
                      >
                        <input 
                          type="checkbox" 
                          checked={isSelected}
                          readOnly
                          className="rounded text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5"
                        />
                        <UserAvatar 
                          name={user.name} 
                          role={user.role} 
                          size="xs" 
                        />
                        <span className="font-medium text-slate-700">{user.name}</span>
                        <span className="text-[9px] text-slate-400 font-mono capitalize">({user.role})</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Add Milestones */}
              <div className="space-y-2 border-t border-slate-100 pt-3">
                <label className="text-xs font-semibold text-slate-700">Project Milestones</label>
                
                {/* Milestone Inputs Row */}
                <div className="flex gap-2">
                  <div className="flex-1">
                    <input
                      type="text"
                      placeholder="Milestone title (e.g. Database Audit)"
                      value={newMilestoneTitle}
                      onChange={e => setNewMilestoneTitle(e.target.value)}
                      className="w-full text-xs border border-slate-300 rounded-lg px-2 py-1.5 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                    />
                  </div>
                  <div className="w-[120px]">
                    <input
                      type="date"
                      value={newMilestoneDueDate}
                      onChange={e => setNewMilestoneDueDate(e.target.value)}
                      className="w-full text-xs border border-slate-300 rounded-lg px-2 py-1.5 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddMilestone}
                    className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 p-1.5 rounded-lg border border-indigo-200 transition-colors flex items-center justify-center shrink-0"
                    title="Add Milestone"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {/* Milestone Chips list */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {milestones.map((milestone, idx) => (
                    <div 
                      key={idx} 
                      className="inline-flex items-center gap-1.5 bg-indigo-50 border border-indigo-100 px-2 py-1 rounded-md text-xs font-medium text-indigo-800"
                    >
                      <span className="max-w-[150px] truncate">{milestone.title}</span>
                      <span className="text-[9px] text-indigo-500">({milestone.dueDate})</span>
                      <button 
                        type="button" 
                        onClick={() => handleRemoveMilestone(idx)}
                        className="text-indigo-400 hover:text-indigo-600 focus:outline-none"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  {milestones.length === 0 && (
                    <span className="text-slate-400 text-xxs font-sans">No milestones configured for this project yet.</span>
                  )}
                </div>
              </div>

              {/* Submit Buttons */}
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
                  disabled={loading}
                  className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-all disabled:opacity-50"
                >
                  {loading ? 'Creating...' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
