import fs from 'fs';
import path from 'path';
import { User, Project, Task, Comment, Notification } from '../src/types';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

interface DatabaseSchema {
  users: User[];
  projects: Project[];
  tasks: Task[];
  comments: Comment[];
  notifications: Notification[];
}

const DEFAULT_USERS: User[] = [
  {
    id: 'u-1',
    name: 'Sarah Mitchell',
    email: 'admin@innovexa.com',
    role: 'admin',
    password: 'password123', // Clean, simple for local run
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150'
  },
  {
    id: 'u-2',
    name: 'David Chen',
    email: 'manager@innovexa.com',
    role: 'manager',
    password: 'password123',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'
  },
  {
    id: 'u-3',
    name: 'Elena Rostova',
    email: 'user@innovexa.com',
    role: 'user',
    password: 'password123',
    avatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150'
  },
  {
    id: 'u-4',
    name: 'Marcus Brody',
    email: 'marcus@innovexa.com',
    role: 'user',
    password: 'password123',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150'
  }
];

const DEFAULT_PROJECTS: Project[] = [
  {
    id: 'p-1',
    name: 'Innovexa Catalyst Platform',
    description: 'Developing the core enterprise platform with Django REST backend and modern React interface.',
    createdBy: 'u-2',
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    members: ['u-1', 'u-2', 'u-3', 'u-4'],
    milestones: [
      { id: 'm-1', title: 'Database Design Completed', dueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), status: 'completed' },
      { id: 'm-2', title: 'API Endpoints Alpha', dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(), status: 'pending' },
      { id: 'm-3', title: 'Frontend Dashboard Integration', dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(), status: 'pending' }
    ]
  },
  {
    id: 'p-2',
    name: 'Cloud Security Compliance',
    description: 'Ensure role-based access control policies, JWT token security, and comprehensive route guarding are implemented.',
    createdBy: 'u-1',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    members: ['u-1', 'u-2', 'u-3'],
    milestones: [
      { id: 'm-4', title: 'RBAC Policy Audit', dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), status: 'completed' },
      { id: 'm-5', title: 'JWT Signatures & Refresh Schemes', dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(), status: 'pending' }
    ]
  }
];

const DEFAULT_TASKS: Task[] = [
  {
    id: 't-1',
    title: 'Design Database Schema',
    description: 'Establish normalized ER diagram and map user roles to tables. Configure primary and foreign keys.',
    status: 'completed',
    priority: 'high',
    dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    projectId: 'p-1',
    assignedTo: 'u-3',
    createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
    activityLog: [
      { id: 'al-1', action: 'Created task', userId: 'u-2', userName: 'David Chen', timestamp: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString() },
      { id: 'al-2', action: 'Changed status to In Progress', userId: 'u-3', userName: 'Elena Rostova', timestamp: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString() },
      { id: 'al-3', action: 'Changed status to Completed', userId: 'u-3', userName: 'Elena Rostova', timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() }
    ]
  },
  {
    id: 't-2',
    title: 'Develop REST API',
    description: 'Build backend routes for users, projects, tasks, comments, and analytics reporting.',
    status: 'in_progress',
    priority: 'high',
    dueDate: new Date().toISOString().split('T')[0], // Due Today
    projectId: 'p-1',
    assignedTo: 'u-3',
    createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
    activityLog: [
      { id: 'al-4', action: 'Created task', userId: 'u-2', userName: 'David Chen', timestamp: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString() },
      { id: 'al-5', action: 'Changed status to In Progress', userId: 'u-3', userName: 'Elena Rostova', timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString() }
    ]
  },
  {
    id: 't-3',
    title: 'Fix Login Issue',
    description: 'Resolve token expiry callback failures in high-traffic user sessions.',
    status: 'in_progress',
    priority: 'medium',
    dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    projectId: 'p-2',
    assignedTo: 'u-4',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    activityLog: [
      { id: 'al-6', action: 'Created task', userId: 'u-1', userName: 'Sarah Mitchell', timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() }
    ]
  },
  {
    id: 't-4',
    title: 'Code Review & Audit',
    description: 'Conduct peer code review for authentication routers and schema constraints.',
    status: 'todo',
    priority: 'low',
    dueDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    projectId: 'p-1',
    assignedTo: 'u-2',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    activityLog: [
      { id: 'al-7', action: 'Created task', userId: 'u-1', userName: 'Sarah Mitchell', timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() }
    ]
  },
  {
    id: 't-5',
    title: 'Milestone Review',
    description: 'Check progress on alpha releases and document remaining modules.',
    status: 'todo',
    priority: 'medium',
    dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // Overdue by 1 day
    projectId: 'p-1',
    assignedTo: 'u-2',
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    activityLog: [
      { id: 'al-8', action: 'Created task', userId: 'u-2', userName: 'David Chen', timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString() }
    ]
  }
];

