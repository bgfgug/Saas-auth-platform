# 🔐 SaaS Auth Backend

> Production-ready Authentication & Authorization backend built with **Express.js**, **TypeScript**, **Prisma ORM**, and **PostgreSQL**.

---

## ✨ Features

- **JWT Authentication** — Access + Refresh token flow with secure httpOnly cookies
- **RBAC** — Role-Based Access Control with granular permissions
- **OTP Verification** — Email verification, password reset, and 2FA via one-time codes
- **Session & Device Management** — Track active sessions, registered devices, and revoke access
- **Admin Panel APIs** — User management, role/permission CRUD, IP blacklisting
- **Audit Logging** — Comprehensive audit trail with JSONB metadata
- **Rate Limiting** — Configurable global and per-route rate limits
- **Queue Processing** — Background jobs via BullMQ + Redis (email delivery, etc.)
- **Observability** — Structured logging (Winston), distributed tracing (OpenTelemetry), SIEM integration
- **Security Hardened** — Helmet, HPP, CORS, Bcrypt, input validation (Zod)

---

## 🏗️ Architecture

```
src/
├── app.ts                  # Express app setup & middleware
├── server.ts               # Server bootstrap & graceful shutdown
├── config/                 # Environment, DB, Redis, security, tracing configs
├── core/
│   ├── errors/             # Custom error classes & error handler
│   ├── guards/             # Auth & RBAC guard middleware
│   ├── middleware/          # Rate limiter, request logger, validators
│   ├── types/              # Shared TypeScript types & interfaces
│   └── utils/              # Helper utilities
├── infrastructure/
│   ├── anomaly/            # Anomaly detection service
│   ├── cache/              # Redis cache layer
│   ├── mail/               # Email service (Nodemailer + templates)
│   ├── queue/              # BullMQ job queues & workers
│   ├── siem/               # SIEM event forwarding
│   └── tracing/            # OpenTelemetry tracing setup
├── modules/
│   ├── auth/               # Signup, login, logout, OTP, token refresh
│   ├── user/               # Profile, password change, device management
│   ├── admin/              # User CRUD, roles, permissions, IP blacklist
│   └── audit/              # Audit log querying & management
├── routes/                 # Route aggregator
└── prisma/
    └── schema.prisma       # Database schema (8 models)
```

Each module follows the **Controller → Service → Repository** pattern.

---

## 🗄️ Database Models

| Model            | Description                              |
| ---------------- | ---------------------------------------- |
| `User`           | Core user identity & profile             |
| `Role`           | RBAC roles (e.g. `ADMIN`, `USER`)        |
| `Permission`     | Granular permissions (action + resource) |
| `RolePermission` | Many-to-many role ↔ permission mapping   |
| `Session`        | Active JWT sessions (JTI tracking)       |
| `Device`         | Trusted device fingerprints              |
| `OtpRecord`      | Time-limited OTP codes                   |
| `AuditLog`       | Immutable action audit trail             |
| `IpBlacklist`    | Blocked IP addresses                     |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **Docker** & **Docker Compose** (for PostgreSQL + Redis)

### 1. Clone & Install

```bash
git clone <repo-url>
cd backend
npm install
```

### 2. Start Infrastructure

```bash
docker compose up -d
```

This spins up **PostgreSQL 16** on port `5432` and **Redis 7** on port `6379`.

### 3. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your values — JWT secrets, SMTP credentials, etc.

### 4. Run Migrations & Generate Prisma Client

```bash
npx prisma migrate dev
npx prisma generate
```

### 5. Start Development Server

```bash
npm run dev
```

The API will be available at `http://localhost:3000/api/v1`.

---

## 📜 Available Scripts

| Script                   | Description                      |
| ------------------------ | -------------------------------- |
| `npm run dev`            | Start dev server with hot-reload |
| `npm run build`          | Compile TypeScript to `dist/`    |
| `npm start`              | Run compiled production build    |
| `npm run lint`           | Lint source files                |
| `npm run lint:fix`       | Auto-fix lint issues             |
| `npm run format`         | Format code with Prettier        |
| `npm run prisma:studio`  | Open Prisma Studio GUI           |
| `npm run prisma:migrate` | Run database migrations          |
| `npm run typecheck`      | Type-check without emitting      |

---

## 🔑 API Endpoints Overview

All endpoints are prefixed with `/api/v1`.

### Auth (`/auth`)

`POST /signup` · `POST /login` · `POST /logout` · `POST /refresh` · `POST /verify-otp` · `POST /resend-otp` · `POST /forgot-password` · `POST /reset-password`

### User (`/users`)

`GET /me` · `PATCH /me` · `PATCH /me/password` · `GET /me/devices` · `DELETE /me/devices/:id`

### Admin (`/admin`)

`GET /users` · `GET /users/:id` · `PATCH /users/:id` · `DELETE /users/:id` · `POST /users/:id/ban` · `POST /users/:id/unban` · Roles & Permissions CRUD · IP Blacklist management

### Audit (`/audit`)

`GET /logs` — filterable by user, action, date range, with pagination

---

## 🔒 Environment Variables

See [`.env.example`](.env.example) for the full list. Key groups:

| Group             | Variables                                                                            |
| ----------------- | ------------------------------------------------------------------------------------ |
| **App**           | `NODE_ENV`, `PORT`, `API_PREFIX`                                                     |
| **Database**      | `DATABASE_URL`                                                                       |
| **Redis**         | `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`                                         |
| **JWT**           | `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `JWT_ACCESS_EXPIRY`, `JWT_REFRESH_EXPIRY` |
| **OTP**           | `OTP_LENGTH`, `OTP_EXPIRY_MINUTES`, `OTP_MAX_ATTEMPTS`                               |
| **SMTP**          | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`                                   |
| **Security**      | `RATE_LIMIT_*`, `BCRYPT_SALT_ROUNDS`                                                 |
| **CORS**          | `CORS_ORIGIN`, `CORS_CREDENTIALS`                                                    |
| **Observability** | `OTEL_*`, `SIEM_*`                                                                   |

---

## 🐳 Docker

The included `docker-compose.yml` runs **only the infrastructure** (PostgreSQL + Redis). The Node.js app runs on the host:

```bash
docker compose up -d    # Start DB + Redis
docker compose down     # Stop & remove containers
```

---

## 🛠️ Tech Stack

| Layer         | Technology                 |
| ------------- | -------------------------- |
| Runtime       | Node.js ≥ 18               |
| Language      | TypeScript 5.3             |
| Framework     | Express 4                  |
| ORM           | Prisma 5                   |
| Database      | PostgreSQL 16              |
| Cache / Queue | Redis 7, BullMQ            |
| Auth          | JWT (jsonwebtoken), Bcrypt |
| Validation    | Zod                        |
| Email         | Nodemailer                 |
| Logging       | Winston                    |
| Tracing       | OpenTelemetry              |
| Linting       | ESLint + Prettier          |

---

## 📄 License

This project is private. All rights reserved.
