# 🖥️ SaaS Auth Frontend

> Modern, type-safe frontend for the SaaS Auth platform — built with **React 19**, **Vite**, **TypeScript**, and **TailwindCSS v4**.

---

## ✨ Features

- **Authentication Flow** — Login, signup, OTP verification, password reset with token refresh
- **Role-Based UI** — Admin and user views with route-level guards
- **Admin Dashboard** — User management, roles & permissions CRUD, audit log viewer, IP blacklist
- **User Profile** — View/edit profile, change password, manage trusted devices
- **Type-Safe APIs** — Axios client with Zod schema validation on every response
- **Global State** — Zustand stores for auth and UI state
- **Server State** — TanStack React Query with devtools for caching & synchronization
- **Form Handling** — React Hook Form + Zod resolvers for validated forms
- **Smooth Animations** — Framer Motion page transitions and micro-interactions
- **Toast Notifications** — Sonner for elegant feedback

---

## 🏗️ Project Structure

```
src/
├── App.tsx                 # Root component with router & providers
├── main.tsx                # Application entry point
├── index.css               # TailwindCSS v4 global styles
├── api/
│   ├── client.ts           # Axios instance with interceptors & token refresh
│   ├── auth.api.ts         # Auth endpoints (login, signup, OTP, etc.)
│   ├── user.api.ts         # User profile & device endpoints
│   ├── admin.api.ts        # Admin CRUD endpoints
│   └── audit.api.ts        # Audit log endpoints
├── components/
│   ├── common/             # Button, Input, Modal, Spinner, etc.
│   └── layout/             # AppLayout, Sidebar, Header
├── hooks/                  # Custom React hooks (useAuth, useQuery wrappers)
├── lib/                    # Utility functions and helpers
├── pages/
│   ├── auth/               # Login, Register, ForgotPassword, ResetPassword
│   ├── user/               # Dashboard, Profile, Devices, ChangePassword
│   ├── admin/              # UserList, UserDetail, RolesPermissions
│   └── audit/              # AuditLogs viewer
├── router/                 # Route definitions & protected route guards
├── schemas/                # Zod validation schemas
├── store/
│   ├── auth.store.ts       # Authentication state (Zustand)
│   └── ui.store.ts         # UI state — sidebar, theme, etc.
└── types/                  # Shared TypeScript interfaces
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- Backend API running (see [backend README](../backend/README.md))

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Start Development Server

```bash
npm run dev
```

Opens at `http://localhost:5173` by default (Vite dev server).

### 3. Build for Production

```bash
npm run build
```

Output is written to `dist/`.

---

## 📜 Available Scripts

| Script            | Description                       |
| ----------------- | --------------------------------- |
| `npm run dev`     | Start Vite dev server with HMR    |
| `npm run build`   | Type-check & build for production |
| `npm run preview` | Preview production build locally  |
| `npm run lint`    | Lint source files with ESLint     |

---

## 📁 Key Modules

### API Layer (`src/api/`)

Centralized Axios client with automatic **access token injection**, **401 interceptor**, and **silent token refresh**. Each API module maps 1-to-1 with a backend module.

### State Management (`src/store/`)

- **`auth.store`** — User session, tokens, login/logout actions
- **`ui.store`** — Sidebar toggle, theme preferences

### Pages (`src/pages/`)

| Section   | Pages                                            |
| --------- | ------------------------------------------------ |
| **Auth**  | Login, Register, Forgot Password, Reset Password |
| **User**  | Dashboard, Profile, Devices, Change Password     |
| **Admin** | User List, User Detail, Roles & Permissions      |
| **Audit** | Audit Logs (filterable, paginated)               |

### Routing (`src/router/`)

Protected routes with role-based guards. Unauthenticated users are redirected to login; unauthorized users see a forbidden page.

---

## 🛠️ Tech Stack

| Layer          | Technology                |
| -------------- | ------------------------- |
| Framework      | React 19                  |
| Build Tool     | Vite 7                    |
| Language       | TypeScript 5.9            |
| Styling        | TailwindCSS v4            |
| State (Client) | Zustand 5                 |
| State (Server) | TanStack React Query 5    |
| Forms          | React Hook Form 7 + Zod 4 |
| Animations     | Framer Motion 12          |
| HTTP Client    | Axios                     |
| Routing        | React Router 7            |
| Notifications  | Sonner                    |
| Icons          | Heroicons                 |
| Utilities      | clsx, tailwind-merge, CVA |

---

## 🔗 Related

- [Backend README](../backend/README.md) — API server documentation

---

## 📄 License

This project is private. All rights reserved.
