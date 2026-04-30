# EduManage CMS

> Full-stack education management system for schools, coaching centers, and training institutes.

EduManage CMS combines student management, teacher management, attendance, exams, fees, communication, automation, AI tools, and super-admin platform controls in one project.

This repository runs as a single app:

- React frontend
- Express backend
- MongoDB database
- JWT-based authentication
- school-based multi-tenant data isolation

For a deep file-by-file technical reference, see [CODING_BOOK.md](./CODING_BOOK.md).

## Quick Links

| Need | Go here |
| --- | --- |
| Project overview | [README.md](./README.md) |
| Deep technical handoff | [CODING_BOOK.md](./CODING_BOOK.md) |
| Frontend entry | [`frontend/App.tsx`](./frontend/App.tsx) |
| Shared school data flow | [`frontend/context/CMSContext.tsx`](./frontend/context/CMSContext.tsx) |
| Backend entry | [`backend/server.ts`](./backend/server.ts) |
| Auth and roles | [`backend/middleware/authMiddleware.ts`](./backend/middleware/authMiddleware.ts) |
| Tenant isolation | [`backend/middleware/tenantMiddleware.ts`](./backend/middleware/tenantMiddleware.ts) |

## Quick Start

```bash
npm install
npm run dev
```

Local app URLs:

- School login: `http://localhost:3000`
- Super admin login: `http://localhost:3000/platform-admin`

Minimum `.env` values:

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
SUPER_ADMIN_SECRET=your_super_admin_secret
```

## Table of Contents

- [What This Project Includes](#what-this-project-includes)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [User Roles](#user-roles)
- [Main Pages](#main-pages)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [How the App Works](#how-the-app-works)
- [Backend API Overview](#backend-api-overview)
- [Database Overview](#database-overview)
- [AI Features](#ai-features)
- [Payments and Notifications](#payments-and-notifications)
- [Seed Data](#seed-data)
- [Development Notes](#development-notes)
- [Important Notes for Developers](#important-notes-for-developers)
- [Recommended Reading Order for New Contributors](#recommended-reading-order-for-new-contributors)
- [Support Docs](#support-docs)

## What This Project Includes

- School login with school-code verification
- Hidden super admin login at `/platform-admin`
- Student, teacher, batch, course, and visitor management
- Fee management and payment flow support
- Attendance tracking for students and teachers
- Exams, marks, analytics, and report card generation
- Communication and announcement management
- Study materials management
- AI chatbot and AI-powered academic tools
- Automation for fee reminders and attendance analytics
- Platform-level school and subscription management for super admins

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, React Router, Tailwind CSS, Recharts, Motion |
| Backend | Express, TypeScript |
| Database | MongoDB with Mongoose |
| Auth | JWT + bcrypt |
| AI | Google Gemini (`@google/genai`) with local fallbacks |
| Payments | Razorpay |
| Notifications | WhatsApp Cloud API |
| Build Tool | Vite |

## Project Structure

```text
edumanage-cms/
|- backend/
|  |- config/          # database connection
|  |- controllers/     # route logic and business logic
|  |- middleware/      # auth and tenant handling
|  |- models/          # mongoose schemas
|  |- routes/          # express route modules
|  |- utils/           # AI, Razorpay, WhatsApp helpers
|  `- server.ts        # backend entry point
|- frontend/
|  |- components/      # shared UI pieces
|  |- context/         # CMS data store and CRUD logic
|  |- lib/             # frontend utilities
|  |- pages/           # route-level screens
|  |- services/        # direct API wrappers
|  |- data/            # old mock data
|  |- App.tsx          # route tree and login branching
|  |- main.tsx         # frontend entry point
|  `- types.ts         # shared frontend types
|- .env
|- .env.example
|- CODING_BOOK.md
|- index.html
|- package.json
|- tsconfig.json
`- vite.config.ts
```

## User Roles

The system supports these roles:

- `superadmin`
- `admin`
- `principal`
- `hod`
- `teacher`
- `student`
- `parent`
- `accounts`

Route visibility and permissions are enforced in:

- `frontend/App.tsx`
- `frontend/components/Layout.tsx`
- `backend/routes/*`

## Main Pages

School-side pages:

- Dashboard
- Students
- Teachers
- Batches
- Courses
- Fees
- Payments
- Attendance
- Exams
- Communication
- Study Materials
- Visitors
- Reports
- Chatbot
- AI Features
- Automation

Platform-side page:

- Super Admin Dashboard

## Documentation Flow

- Use `README.md` for setup, architecture overview, and onboarding.
- Use [CODING_BOOK.md](./CODING_BOOK.md) for feature ownership, route/controller/model mapping, and file-level change guidance.

## Getting Started

### 1. Prerequisites

Install:

- Node.js
- npm
- MongoDB connection string

Recommended:

- Node.js 22+

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create or update `.env` in the project root.

