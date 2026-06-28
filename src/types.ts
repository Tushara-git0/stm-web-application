export type UserRole = 'admin' | 'manager' | 'user';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  password?: string;
  avatarUrl?: string;
}

export interface Milestone {
  id: string;
  title: string;
  dueDate: string;
  status: 'pending' | 'completed';
}

export interface Project {
  id: string;
  name: string;
  description: string;
  createdBy: string; // User ID
  createdByName?: string;
  createdAt: string;
  members: string[]; // User IDs
  milestones: Milestone[];
}

export type TaskStatus = 'todo' | 'in_progress' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface ActivityLog {
  id: string;
  action: string; // e.g. "created task", "changed status to completed", "added comment"
  userId: string;
  userName: string;
  timestamp: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  projectId: string;
  projectName?: string;
  assignedTo: string; // User ID
  assignedToName?: string;
  assignedToAvatar?: string;
  createdAt: string;
  activityLog: ActivityLog[];
}

export interface Comment {
  id: string;
  taskId: string;
  userId: string;
  userName: string;
  comment: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string; // Recipient
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface DashboardStats {
  totalTasks: number;
  inProgressTasks: number;
  completedTasks: number;
  overdueTasks: number;
  statusDistribution: { name: string; value: number }[];
  priorityDistribution: { name: string; value: number }[];
  productivityTrend: { date: string; completed: number; created: number }[];
}
