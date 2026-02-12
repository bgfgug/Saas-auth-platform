<p align="center">
  <h1 align="center">🔐 SaaS Auth Platform</h1>
  <p align="center">
    A full-stack, production-ready <strong>Authentication & Authorization</strong> platform built as a monorepo.
    <br />
    <a href="./backend/README.md"><strong>Backend Docs »</strong></a>
    &nbsp;&nbsp;·&nbsp;&nbsp;
    <a href="./frontend/README.md"><strong>Frontend Docs »</strong></a>
    &nbsp;&nbsp;·&nbsp;&nbsp;
    <a href="./database/README.md"><strong>Database Docs »</strong></a>
  </p>
</p>

---

## 📋 Overview

SaaS Auth Platform is a **complete authentication and authorization system** designed for modern SaaS applications. It provides secure user management, role-based access control, real-time audit logging, and a polished admin dashboard — all wired together with type-safe APIs.

### Key Highlights

- 🔑 **JWT-based Auth** — Access + Refresh token flow with httpOnly cookies
- 🛡️ **RBAC** — Roles & granular permissions with admin management
- 📧 **OTP System** — Email verification, password reset, and 2FA
- 📱 **Device & Session Tracking** — Monitor and revoke active sessions
- 📊 **Audit Logging** — Immutable trail of every user & admin action
- 🚫 **IP Blacklisting** — Block malicious IPs at the middleware level
- 🔍 **Observability** — Structured logging, distributed tracing (OpenTelemetry), SIEM integration
- ⚡ **Background Jobs** — Email delivery & audit processing via BullMQ

---

## 🏗️ Monorepo Structure

```
saas/
├── backend/            # Express.js REST API
│   ├── src/
│   │   ├── config/         # Environment, DB, Redis, security configs
│   │   ├── core/           # Errors, guards, middleware, utilities
│   │   ├── infrastructure/ # Cache, mail, queue, tracing, SIEM
│   │   ├── modules/        # auth · user · admin · audit
│   │   └── routes/         # Route aggregator
│   ├── prisma/             # Database schema & migrations
│   └── docker-compose.yml  # PostgreSQL + Redis containers
│
├── frontend/           # React SPA
│   └── src/
│       ├── api/            # Axios client with token refresh
│       ├── components/     # Reusable UI components
│       ├── hooks/          # Custom hooks (useAuth, useAdmin, etc.)
│       ├── pages/          # Auth, User, Admin, Audit pages
│       ├── router/         # Route definitions & guards
│       ├── schemas/        # Zod validation schemas
│       └── store/          # Zustand state management
│
└── database/           # Schema documentation & multi-service schemas
```

---

## 🛠️ Tech Stack

| Layer                  | Technology                                      |
| ---------------------- | ----------------------------------------------- |
| **Backend**            | Node.js · Express 4 · TypeScript · Prisma ORM   |
| **Frontend**           | React 19 · Vite 7 · TypeScript · TailwindCSS v4 |
| **Database**           | PostgreSQL 16                                   |
| **Cache & Queue**      | Redis 7 · BullMQ                                |
| **Auth**               | JWT · Bcrypt · OTP                              |
| **State Management**   | Zustand · TanStack React Query                  |
| **Forms & Validation** | React Hook Form · Zod                           |
| **Animations**         | Framer Motion                                   |
| **Logging & Tracing**  | Winston · OpenTelemetry                         |
| **DevOps**             | Docker Compose · ESLint · Prettier              |

---

## 🚀 Quick Start

### Prerequisites

| Tool                    | Version |
| ----------------------- | ------- |
| Node.js                 | ≥ 18    |
| Docker & Docker Compose | Latest  |

### 1. Clone the Repository

```bash
git clone https://github.com/bgfgug/Saas-auth-platform.git
cd Saas-auth-platform
```

### 2. Start Infrastructure (PostgreSQL + Redis)

```bash
cd backend
docker compose up -d
```

### 3. Setup Backend

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your JWT secrets, SMTP credentials, etc.

# Run database migrations & generate Prisma client
npx prisma migrate dev
npx prisma generate

# Start the API server
npm run dev
```

API available at `http://localhost:3000/api/v1`

### 4. Setup Frontend

```bash
cd ../frontend

# Install dependencies
npm install

# Start the dev server
npm run dev
```

App available at `http://localhost:5173`

---

## 🔑 API Modules

| Module    | Prefix          | Description                                                      |
| --------- | --------------- | ---------------------------------------------------------------- |
| **Auth**  | `/api/v1/auth`  | Signup, login, logout, OTP verify, token refresh, password reset |
| **User**  | `/api/v1/users` | Profile management, password change, device management           |
| **Admin** | `/api/v1/admin` | User CRUD, roles & permissions, IP blacklisting                  |
| **Audit** | `/api/v1/audit` | Query audit logs with filters and pagination                     |

---

## 🗄️ Database Schema

9 models following a normalized, relational design:

```
User ─┬─► Role ─► RolePermission ─► Permission
      ├─► Session
      ├─► Device
      ├─► OtpRecord
      └─► AuditLog
                    IpBlacklist (standalone)
```

See [`database/README.md`](./database/README.md) for full schema documentation.

---

## 📁 Detailed Documentation

| Directory   | README                                                                                                     |
| ----------- | ---------------------------------------------------------------------------------------------------------- |
| `backend/`  | [Backend Documentation](./backend/README.md) — Architecture, all endpoints, environment variables, scripts |
| `frontend/` | [Frontend Documentation](./frontend/README.md) — Components, state management, pages, routing              |
| `database/` | [Database Documentation](./database/README.md) — Full schema reference                                     |

---

## 🐳 Docker Services

The `docker-compose.yml` in `backend/` provides local infrastructure:

| Service    | Image                | Port   |
| ---------- | -------------------- | ------ |
| PostgreSQL | `postgres:16-alpine` | `5432` |
| Redis      | `redis:7-alpine`     | `6379` |

```bash
docker compose up -d      # Start services
docker compose down        # Stop services
docker compose down -v     # Stop & remove volumes
```

---

## 📜 Scripts Reference

### Backend (`cd backend`)

| Script                  | Description                |
| ----------------------- | -------------------------- |
| `npm run dev`           | Dev server with hot-reload |
| `npm run build`         | Compile TypeScript         |
| `npm start`             | Run production build       |
| `npm run lint:fix`      | Auto-fix lint issues       |
| `npm run prisma:studio` | Prisma Studio GUI          |

### Frontend (`cd frontend`)

| Script            | Description                   |
| ----------------- | ----------------------------- |
| `npm run dev`     | Vite dev server with HMR      |
| `npm run build`   | Type-check & production build |
| `npm run preview` | Preview production build      |
| `npm run lint`    | ESLint check                  |

---

## 🔒 Security Considerations

- **Secrets** — All `.env` files are gitignored; only `.env.example` is committed
- **Passwords** — Bcrypt hashing with configurable salt rounds
- **Tokens** — Short-lived access tokens + long-lived refresh tokens with JTI tracking
- **Rate Limiting** — Configurable global and per-route limits
- **Input Validation** — Zod schemas on both backend and frontend
- **Headers** — Helmet + HPP + CORS with strict origin policy
- **Sessions** — Revocable sessions with device fingerprinting

---

## 📄 License

This project is private. All rights reserved.

---

<p align="center">
  Built with ❤️ using TypeScript
</p>
