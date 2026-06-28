# Innovexa Catalyst • Smart Task Manager
### *Python Developer Intern Project Simulator & Workstation*

Welcome to **Innovexa Catalyst**, a feature-rich, robust, and highly secure Task Management Web Application designed to organize tasks, projects, milestones, and user roles within an enterprise ecosystem. This project perfectly simulates the backend design of a python-driven **Django + PostgreSQL** platform, ported to a highly responsive and unified full-stack **React + Node.js (Express)** runtime context to facilitate zero-setup instant browser execution.

---

## 🗺️ System Architecture & Workflow

Innovexa Catalyst employs a decoupled, full-stack client-server architecture. The user interface communicates with a robust RESTful JSON and SQLite database state engine.

```
       [ Client Interface: React 18 + Tailwind CSS ]
                            │
               (Secure JWT Bearer Authorize)
                            ▼
     [ RESTful Backend Server: Express.js (Node / Python Port) ]
         │                  │                       │
         ▼                  ▼                       ▼
 ┌───────────────┐  ┌───────────────┐      ┌─────────────────┐
 │ Auth Guard    │  │ Analytics     │      │ Real-Time       │
 │ & RBAC Policy │  │ Aggregator    │      │ Event Poller    │
 └───────────────┘  └───────────────┘      └─────────────────┘
         │                  │                       │
         └─────────┬────────┴───────────────────────┘
                   ▼
     [ Durable Database Disk File Store: db.json ]
```

### Core Execution Workflow
1. **Identify Provisioning**: Users connect to the workstation by authenticating. The system verifies their hashed credentials and hands back a secure cryptographically signed **JWT Session Token**.
2. **Role-Based Access Control (RBAC)**: Middleware intercepts all state manipulations and queries. Administrators hold sovereign control; Managers coordinate projects, priorities, and assign teams; Users log in to claim, discuss, and check out tasks.
3. **Milestone Propulsion**: High-level corporate projects are broken down into granular chronological tasks and milestones. State updates on tasks automatically propagate completion ratios across their parent milestones.
4. **Asynchronous Polling**: A live telemetry mechanism polls for real-time task adjustments, alerts, and system-wide notifications every few seconds to keep the workforce synchronized.

---

## 🎨 Entity-Relationship (ER) Diagram

The system's underlying schema maps complex relationships between identities, deliverables, timelines, and communications:

```
  ┌─────────────────────────────────┐
  │              USER               │
  ├─────────────────────────────────┤
  │  pk  │ id : TEXT (UUID)         │◄────────┐
  │      │ name : TEXT              │         │
  │      │ email : TEXT (UNIQUE)    │         │ (1:N Creator / Member)
  │      │ password : TEXT (HASHED) │         │
  │      │ role : ENUM (RoleType)   │         │
  │      │ created_at : TIMESTAMP   │         │
  └───┬─────────────────────────────┘         │
      │                                       │
      │ (1:N Creator / Assignee)              │
      ├──────────────────────────────┐        │
      ▼                              ▼        │
  ┌─────────────────────────────┐  ┌──────────┴──────────────────┐
  │            TASK             │  │           PROJECT           │
  ├─────────────────────────────┤  ├─────────────────────────────┤
  │  pk  │ id : TEXT            │  │  pk  │ id : TEXT            │
  │  fk  │ project_id : TEXT    │◄─┼──────│ name : TEXT          │
  │  fk  │ assigned_to : TEXT   │  │      │ description : TEXT   │
  │      │ title : TEXT         │  │  fk  │ created_by : TEXT    │
  │      │ description : TEXT   │  │      │ members : TEXT[]     │
  │      │ status : ENUM        │  │      │ milestones : JSONB   │
  │      │ priority : ENUM      │  │      │ created_at : TIMESTAMP│
  │      │ due_date : TEXT      │  └─────────────────────────────┘
  │      │ created_at :TIMESTAMP│
  └───┬─────────────────────────┘
      │
      │ (1:N Parent Task)
      ▼
  ┌─────────────────────────────┐  ┌─────────────────────────────┐
  │           COMMENT           │  │        NOTIFICATION         │
  ├─────────────────────────────┤  ├─────────────────────────────┤
  │  pk  │ id : TEXT            │  │  pk  │ id : TEXT            │
  │  fk  │ task_id : TEXT       │  │  fk  │ user_id : TEXT       │
  │  fk  │ user_id : TEXT       │  │      │ message : TEXT       │
  │      │ comment : TEXT       │  │      │ is_read : BOOLEAN    │
  │      │ created_at :TIMESTAMP│  │      │ created_at :TIMESTAMP│
  └─────────────────────────────┘  └─────────────────────────────┘
```

---

## 🛠️ Complete Tech Stack