Minimum required to boot the full app:

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
SUPER_ADMIN_SECRET=your_super_admin_secret
```

Optional integrations:

```env
GEMINI_API_KEY=your_gemini_api_key
RAZORPAY_KEY=your_razorpay_key
RAZORPAY_SECRET=your_razorpay_secret
WHATSAPP_TOKEN=your_whatsapp_cloud_api_token
WHATSAPP_PHONE_ID=your_whatsapp_phone_number_id
```

Notes:

- `MONGODB_URI` is required for database-backed features.
- If `GEMINI_API_KEY` is not configured, AI tools fall back to local generated responses/templates where implemented.
- If Razorpay is not configured, payment order creation will fail.
- If WhatsApp is not configured, reminder flows still run but message delivery will be skipped.

### 4. Run the App

```bash
npm run dev
```

This starts the Express server and serves the frontend through the same app.

Default local URL:

```text
http://localhost:3000
```

### 5. Access the App

School login:

```text
http://localhost:3000
```

Super admin login:

```text
http://localhost:3000/platform-admin
```

## Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run the full app in development mode |
| `npm run build` | Build the frontend with Vite |
| `npm run preview` | Preview the Vite build |
| `npm run lint` | Run TypeScript type-checking with `tsc --noEmit` |

## How the App Works

### Authentication Flow

School users:

1. Enter school code
2. Backend verifies the school exists and is active
3. User signs in or registers under that school
4. JWT and user info are saved in `localStorage`

Super admin:

1. Visit `/platform-admin`
2. Sign in without a school code
3. Registration requires `SUPER_ADMIN_SECRET`

### School Multi-Tenancy

Most school data is scoped by `schoolId`.

The flow is:

1. `authMiddleware` validates the JWT
2. `tenantMiddleware` reads `schoolId` from the JWT
3. controllers query documents using that tenant value

This keeps school data separated inside the same database.

### Frontend Data Flow

Most school pages use:

- `frontend/context/CMSContext.tsx`

This context fetches and stores the main datasets:

- students
- teachers
- batches
- fees
- attendance
- teacher attendance
- exams
- announcements
- study materials
- performance
- salaries
- teacher performance

Some specialized pages use direct API wrappers from:

- `frontend/services/api.ts`

These include:

- login
- super admin
- courses
- chatbot
- AI features
- automation
- visitors
- payments

### Best Files to Read First

If you want to understand the app quickly, start with:

1. `frontend/App.tsx`
2. `frontend/components/Layout.tsx`
3. `frontend/context/CMSContext.tsx`
4. `backend/server.ts`
5. `backend/middleware/authMiddleware.ts`
6. `backend/middleware/tenantMiddleware.ts`

## Backend API Overview

Main route groups:

- `/api/auth`
- `/api/super-admin`
- `/api/dashboard`
- `/api/students`
- `/api/teachers`
- `/api/batches`
- `/api/courses`
- `/api/fees`
- `/api/payments`
- `/api/attendance`
- `/api/teacher-attendance`
- `/api/exams`
- `/api/announcements`
- `/api/study-materials`
- `/api/performance`
- `/api/salary`
- `/api/teacher-performance`
- `/api/visitors`
- `/api/chatbot`
- `/api/ai`
- `/api/automation`
- `/api/notify`
- `/api/seed`

Detailed route-to-controller mapping is documented in [CODING_BOOK.md](./CODING_BOOK.md).

## Database Overview

Main MongoDB collections/models:

- users
- schools
- subscriptions
- students
- teachers
- batches
- courses
- fee records
- payments
- attendance records
- teacher attendance records
- exams
- performance records
- announcements
- study materials
- salary records
- teacher performance records
- visitors

All schema files are under:

- `backend/models/`

For model relationships and usage notes, see [CODING_BOOK.md](./CODING_BOOK.md).

## AI Features

The AI module supports:

- student performance prediction
- test paper generation
- doubt solving
- personalized study plan generation
- chatbot support
- attendance insight generation inside automation

Primary backend files:

- `backend/controllers/aiController.ts`
- `backend/controllers/automationController.ts`
- `backend/utils/aiChatbot.ts`

Frontend screens:

- `frontend/pages/AIFeatures.tsx`
- `frontend/pages/Chatbot.tsx`
- `frontend/pages/Automation.tsx`

## Payments and Notifications

### Razorpay

Files involved:

- `frontend/pages/Payments.tsx`
- `frontend/services/api.ts`
- `backend/controllers/paymentController.ts`
- `backend/utils/razorpay.ts`

### WhatsApp

Files involved:

- `backend/controllers/whatsappController.ts`
- `backend/controllers/automationController.ts`
- `backend/utils/whatsapp.ts`

## Seed Data

Admin and principal users can seed sample school data from the dashboard.

Backend entry:

- `backend/controllers/seedController.ts`

Frontend trigger:

- `frontend/pages/Dashboard.tsx`

## Development Notes

- The app is currently structured as one Express server that also serves the frontend.
- Most page-level CRUD is simple and consistent across the project.
- Relationships are handled manually using string IDs rather than Mongoose population.
- `CODING_BOOK.md` is the main technical handoff document for understanding file ownership and implementation flow.

## Important Notes for Developers

- This README is the project overview.
- `CODING_BOOK.md` is the detailed developer map.
- If you change routes, permissions, entities, or page ownership, update both the code and `CODING_BOOK.md`.
- Avoid exposing `.env` secrets in commits, screenshots, or documentation.

## Recommended Reading Order for New Contributors

If you are new to the project, read in this order:

1. `README.md`
2. `CODING_BOOK.md`
3. `frontend/App.tsx`
4. `frontend/components/Layout.tsx`
5. `frontend/context/CMSContext.tsx`
6. `backend/server.ts`
7. `backend/middleware/authMiddleware.ts`
8. `backend/middleware/tenantMiddleware.ts`
9. feature-specific files you plan to change

## Support Docs

- Project overview: [README.md](./README.md)
- Full technical handoff: [CODING_BOOK.md](./CODING_BOOK.md)