const DEFAULT_COMMENTS: Comment[] = [
  {
    id: 'c-1',
    taskId: 't-2',
    userId: 'u-3',
    userName: 'Elena Rostova',
    comment: 'The user and project endpoints are working perfectly! Now refining tasks and reports filters.',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'c-2',
    taskId: 't-2',
    userId: 'u-2',
    userName: 'David Chen',
    comment: 'Great progress. Please make sure role-based filtering is strictly guarded in the controller layer.',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const DEFAULT_NOTIFICATIONS: Notification[] = [
  {
    id: 'n-1',
    userId: 'u-3',
    message: 'David Chen assigned you to the task: "Develop REST API"',
    isRead: false,
    createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'n-2',
    userId: 'u-4',
    message: 'Sarah Mitchell assigned you to the task: "Fix Login Issue"',
    isRead: false,
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  }
];

export class Database {
  private static data: DatabaseSchema = {
    users: [],
    projects: [],
    tasks: [],
    comments: [],
    notifications: []
  };

  static init() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    if (fs.existsSync(DB_FILE)) {
      try {
        const fileContent = fs.readFileSync(DB_FILE, 'utf-8');
        Database.data = JSON.parse(fileContent);
      } catch (err) {
        console.error('Error reading DB file, resetting to default:', err);
        Database.data = {
          users: DEFAULT_USERS,
          projects: DEFAULT_PROJECTS,
          tasks: DEFAULT_TASKS,
          comments: DEFAULT_COMMENTS,
          notifications: DEFAULT_NOTIFICATIONS
        };
        Database.save();
      }
    } else {
      Database.data = {
        users: DEFAULT_USERS,
        projects: DEFAULT_PROJECTS,
        tasks: DEFAULT_TASKS,
        comments: DEFAULT_COMMENTS,
        notifications: DEFAULT_NOTIFICATIONS
      };
      Database.save();
    }
  }

  static save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(Database.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error saving DB file:', err);
    }
  }

  static getUsers(): User[] {
    return Database.data.users;
  }

  static addUser(user: User) {
    Database.data.users.push(user);
    Database.save();
  }

  static updateUser(userId: string, updates: Partial<User>) {
    const userIndex = Database.data.users.findIndex(u => u.id === userId);
    if (userIndex !== -1) {
      Database.data.users[userIndex] = { ...Database.data.users[userIndex], ...updates };
      Database.save();
      return Database.data.users[userIndex];
    }
    return null;
  }

  static getProjects(): Project[] {
    return Database.data.projects;
  }

  static addProject(project: Project) {
    Database.data.projects.push(project);
    Database.save();
  }

  static updateProject(projectId: string, updates: Partial<Project>) {
    const projectIndex = Database.data.projects.findIndex(p => p.id === projectId);
    if (projectIndex !== -1) {
      Database.data.projects[projectIndex] = { ...Database.data.projects[projectIndex], ...updates };
      Database.save();
      return Database.data.projects[projectIndex];
    }
    return null;
  }

  static deleteProject(projectId: string) {
    Database.data.projects = Database.data.projects.filter(p => p.id !== projectId);
    Database.data.tasks = Database.data.tasks.filter(t => t.projectId !== projectId);
    Database.save();
  }

  static getTasks(): Task[] {
    return Database.data.tasks;
  }

  static addTask(task: Task) {
    Database.data.tasks.push(task);
    Database.save();
  }

  static updateTask(taskId: string, updates: Partial<Task>) {
    const taskIndex = Database.data.tasks.findIndex(t => t.id === taskId);
    if (taskIndex !== -1) {
      Database.data.tasks[taskIndex] = { ...Database.data.tasks[taskIndex], ...updates };
      Database.save();
      return Database.data.tasks[taskIndex];
    }
    return null;
  }

  static deleteTask(taskId: string) {
    Database.data.tasks = Database.data.tasks.filter(t => t.id !== taskId);
    Database.data.comments = Database.data.comments.filter(c => c.taskId !== taskId);
    Database.save();
  }

  static getComments(): Comment[] {
    return Database.data.comments;
  }

  static addComment(comment: Comment) {
    Database.data.comments.push(comment);
    Database.save();
  }

  static getNotifications(): Notification[] {
    return Database.data.notifications;
  }

  static addNotification(notification: Notification) {
    Database.data.notifications.push(notification);
    Database.save();
  }

  static markNotificationAsRead(id: string) {
    const index = Database.data.notifications.findIndex(n => n.id === id);
    if (index !== -1) {
      Database.data.notifications[index].isRead = true;
      Database.save();
    }
  }

  static markAllNotificationsAsRead(userId: string) {
    Database.data.notifications.forEach(n => {
      if (n.userId === userId) {
        n.isRead = true;
      }
    });
    Database.save();
  }
}