| Layer | Technology | Role & Implementation Details |
| :--- | :--- | :--- |
| **Backend Framework** | **Node.js (Express.js)** | Simulates **Django REST Framework (DRF)**. Serves API endpoints, authenticates tokens, and guards user roles. |
| **Frontend Framework** | **React 18 & Vite** | SPA with strict component modularity, fluid state synchronization, and dynamic interface rendering. |
| **Design & Styling** | **Tailwind CSS** | Premium customized design system featuring high-contrast layout grids, smooth UI transitions, and fully responsive layouts. |
| **Theming & Avatars** | **Custom CSS Gradients**| 100% face-free dynamic animated vector profile bubbles indicating role permissions with beautiful animations. |
| **Iconography** | **Lucide React** | Sleek, standardized UI vector indicators. |
| **Database Connectivity**| **JSON File Database Engine** | Simulates native **PostgreSQL** storage with persistent read/write capabilities on disk to allow offline-ready sandboxed runtimes. |
| **Asynchronous Core** | **Event Polling** | Polling triggers that mimic **Celery + Redis** message brokers for sending automated system alerts. |

---

## 📦 Modular Functional Breakdown

### 🔐 1. Authentication & Security Module
- **JWT Authorization**: Protects paths using HTTP Bearer Authentication tokens.
- **Dynamic Role Customization**: Distinguishes system actions between:
  - `Admin`: Oversees system logs, manages corporate roles, provisions credentials, and alters project hierarchies.
  - `Manager`: Allocates tasks, sets deadlines, establishes milestones, and audits overall workflow velocity.
  - `User (Developer)`: Focuses on individual execution, logs status changes, and participates in discussion threads.

### 📋 2. Task Workspace Module
- **Dual Visual Modes**: Seamless hot-swapping between structured list matrices and visual **Kanban Boards**.
- **Execution States**: Tasks flow dynamically through three core states: `To Do`, `In Play (In Progress)`, and `Done (Completed)`.
- **Chronological Audits**: Each task features a linear history tracking the exact team member who created, updated, or finalized the target action.

### 📁 3. Project & Milestone Module
- **Corporate Alignment**: Groups tasks inside project containers to measure the overall completion percentage.
- **Interactive Checklists**: Milestones can be verified, edited, or appended on-the-fly to visualize team velocity.

### 🔔 4. Live Notification & Alert Module
- **Event Poller**: Sends unobtrusive toast notifications whenever another team member updates a task or modifies a deadline.
- **Telemetry Read Status**: Global alert box allows clearing notifications individually or in batches.

### 📊 5. Report & Analytics Module
- **Executive Visual Dashboards**: Real-time charts analyzing project status distributions, individual workloads, and outstanding priority levels.
- **Data Export Matrix**: Supports exporting tasks directly into fully compliant **CSV sheets** or overall structural **JSON backups** with one-click triggers.

---

## 🚦 API Endpoint Matrix

The backend supports a comprehensive RESTful API conforming to Django REST standards:

| Method | Endpoint | Authorization | Description |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/register` | Public | Register and provision a new workstation identity |
| **POST** | `/api/login` | Public | Authenticate credentials and receive Bearer Token |
| **GET** | `/api/tasks` | Bearer Token | Query all tasks matching user's permissions |
| **POST** | `/api/tasks` | Bearer Token | Create and assign a new deliverable task |
| **PUT** | `/api/tasks/:id` | Bearer Token | Update status, priorities, or description metadata |
| **DELETE**| `/api/tasks/:id` | Bearer Token | Purge task from workspace (Manager/Admin only) |
| **POST** | `/api/tasks/:id/comments` | Bearer Token | Post discussion comment under specific task |
| **GET** | `/api/projects` | Bearer Token | Fetch high-level corporate projects and milestones |
| **GET** | `/api/analytics` | Bearer Token | Access aggregate statistics for real-time dashboards |

---

## ⚡ Non-Functional Requirements (NFRs)

- **Responsive Adaptability**: Full fluid mobile-to-desktop layout support with interactive touch targets.
- **Security Protocols**: Standard JWT signatures, local profile credential encryption, and role-based route protection.
- **Robustness & Error Handling**: Graceful fallback boundaries for API delays, clear field validations, and robust local database read/write checks.
- **Visual Contrast & Accessibility**: Sleek off-white and charcoal design with high-contrast text ratios for optimal reading comfort.

---

## ✨ Premium Workstation Extras (Simulator Bonus)
- **Interactive Persona Swapper**: Toggle between preloaded credentials (**Sarah Mitchell** as Admin, **David Chen** as Manager, **Elena Rostova** as Developer) to instantly test differing workspace behaviors.
- **Live Task Exporters**: Native client-side file generators that assemble CSV sheets or complete system JSON state files automatically.
- **Aesthetic Pairings**: Pristine typography using Google Fonts (**Inter** and **JetBrains Mono**).
