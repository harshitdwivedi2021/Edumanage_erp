# EduManage Coding Book

## 1. Purpose

This is the handoff map for the entire EduManage codebase.

Use it when you need to answer:

- Which file owns a page, feature, function, or API?
- Where should I edit UI vs business logic vs database structure?
- Which routes, roles, and models are connected to a feature?
- Which parts are real integrations and which parts are simulated UI?

## 2. Review Scope

This coding book is based on a full pass through the source and config files in this repository:

- Root project files
- `frontend/`
- `backend/`

Intentionally excluded from the source review:

- `node_modules/`
- `dist/`
- zip backups in the workspace
- actual secret values from `.env`

## 3. System Overview

### Stack

- Frontend: React 19 + TypeScript + React Router + Tailwind CSS + Recharts + Motion
- Backend: Express + TypeScript
- Database: MongoDB via Mongoose
- Auth: JWT stored in `localStorage`
- Multi-tenancy: school-level filtering via `schoolId`
- Optional integrations: Gemini AI, Razorpay, WhatsApp Cloud API

### High-level runtime flow

1. `backend/server.ts` starts Express, loads env vars, connects to MongoDB, mounts all `/api/*` routes, and serves the Vite SPA.
2. `frontend/main.tsx` mounts `App.tsx`.
3. `App.tsx` reads `localStorage.user` and decides whether to show:
   - school login
   - hidden super admin login
   - school app routes
   - super admin dashboard
4. For school users, `CMSProvider` in `frontend/context/CMSContext.tsx` fetches the main datasets in parallel.
5. Most school pages read and mutate data through `useCMS()`.
6. Some pages skip context and call `frontend/services/api.ts` directly for specialized flows like auth, AI, automation, super admin, visitors, courses, chatbot, and payments.
7. Backend routes use:
   - `authMiddleware` for JWT validation
   - `roleMiddleware` for role enforcement
   - `tenantMiddleware` to inject `req.schoolId` for school-level data filtering

### Data design rules used throughout the code

- Mongoose `_id` values are converted to frontend-friendly `id` strings in controller responses.
- School tenancy is implemented with `schoolId` on most school-owned models.
- `schoolId` stores the school code, not the Mongo `_id`.
- Relationships are stored as plain string IDs and resolved manually in the frontend.
- There is no shared ORM relation layer or population logic.

## 4. Important Architecture Notes

### Auth model

- School login is a 2-step flow:
  - verify school code
  - login/register within that school
- Super admin login is separate and is triggered only when the browser path is `/platform-admin`.
- JWT payload stores `id`, `role`, `email`, and optional `schoolId`.

### Frontend data access split

Pages using `CMSContext` as their main data source:

- `Dashboard.tsx`
- `Students.tsx`
- `Teachers.tsx`
- `TeacherDetails.tsx`
- `Batches.tsx`
- `Fees.tsx`
- `Attendance.tsx`
- `Exams.tsx`
- `Communication.tsx`
- `StudyMaterials.tsx`
- `Reports.tsx`

Pages using direct API helpers from `frontend/services/api.ts`:

- `Login.tsx`
- `SuperAdminLogin.tsx`
- `SuperAdmin.tsx`
- `Courses.tsx`
- `Visitors.tsx`
- `Chatbot.tsx`
- `AIFeatures.tsx`
- `Automation.tsx`
- `Payments.tsx`

### Role enforcement exists in three places

When changing permissions, always check all three:

1. `frontend/App.tsx` route guards
2. `frontend/components/Layout.tsx` sidebar visibility
3. backend route files using `roleMiddleware(...)`

## 5. Root File Map

| File | Purpose | Notes |
| --- | --- | --- |
| `package.json` | Main dependency list and scripts | `npm run dev` starts `tsx backend/server.ts`; build is frontend-only via Vite |
| `package-lock.json` | Dependency lockfile | Generated; do not hand-edit |
| `.env.example` | Example env vars | Only shows `GEMINI_API_KEY`, `APP_URL`, `MONGODB_URI`; actual code uses more vars |
| `.env` | Local runtime config | Do not share secret values |
| `.gitignore` | Ignore rules | Basic project ignore file |
| `index.html` | SPA shell | Mounts `frontend/main.tsx` into `#root` |
| `vite.config.ts` | Vite config | Loads env, sets alias `@`, injects `process.env.GEMINI_API_KEY`, toggles HMR |
| `tsconfig.json` | TypeScript config | Bundler resolution, React JSX, no emit |
| `metadata.json` | App metadata | Project name and description |
| `README.md` | Quick local run notes | Not enough for developer handoff; this coding book replaces that need |

## 6. Frontend Map

### 6.1 Core frontend files

| File | Purpose | What to change here |
| --- | --- | --- |
| `frontend/main.tsx` | React entry point | Only if app bootstrap changes |
| `frontend/App.tsx` | Main route tree, login branching, role guards | Add/remove pages, route paths, route access rules |
| `frontend/index.css` | Global Tailwind theme and global form/table/button styling | Global look-and-feel, shared table/input behavior |
| `frontend/types.ts` | Shared frontend entity types | Add/remove frontend fields for students, teachers, fees, etc. |
| `frontend/lib/utils.ts` | `cn()` helper for class merging | Shared UI utility |
| `frontend/services/api.ts` | Direct API wrappers for auth, super admin, courses, visitors, chatbot, AI, automation, payments, notifications | Add new specialized API calls that do not belong in `CMSContext` |
| `frontend/context/CMSContext.tsx` | Shared school-app data store and CRUD methods | Add new context-backed entity fetching and mutations |
| `frontend/data/mock.ts` | Old mock sample data | Currently not part of live data flow |
| `frontend/components/Layout.tsx` | App shell, sidebar nav, logout UI | Add nav items, change nav visibility, change shell layout |
| `frontend/components/TeacherDetails.tsx` | Teacher sub-view for salary/performance/schedule | Change teacher detail screen behavior |

### 6.2 Frontend route and page map

| Route | File | Main responsibility | Main data source | Change here when... |
| --- | --- | --- | --- | --- |
| not routed directly | `frontend/pages/Login.tsx` | School-code verification, school login, school user registration | `authApi` | Changing school login flow |
| `/platform-admin` before login | `frontend/pages/SuperAdminLogin.tsx` | Super admin login/register with secret | `authApi` | Changing platform admin entry |
| `/` for school users | `frontend/pages/Dashboard.tsx` | Role-aware dashboard cards, revenue chart, recent students, seed button | `useCMS()` | Changing landing dashboard content |
| `/students` | `frontend/pages/Students.tsx` | Student list, search, add/edit modal, profile modal with batch/fee/attendance/performance summary | `useCMS()` | Changing student UI or student profile display |
| `/teachers` | `frontend/pages/Teachers.tsx` | Teacher list and CRUD, opens `TeacherDetails` | `useCMS()` | Changing teacher CRUD flow |
| nested from Teachers page | `frontend/components/TeacherDetails.tsx` | Teacher schedule, salary records, performance reviews | `useCMS()` | Changing teacher detail tabs or teacher HR data |
| `/batches` | `frontend/pages/Batches.tsx` | Batch CRUD, teacher assignment, capacity/enrollment display | `useCMS()` | Changing class or batch structure |
| `/courses` | `frontend/pages/Courses.tsx` | Course CRUD UI | `courseApi` | Changing course management |
| `/fees` | `frontend/pages/Fees.tsx` | Fee overview by student, fee records table, simulated payment modal, simulated receipt modal | `useCMS()` | Changing fee admin UI or fee record form |
| `/payments` | `frontend/pages/Payments.tsx` | Razorpay checkout flow and payment history | `paymentApi` + `useCMS()` | Changing real payment integration |
| `/attendance` | `frontend/pages/Attendance.tsx` | Student attendance, teacher attendance, QR/biometric simulation, daily report | `useCMS()` | Changing attendance marking or daily summary logic |
| `/exams` | `frontend/pages/Exams.tsx` | Exam CRUD, question paper upload simulation, marks entry, analytics, report card generation | `useCMS()` | Changing exam lifecycle or results flow |
| `/communication` | `frontend/pages/Communication.tsx` | Announcement composer and announcement history | `useCMS()` | Changing notice templates, audience targeting, message metadata |
| `/study-materials` | `frontend/pages/StudyMaterials.tsx` | Material filtering, upload form, file/link simulation | `useCMS()` | Changing notes/video/homework management |
| `/visitors` | `frontend/pages/Visitors.tsx` | Daily visitor register, checkout, date filter | `visitorApi` | Changing reception/visitor workflow |
| `/reports` | `frontend/pages/Reports.tsx` | Client-side fee, attendance, and exam charts | `useCMS()` | Changing reports or charts |
| `/chatbot` | `frontend/pages/Chatbot.tsx` | Chat UI and chatbot request flow | `chatbotApi` | Changing assistant UX |
| `/ai-features` | `frontend/pages/AIFeatures.tsx` | AI tabs for prediction, test generation, doubt solving, study plan | `aiApi` + `useCMS()` | Changing AI tools, prompts, result rendering |
| `/automation` | `frontend/pages/Automation.tsx` | Fee reminder trigger and attendance analytics trigger/result view | `automationApi` | Changing automation operations |
| `/` for superadmin | `frontend/pages/SuperAdmin.tsx` | Platform overview, school CRUD, subscription list, users list | `superAdminApi` | Changing platform management screens |

### 6.3 `App.tsx` route access rules

School-user routes in `frontend/App.tsx`:

| Route | Allowed roles |
| --- | --- |
| `/students` | `admin`, `principal`, `hod`, `teacher`, `accounts` |
| `/teachers` | `admin`, `principal`, `hod` |
| `/batches` | `admin`, `principal`, `hod`, `teacher` |
| `/courses` | `admin`, `principal`, `hod`, `teacher`, `student` |
| `/fees` | `admin`, `principal`, `accounts`, `student`, `parent` |
| `/payments` | `admin`, `principal`, `accounts` |
| `/attendance` | `admin`, `principal`, `hod`, `teacher` |
| `/exams` | `admin`, `principal`, `hod`, `teacher`, `student` |
| `/communication` | `admin`, `principal`, `hod`, `teacher` |
| `/study-materials` | `admin`, `principal`, `hod`, `teacher`, `student` |
| `/visitors` | `admin`, `principal`, `teacher`, `accounts` |
| `/reports` | `admin`, `principal` |
| `/chatbot` | all logged-in school roles |
| `/ai-features` | `admin`, `principal`, `hod`, `teacher` |
| `/automation` | `admin`, `principal` |

## 7. Backend Map

### 7.1 Server, middleware, and utility files

| File | Purpose | What to change here |
| --- | --- | --- |
| `backend/server.ts` | App bootstrap, DB connect, API route mounting, Vite middleware in dev | Add/remove API modules, change server boot logic |
| `backend/config/db.ts` | MongoDB connection helper | Change DB connection behavior |
| `backend/middleware/authMiddleware.ts` | JWT creation, JWT validation, role checks | Change token payload, auth strategy, permission enforcement |
| `backend/middleware/tenantMiddleware.ts` | Injects `req.schoolId` from JWT and verifies school context | Change tenancy strategy |
| `backend/utils/aiChatbot.ts` | Chatbot Gemini call + local keyword fallback responses | Change chatbot prompt/fallback logic |
| `backend/utils/razorpay.ts` | Razorpay client creation and signature validation | Change payment gateway glue code |
| `backend/utils/whatsapp.ts` | WhatsApp API request and message formatters | Change WhatsApp message templates or API behavior |

### 7.2 Route and controller map

Each row below tells you where the route lives, which controller or utility handles it, and which frontend page uses it.

| Route file | Mounted at | Main handlers | Access model | Used by |
| --- | --- | --- | --- | --- |
| `backend/routes/authRoutes.ts` | `/api/auth` | `authController.ts`: `verifySchool`, `register`, `login`, `getProfile` | Public for verify/login/register; profile requires JWT | `Login.tsx`, `SuperAdminLogin.tsx` |
| `backend/routes/superAdminRoutes.ts` | `/api/super-admin` | `superAdminController.ts`: `platformAnalytics`, `getSchools`, `createSchool`, `updateSchool`, `deleteSchool`, `getSubscriptions`, `updateSubscription`, `getAllUsers` | `superadmin` only | `SuperAdmin.tsx` |
| `backend/routes/dashboardRoutes.ts` | `/api/dashboard` | `dashboardController.ts`: `getDashboardStats` | JWT + tenant | Currently not used by frontend dashboard |
| `backend/routes/studentRoutes.ts` | `/api/students` | `studentController.ts`: `getStudents`, `createStudent`, `updateStudent`, `deleteStudent` | JWT + tenant + role checks | `CMSContext`, `Students.tsx`, `Dashboard.tsx`, `Reports.tsx` |
| `backend/routes/teacherRoutes.ts` | `/api/teachers` | `teacherController.ts`: `getTeachers`, `createTeacher`, `updateTeacher`, `deleteTeacher` | JWT + tenant + role checks | `CMSContext`, `Teachers.tsx`, `Batches.tsx`, `StudyMaterials.tsx` |
| `backend/routes/batchRoutes.ts` | `/api/batches` | `batchController.ts`: `getBatches`, `createBatch`, `updateBatch`, `deleteBatch` | JWT + tenant + role checks | `CMSContext`, `Batches.tsx`, `Students.tsx`, `Exams.tsx`, `Reports.tsx` |
| `backend/routes/courseRoutes.ts` | `/api/courses` | `courseController.ts`: `getCourses`, `createCourse`, `updateCourse`, `deleteCourse` | JWT + tenant + role checks | `Courses.tsx` |
| `backend/routes/feeRoutes.ts` | `/api/fees` | `feeController.ts`: `getFees`, `createFee`, `updateFee`, `deleteFee` | JWT + tenant + role checks | `CMSContext`, `Fees.tsx`, `Dashboard.tsx`, `Reports.tsx` |
| `backend/routes/paymentRoutes.ts` | `/api/payments` | `paymentController.ts`: fee CRUD plus `createPaymentOrder`, `verifyPayment` | JWT + tenant + role checks | Intended for `Payments.tsx` |
| `backend/routes/attendanceRoutes.ts` | `/api/attendance` | `attendanceController.ts`: `getAttendance`, `markAttendance`, `updateAttendance`, `deleteAttendance` | JWT + tenant + role checks | `CMSContext`, `Attendance.tsx`, `Students.tsx`, `Reports.tsx`, AI/automation backends |
| `backend/routes/teacherAttendanceRoutes.ts` | `/api/teacher-attendance` | `teacherAttendanceController.ts`: `getTeacherAttendance`, `markTeacherAttendance`, `deleteTeacherAttendance` | JWT + tenant + role checks | `CMSContext`, `Attendance.tsx` |
| `backend/routes/examRoutes.ts` | `/api/exams` | `examController.ts`: `getExams`, `createExam`, `updateExam`, `deleteExam` | JWT + tenant + role checks | `CMSContext`, `Exams.tsx`, `Reports.tsx` |
| `backend/routes/announcementRoutes.ts` | `/api/announcements` | `announcementController.ts`: `getAnnouncements`, `createAnnouncement`, `updateAnnouncement`, `deleteAnnouncement` | JWT + tenant; create/update/delete require elevated roles | `CMSContext`, `Communication.tsx` |
| `backend/routes/studyMaterialRoutes.ts` | `/api/study-materials` | `studyMaterialController.ts`: `getStudyMaterials`, `createStudyMaterial`, `updateStudyMaterial`, `deleteStudyMaterial` | JWT + tenant + role checks | `CMSContext`, `StudyMaterials.tsx` |
| `backend/routes/performanceRoutes.ts` | `/api/performance` | `performanceController.ts`: `getPerformance`, `createPerformance`, `updatePerformance`, `deletePerformance` | JWT + tenant + role checks | `CMSContext`, `Exams.tsx`, `Students.tsx`, AI backend |
| `backend/routes/salaryRoutes.ts` | `/api/salary` | `salaryController.ts`: `getSalaries`, `createSalary`, `updateSalary`, `deleteSalary` | JWT + tenant + role checks | `CMSContext`, `TeacherDetails.tsx` |
| `backend/routes/teacherPerformanceRoutes.ts` | `/api/teacher-performance` | `teacherPerformanceController.ts`: `getTeacherPerformances`, `createTeacherPerformance`, `updateTeacherPerformance`, `deleteTeacherPerformance` | JWT + tenant + role checks | `CMSContext`, `TeacherDetails.tsx` |
| `backend/routes/visitorRoutes.ts` | `/api/visitors` | `visitorController.ts`: `getVisitors`, `createVisitor`, `checkoutVisitor`, `deleteVisitor` | JWT + tenant + role checks | `Visitors.tsx` |
| `backend/routes/chatbotRoutes.ts` | `/api/chatbot` | inline route calling `backend/utils/aiChatbot.ts` -> `generateChatResponse` | JWT + tenant | `Chatbot.tsx` |
| `backend/routes/aiRoutes.ts` | `/api/ai` | `aiController.ts`: `predictPerformance`, `generateTest`, `solveDoubt`, `generateStudyPlan` | JWT + tenant + role checks | `AIFeatures.tsx` |
| `backend/routes/automationRoutes.ts` | `/api/automation` | `automationController.ts`: `autoFeeReminders`, `attendanceAnalytics` | JWT + tenant + role checks | `Automation.tsx` |
| `backend/routes/whatsappRoutes.ts` | `/api/notify` | `whatsappController.ts`: `sendWhatsAppMessage`, `sendFeeReminder` | JWT + tenant + role checks | Not directly used by current page UIs |
| `backend/routes/seedRoutes.ts` | `/api/seed` | `seedController.ts`: `seedDatabase` | JWT + tenant + admin/principal | `Dashboard.tsx` seed button |

### 7.3 Backend behavior by controller

Use this section when you want the "what does this file actually do?" summary.

| Controller file | Core behavior |
| --- | --- |
| `backend/controllers/authController.ts` | Verifies school codes, registers school users and super admins, logs users in, and returns profile data. Uses bcrypt and JWT. |
| `backend/controllers/superAdminController.ts` | Manages school CRUD, subscription CRUD, platform analytics, and global user listings. Also enriches schools with student/teacher/user counts. |
| `backend/controllers/dashboardController.ts` | Calculates server-side dashboard counts, revenue, pending fees, overdue fees, and recent attendance sessions for a tenant. |
| `backend/controllers/studentController.ts` | Straight tenant-scoped CRUD for students. |
| `backend/controllers/teacherController.ts` | Straight tenant-scoped CRUD for teachers. |
| `backend/controllers/batchController.ts` | Straight tenant-scoped CRUD for batches. |
| `backend/controllers/courseController.ts` | Straight tenant-scoped CRUD for courses. |
| `backend/controllers/feeController.ts` | Straight tenant-scoped CRUD for fee records under `/api/fees`. |
| `backend/controllers/paymentController.ts` | Duplicates fee CRUD under `/api/payments`, creates Razorpay orders, verifies Razorpay signatures, updates fee/payment records. |
| `backend/controllers/attendanceController.ts` | Tenant-scoped CRUD for student attendance. `markAttendance` upserts by `batchId + date`. |
| `backend/controllers/teacherAttendanceController.ts` | Tenant-scoped CRUD for teacher attendance. `markTeacherAttendance` upserts by `date`. |
| `backend/controllers/examController.ts` | Straight tenant-scoped CRUD for exams. |
| `backend/controllers/announcementController.ts` | Tenant-scoped CRUD for announcements, sorted newest first on fetch. |
| `backend/controllers/studyMaterialController.ts` | Tenant-scoped CRUD for study materials, sorted newest first on fetch. |
| `backend/controllers/performanceController.ts` | Tenant-scoped CRUD for student performance records. |
| `backend/controllers/salaryController.ts` | Tenant-scoped CRUD for teacher salary records. |
| `backend/controllers/teacherPerformanceController.ts` | Tenant-scoped CRUD for teacher review/performance records. |
| `backend/controllers/visitorController.ts` | Fetches visitors by school and optional day filter, creates entries, checks visitors out by setting `exitTime`, deletes entries. |
| `backend/controllers/whatsappController.ts` | Sends direct WhatsApp messages or fee reminders using student fee data. |
| `backend/controllers/automationController.ts` | Sends fee reminders in bulk and computes attendance analytics, alerting critical students and optionally asking Gemini for analysis text. |
| `backend/controllers/aiController.ts` | Handles all AI tools. Uses Gemini when configured and local fallbacks when not configured. |
| `backend/controllers/seedController.ts` | Seeds demo data for a school if the tenant has no students yet. |

## 8. Database and Model Map

### 8.1 Model inventory

| Model file | Models defined | Main fields | Relationships / usage |
| --- | --- | --- | --- |
| `backend/models/User.ts` | `UserModel` | `name`, `email`, `password`, `role`, `phone`, `schoolId`, `teacherId`, `studentId`, `parentOf` | Login identity table; compound unique index on `email + schoolId` |
| `backend/models/School.ts` | `SchoolModel`, `SubscriptionModel` | School identity, plan, status, limits, subscription period and price | Used only by super admin + auth verification |
| `backend/models/Student.ts` | `StudentModel` | profile fields, `batchIds`, `feeStatus`, `attendance`, `schoolId`, `parentId` | Linked from fees, performance, AI, automation |
| `backend/models/Teacher.ts` | `TeacherModel` | profile, subject, status, `schoolId` | Linked from batches, salaries, teacher reviews, study materials |
| `backend/models/Batch.ts` | `BatchModel` | `name`, `course`, `teacherId`, `schedule`, `capacity`, `enrolled`, `schoolId` | Links students to classes and teachers |
| `backend/models/Course.ts` | `CourseModel` | `courseName`, `duration`, `fee`, `instructor`, `description`, `status`, `schoolId` | Used by Courses page only |
| `backend/models/Payment.ts` | `FeeRecordModel`, `PaymentModel` | fee details, payment dates, Razorpay IDs, `schoolId` | Fee admin, payment flow, dashboard revenue |
| `backend/models/Attendance.ts` | `AttendanceRecordModel`, `TeacherAttendanceRecordModel` | student presence arrays, teacher presence arrays, `schoolId` | Attendance UI, automation, AI |
| `backend/models/Exam.ts` | `ExamModel`, `PerformanceRecordModel` | exam schedule/max score and performance scores/remarks | Exams UI, reports, AI prediction |
| `backend/models/Announcement.ts` | `AnnouncementModel` | message metadata, channels, audience, `schoolId` | Communication page |
| `backend/models/StudyMaterial.ts` | `StudyMaterialModel` | title, description, type, URL, batch, teacher, dates, `schoolId` | Study materials page |
| `backend/models/Salary.ts` | `SalaryRecordModel`, `TeacherPerformanceModel` | teacher salary records and review records, `schoolId` | Teacher detail tabs |
| `backend/models/Visitor.ts` | `VisitorModel` | visitor profile, purpose, entry/exit times, `schoolId` | Visitor management |

### 8.2 Relationship rules to remember

- `User.schoolId` stores the school code from `School.schoolCode`.
- Most school-owned documents also store that school code in `schoolId`.
- `Student.batchIds` is the main student-to-batch join.
- `Batch.teacherId` links a batch to a teacher.
- `FeeRecord.studentId` links a fee record to a student.
- `PerformanceRecord.studentId`, `batchId`, and `examId` link student performance to the student, batch, and exam.
- `SalaryRecord.teacherId` and `TeacherPerformance.teacherId` both link to teachers.
- No controller uses Mongoose `populate`; all joins are manual.

## 9. Feature-by-Feature Change Guide

### Change student fields

Edit these files together:

1. `frontend/types.ts`
2. `backend/models/Student.ts`
3. `frontend/pages/Students.tsx`
4. Any dependent screen:
   - `Dashboard.tsx`
   - `Reports.tsx`
   - `AIFeatures.tsx`
   - `backend/controllers/seedController.ts`

### Change teacher fields

Edit these together:

1. `frontend/types.ts`
2. `backend/models/Teacher.ts`
3. `frontend/pages/Teachers.tsx`
4. `frontend/components/TeacherDetails.tsx`
5. `frontend/pages/Batches.tsx`
6. `backend/controllers/seedController.ts`

### Change role permissions

Edit these together:

1. `frontend/App.tsx`
2. `frontend/components/Layout.tsx`
3. matching backend route file in `backend/routes/`

### Add a new school-level CRUD feature

Recommended implementation pattern:

1. Add Mongoose schema in `backend/models/`
2. Add controller in `backend/controllers/`
3. Add route file in `backend/routes/`
4. Mount the route in `backend/server.ts`
5. If it is a core shared entity, add fetch/mutations in `frontend/context/CMSContext.tsx`
6. Add frontend types in `frontend/types.ts`
7. Add page in `frontend/pages/`
8. Register route in `frontend/App.tsx`
9. Add nav entry in `frontend/components/Layout.tsx`

### Change AI prompts or AI fallbacks

Edit these files:

- `backend/controllers/aiController.ts`
- `backend/controllers/automationController.ts`
- `backend/utils/aiChatbot.ts`
- `frontend/pages/AIFeatures.tsx` if the UI/result rendering should change
- `frontend/pages/Chatbot.tsx` if chatbot UX should change

### Change payment flow

Edit these files together:

- `frontend/pages/Payments.tsx`
- `frontend/services/api.ts`
- `backend/routes/paymentRoutes.ts`
- `backend/controllers/paymentController.ts`
- `backend/utils/razorpay.ts`
- `backend/models/Payment.ts`

### Change WhatsApp reminder flow

Edit these files:

- `backend/utils/whatsapp.ts`
- `backend/controllers/whatsappController.ts`
- `backend/controllers/automationController.ts`
- optionally `frontend/pages/Automation.tsx`

### Change school onboarding / login

Edit these files:

- `frontend/pages/Login.tsx`
- `frontend/pages/SuperAdminLogin.tsx`
- `frontend/App.tsx`
- `backend/controllers/authController.ts`
- `backend/middleware/authMiddleware.ts`
- `backend/middleware/tenantMiddleware.ts`

### Change seed/demo data

Edit:

- `backend/controllers/seedController.ts`
- and keep it aligned with the active schemas in `backend/models/*`

## 10. External Integrations and Environment Variables

### Vars used by the code

| Variable | Used in | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | `backend/config/db.ts` | MongoDB connection |
| `JWT_SECRET` | `backend/middleware/authMiddleware.ts` | JWT signing and verification |
| `SUPER_ADMIN_SECRET` | `backend/controllers/authController.ts` | Gate for super admin registration |
| `GEMINI_API_KEY` | `vite.config.ts`, `backend/controllers/aiController.ts`, `backend/controllers/automationController.ts`, `backend/utils/aiChatbot.ts` | Gemini AI features |
| `RAZORPAY_KEY` | `backend/utils/razorpay.ts`, `backend/controllers/paymentController.ts` | Razorpay public key and order creation |
| `RAZORPAY_SECRET` | `backend/utils/razorpay.ts` | Razorpay signature verification |
| `WHATSAPP_TOKEN` | `backend/utils/whatsapp.ts` | WhatsApp Cloud API auth |
| `WHATSAPP_PHONE_ID` | `backend/utils/whatsapp.ts` | WhatsApp sender phone id |
| `NODE_ENV` | `backend/server.ts` | Dev vs production server behavior |
| `DISABLE_HMR` | `vite.config.ts` | HMR toggle |

### Integration behavior

- Gemini AI:
  - If configured, AI pages use Gemini.
  - If not configured, chatbot and AI features fall back to local text generation/templates.
- Razorpay:
  - Backend creates/verifies payment orders.
  - Frontend expects Razorpay checkout to be available on `window.Razorpay`.
- WhatsApp:
  - Automation and notification controllers try to send WhatsApp messages if configured.
  - If not configured, operations still complete but return false or partial results.

## 11. Important Current-State Notes

These are not random observations. They are the key things a new developer should know before changing the project.

### 11.1 Real vs simulated features

- `frontend/pages/Fees.tsx` has a simulated local payment modal and simulated receipt flow.
- `frontend/pages/Payments.tsx` is the page intended for real Razorpay checkout.
- `frontend/pages/Exams.tsx` simulates question paper upload by storing a fake `/uploads/...` URL.
- `frontend/pages/StudyMaterials.tsx` simulates file upload the same way.
- `frontend/pages/Communication.tsx` stores channels (`email`, `sms`, `whatsapp`) on announcements, but that page does not actually send those channels.

### 11.2 Backend endpoints that exist but are not the main frontend source

- `frontend/pages/Dashboard.tsx` uses `CMSContext` data and does not call `/api/dashboard/stats`.
- `frontend/pages/Reports.tsx` also computes analytics client-side and does not use server-side report endpoints.

### 11.3 Route and integration mismatches worth knowing

- `frontend/services/api.ts` sends payment order and verification requests to `/api/fees/create-order` and `/api/fees/verify-payment`.
- The backend actually mounts those handlers on `/api/payments/create-order` and `/api/payments/verify-payment`.
- If you are fixing payments, this is one of the first places to check.

### 11.4 Navigation and route guard mismatch

- `frontend/App.tsx` allows `student` users on `/courses`.
- `frontend/components/Layout.tsx` hides the Courses nav item from students.
- A student can be allowed by route logic while still not seeing the sidebar link.

### 11.5 Seed data and schema alignment

- `backend/controllers/seedController.ts` seeds some fields that do not match the current `ExamModel` and `StudyMaterialModel` schemas.
- Before relying on seeded data, align seed field names with active schemas.

### 11.6 Dependency note

- `better-sqlite3` is installed in `package.json`, but this project currently uses MongoDB/Mongoose, not SQLite.

### 11.7 Production hardening note

- `JWT_SECRET` and `SUPER_ADMIN_SECRET` have fallback defaults in code.
- For any real deployment, set explicit secure values in the environment.

### 11.8 Razorpay script expectation

- `frontend/pages/Payments.tsx` expects `window.Razorpay`.
- `index.html` does not currently load the Razorpay checkout script.
- If the payment page is being activated for real use, verify the checkout script is loaded.

## 12. Fast "Where Do I Edit?" Index

| If you want to change... | Start here |
| --- | --- |
| School login screen | `frontend/pages/Login.tsx` |
| Super admin login | `frontend/pages/SuperAdminLogin.tsx` |
| Main routing | `frontend/App.tsx` |
| Sidebar items | `frontend/components/Layout.tsx` |
| Shared entity loading and CRUD | `frontend/context/CMSContext.tsx` |
| Direct API wrappers | `frontend/services/api.ts` |
| Student screen | `frontend/pages/Students.tsx` |
| Teacher screen | `frontend/pages/Teachers.tsx` and `frontend/components/TeacherDetails.tsx` |
| Batch/class screen | `frontend/pages/Batches.tsx` |
| Course screen | `frontend/pages/Courses.tsx` |
| Fees UI | `frontend/pages/Fees.tsx` |
| Real payment flow | `frontend/pages/Payments.tsx`, `backend/controllers/paymentController.ts` |
| Attendance UI | `frontend/pages/Attendance.tsx` |
| Exam and results UI | `frontend/pages/Exams.tsx` |
| Announcements UI | `frontend/pages/Communication.tsx` |
| Study materials UI | `frontend/pages/StudyMaterials.tsx` |
| Visitor register | `frontend/pages/Visitors.tsx` |
| Charts and reports | `frontend/pages/Reports.tsx` |
| Chatbot prompt/fallback | `backend/utils/aiChatbot.ts` |
| AI features prompts | `backend/controllers/aiController.ts` |
| Automation logic | `backend/controllers/automationController.ts` |
| WhatsApp message templates | `backend/utils/whatsapp.ts` |
| School CRUD and subscription logic | `backend/controllers/superAdminController.ts` |
| Database schemas | `backend/models/*` |
| Auth and JWT logic | `backend/controllers/authController.ts`, `backend/middleware/authMiddleware.ts` |
| Tenant filtering | `backend/middleware/tenantMiddleware.ts` |

## 13. Recommended Onboarding Order For A New Developer

If someone new is taking over the project, this is the fastest reading order:

1. `frontend/App.tsx`
2. `frontend/components/Layout.tsx`
3. `frontend/context/CMSContext.tsx`
4. `backend/server.ts`
5. `backend/middleware/authMiddleware.ts`
6. `backend/middleware/tenantMiddleware.ts`
7. `backend/models/`
8. the page and route/controller files for the feature they need to change

That sequence gives them:

- routing
- permissions
- shared data flow
- API structure
- database structure
- then feature-specific files

---

## 14. Complete API Endpoint Reference

Every single HTTP endpoint in the system. 76 routes total.

### Public Routes (no auth)

| Method | Full Path | Handler | Request Body | Response |
| --- | --- | --- | --- | --- |
| POST | `/api/auth/verify-school` | `verifySchool` | `{ schoolCode }` | `{ schoolCode, schoolName, logo }` |
| POST | `/api/auth/register` | `register` | `{ name, email, password, role, phone, schoolCode }` or `{ name, email, password, role: 'superadmin', superSecret }` | `{ token, user: { id, name, email, role, schoolId?, schoolName? } }` |
| POST | `/api/auth/login` | `login` | `{ email, password, schoolCode? }` (no schoolCode = superadmin login) | `{ token, user: { id, name, email, role, schoolId?, schoolName? } }` |

### Auth-only Route (no tenant, no role)

| Method | Full Path | Handler | Response |
| --- | --- | --- | --- |
| GET | `/api/auth/profile` | `getProfile` | `{ id, name, email, role, phone, schoolId, schoolName }` |

### Super Admin Routes (auth + superadmin role, no tenant)

| Method | Full Path | Handler | Request Body | Response |
| --- | --- | --- | --- | --- |
| GET | `/api/super-admin/analytics` | `platformAnalytics` | -- | `{ totalSchools, activeSchools, totalStudents, totalTeachers, totalUsers, monthlyRevenue, totalFeeCollection, planDistribution, recentSchools }` |
| GET | `/api/super-admin/schools` | `getSchools` | -- | `[{ id, schoolName, schoolCode, plan, status, studentCount, teacherCount, userCount, ... }]` |
| POST | `/api/super-admin/schools` | `createSchool` | `{ schoolName, schoolCode, address?, phone?, email?, plan? }` | `{ id, schoolName, schoolCode, ... }` |
| PUT | `/api/super-admin/schools/:id` | `updateSchool` | `{ ...fields to update }` | Updated school object |
| DELETE | `/api/super-admin/schools/:id` | `deleteSchool` | -- | `{ success: true }` |
| GET | `/api/super-admin/subscriptions` | `getSubscriptions` | -- | `[{ id, schoolId, plan, price, startDate, endDate, status, maxStudents }]` |
| PUT | `/api/super-admin/subscriptions/:id` | `updateSubscription` | `{ plan?, price?, status?, ... }` | Updated subscription object |
| GET | `/api/super-admin/users` | `getAllUsers` | -- | `[{ id, name, email, role, schoolId, phone, createdAt }]` |

### Dashboard Route (auth + tenant, no role restriction)

| Method | Full Path | Handler | Response |
| --- | --- | --- | --- |
| GET | `/api/dashboard/stats` | `getDashboardStats` | `{ totalStudents, totalTeachers, totalBatches, totalExams, totalRevenue, pendingFees, overdueFees, recentAttendanceSessions }` |

### Standard CRUD Endpoints (auth + tenant + role)

**Students** `/api/students`

| Method | Path | Handler | Roles (GET) | Roles (CUD) |
| --- | --- | --- | --- | --- |
| GET | `/` | `getStudents` | admin, principal, hod, teacher, accounts | -- |
| POST | `/` | `createStudent` | -- | admin, principal |
| PUT | `/:id` | `updateStudent` | -- | admin, principal |
| DELETE | `/:id` | `deleteStudent` | -- | admin, principal |

Request body for POST/PUT: `{ name, email, phone, enrollmentDate, status, course, batch, batchIds[], feeStatus, attendance }`

**Teachers** `/api/teachers`

| Method | Path | Handler | Roles (GET) | Roles (CUD) |
| --- | --- | --- | --- | --- |
| GET | `/` | `getTeachers` | admin, principal, hod | -- |
| POST | `/` | `createTeacher` | -- | admin, principal |
| PUT | `/:id` | `updateTeacher` | -- | admin, principal |
| DELETE | `/:id` | `deleteTeacher` | -- | admin, principal |

Request body: `{ name, email, phone, subject, status }`

**Batches** `/api/batches`

| Method | Path | Handler | Roles (GET) | Roles (CUD) |
| --- | --- | --- | --- | --- |
| GET | `/` | `getBatches` | admin, principal, hod, teacher | -- |
| POST | `/` | `createBatch` | -- | admin, principal, hod |
| PUT | `/:id` | `updateBatch` | -- | admin, principal, hod |
| DELETE | `/:id` | `deleteBatch` | -- | admin, principal, hod |

Request body: `{ name, course, teacherId, schedule, capacity, enrolled }`

**Courses** `/api/courses`

| Method | Path | Handler | Roles (GET) | Roles (CUD) |
| --- | --- | --- | --- | --- |
| GET | `/` | `getCourses` | admin, principal, hod, teacher, student | -- |
| POST | `/` | `createCourse` | -- | admin, principal, hod |
| PUT | `/:id` | `updateCourse` | -- | admin, principal, hod |
| DELETE | `/:id` | `deleteCourse` | -- | admin, principal, hod |

Request body: `{ courseName, duration, fee, instructor, description, status }`

**Fees** `/api/fees`

| Method | Path | Handler | Roles (GET) | Roles (CUD) |
| --- | --- | --- | --- | --- |
| GET | `/` | `getFees` | admin, principal, accounts, student, parent | -- |
| POST | `/` | `createFee` | -- | admin, accounts |
| PUT | `/:id` | `updateFee` | -- | admin, accounts |
| DELETE | `/:id` | `deleteFee` | -- | admin, accounts |

Request body: `{ studentId, title, amount, dueDate, status }`

**Payments** `/api/payments`

| Method | Path | Handler | Roles |
| --- | --- | --- | --- |
| GET | `/` | `getFees` | admin, principal, accounts |
| POST | `/` | `createFee` | admin, accounts |
| PUT | `/:id` | `updateFee` | admin, accounts |
| DELETE | `/:id` | `deleteFee` | admin, accounts |
| POST | `/create-order` | `createPaymentOrder` | admin, accounts, student, parent |
| POST | `/verify-payment` | `verifyPayment` | admin, accounts, student, parent |

`create-order` body: `{ amount, feeRecordId, studentId }` -> returns `{ orderId, amount, currency, key }`
`verify-payment` body: `{ razorpayOrderId, razorpayPaymentId, razorpaySignature, feeRecordId }` -> returns `{ success: true }`

**Attendance** `/api/attendance`

| Method | Path | Handler | Roles (GET) | Roles (CUD) |
| --- | --- | --- | --- | --- |
| GET | `/` | `getAttendance` | admin, principal, hod, teacher, student, parent | -- |
| POST | `/` | `markAttendance` | -- | admin, principal, teacher |
| PUT | `/:id` | `updateAttendance` | -- | admin, principal, teacher |
| DELETE | `/:id` | `deleteAttendance` | -- | admin, principal, teacher |

POST body (upsert by batchId+date): `{ batchId, date, presentStudentIds[] }`

**Teacher Attendance** `/api/teacher-attendance`

| Method | Path | Handler | Roles |
| --- | --- | --- | --- |
| GET | `/` | `getTeacherAttendance` | admin, principal, hod |
| POST | `/` | `markTeacherAttendance` | admin, principal |
| DELETE | `/:id` | `deleteTeacherAttendance` | admin, principal |

POST body (upsert by date): `{ date, presentTeacherIds[] }`
Note: No PUT/update route exists for teacher attendance.

**Exams** `/api/exams`

| Method | Path | Handler | Roles (GET) | Roles (CUD) |
| --- | --- | --- | --- | --- |
| GET | `/` | `getExams` | admin, principal, hod, teacher, student | -- |
| POST | `/` | `createExam` | -- | admin, principal, hod, teacher |
| PUT | `/:id` | `updateExam` | -- | admin, principal, hod, teacher |
| DELETE | `/:id` | `deleteExam` | -- | admin, principal, hod, teacher |

Request body: `{ title, batchId, date, maxScore, questionPaperUrl }`

**Performance** `/api/performance`

| Method | Path | Handler | Roles (GET) | Roles (CUD) |
| --- | --- | --- | --- | --- |
| GET | `/` | `getPerformance` | admin, principal, hod, teacher, student, parent | -- |
| POST | `/` | `createPerformance` | -- | admin, principal, teacher |
| PUT | `/:id` | `updatePerformance` | -- | admin, principal, teacher |
| DELETE | `/:id` | `deletePerformance` | -- | admin, principal, teacher |

Request body: `{ studentId, batchId, examId, examName, score, maxScore, date, remarks }`

**Announcements** `/api/announcements`

| Method | Path | Handler | Roles |
| --- | --- | --- | --- |
| GET | `/` | `getAnnouncements` | any authenticated tenant user (no role check) |
| POST | `/` | `createAnnouncement` | admin, principal, hod, teacher |
| PUT | `/:id` | `updateAnnouncement` | admin, principal, hod, teacher |
| DELETE | `/:id` | `deleteAnnouncement` | admin, principal, hod, teacher |

Request body: `{ title, content, date, targetAudience, batchId, channels[], type }`

**Study Materials** `/api/study-materials`

| Method | Path | Handler | Roles (GET) | Roles (CUD) |
| --- | --- | --- | --- | --- |
| GET | `/` | `getStudyMaterials` | admin, principal, hod, teacher, student | -- |
| POST | `/` | `createStudyMaterial` | -- | admin, principal, hod, teacher |
| PUT | `/:id` | `updateStudyMaterial` | -- | admin, principal, hod, teacher |
| DELETE | `/:id` | `deleteStudyMaterial` | -- | admin, principal, hod, teacher |

Request body: `{ title, description, type, url, batchId, teacherId, dateAdded, dueDate }`

**Salary** `/api/salary`

| Method | Path | Handler | Roles (GET) | Roles (CUD) |
| --- | --- | --- | --- | --- |
| GET | `/` | `getSalaries` | admin, principal, accounts | -- |
| POST | `/` | `createSalary` | -- | admin, accounts |
| PUT | `/:id` | `updateSalary` | -- | admin, accounts |
| DELETE | `/:id` | `deleteSalary` | -- | admin, accounts |

Request body: `{ teacherId, amount, month, status, paymentDate }`

**Teacher Performance** `/api/teacher-performance`

| Method | Path | Handler | Roles (GET) | Roles (CUD) |
| --- | --- | --- | --- | --- |
| GET | `/` | `getTeacherPerformances` | admin, principal, hod | -- |
| POST | `/` | `createTeacherPerformance` | -- | admin, principal |
| PUT | `/:id` | `updateTeacherPerformance` | -- | admin, principal |
| DELETE | `/:id` | `deleteTeacherPerformance` | -- | admin, principal |

Request body: `{ teacherId, reviewDate, rating, feedback }`

**Visitors** `/api/visitors`

| Method | Path | Handler | Roles |
| --- | --- | --- | --- |
| GET | `/` | `getVisitors` | admin, teacher, accounts |
| POST | `/` | `createVisitor` | admin, teacher, accounts |
| PUT | `/:id/checkout` | `checkoutVisitor` | admin, teacher, accounts |
| DELETE | `/:id` | `deleteVisitor` | admin only |

GET supports `?date=YYYY-MM-DD` query filter.
POST body: `{ name, phone, email, purpose, visitingTeacher, notes }`
Note: checkout path is `/:id/checkout` (not `/:id`). Delete is admin-only.

### AI & Automation Endpoints

**Chatbot** `/api/chatbot`

| Method | Path | Handler | Roles |
| --- | --- | --- | --- |
| POST | `/chat` | inline (calls `generateChatResponse`) | any authenticated tenant user |

Body: `{ message, context? }` -> returns `{ response }`

**AI Features** `/api/ai`

| Method | Path | Handler | Roles | Body |
| --- | --- | --- | --- | --- |
| POST | `/predict-performance` | `predictPerformance` | admin, principal, hod, teacher | `{ studentId }` |
| POST | `/generate-test` | `generateTest` | admin, principal, hod, teacher | `{ subject, topic, difficulty?, questionCount?, questionTypes? }` |
| POST | `/solve-doubt` | `solveDoubt` | admin, principal, hod, teacher, student | `{ question, subject?, studentLevel? }` |
| POST | `/study-plan` | `generateStudyPlan` | admin, principal, hod, teacher, student | `{ studentId?, subjects?, examDate?, hoursPerDay? }` |

**Automation** `/api/automation`

| Method | Path | Handler | Roles | Description |
| --- | --- | --- | --- | --- |
| POST | `/fee-reminders` | `autoFeeReminders` | admin, principal | Bulk WhatsApp fee reminders |
| GET | `/attendance-analytics` | `attendanceAnalytics` | admin, principal | Attendance analytics + AI insights |

**WhatsApp** `/api/notify`

| Method | Path | Handler | Roles | Body |
| --- | --- | --- | --- | --- |
| POST | `/whatsapp` | `sendWhatsAppMessage` | admin, principal | `{ phone, message }` |
| POST | `/fee-reminder` | `sendFeeReminder` | admin, principal, accounts | `{ studentId }` |

**Seed** `/api/seed`

| Method | Path | Handler | Roles |
| --- | --- | --- | --- |
| POST | `/` | `seedDatabase` | admin, principal |

---

## 15. Complete Database Schema Reference

Every field in every Mongoose model with types, constraints, and defaults.

### UserModel (`backend/models/User.ts`) -> collection: `users`

| Field | Type | Required | Default | Enum | Notes |
| --- | --- | --- | --- | --- | --- |
| `name` | String | No | -- | -- | |
| `email` | String | Yes | -- | -- | Compound unique with `schoolId` |
| `password` | String | Yes | -- | -- | Stored bcrypt-hashed |
| `role` | String | No | -- | superadmin, admin, principal, hod, teacher, student, parent, accounts | |
| `phone` | String | No | -- | -- | |
| `schoolId` | String | No | -- | -- | School code string, null for superadmin |
| `teacherId` | String | No | -- | -- | Links to Teacher._id |
| `studentId` | String | No | -- | -- | Links to Student._id |
| `parentOf` | [String] | No | -- | -- | Array of Student._id refs |
| `createdAt` | Date | No | `Date.now` | -- | |

### SchoolModel (`backend/models/School.ts`) -> collection: `schools`

| Field | Type | Required | Default | Enum | Notes |
| --- | --- | --- | --- | --- | --- |
| `schoolName` | String | Yes | -- | -- | |
| `schoolCode` | String | Yes (unique) | -- | -- | Uppercase, unique index |
| `address` | String | No | -- | -- | |
| `phone` | String | No | -- | -- | |
| `email` | String | No | -- | -- | |
| `logo` | String | No | -- | -- | |
| `plan` | String | No | `'starter'` | starter, growth, enterprise | |
| `status` | String | No | `'active'` | active, suspended, inactive | |
| `maxStudents` | Number | No | `100` | -- | |
| `createdAt` | Date | No | `Date.now` | -- | |

### SubscriptionModel (`backend/models/School.ts`) -> collection: `subscriptions`

| Field | Type | Required | Default | Enum |
| --- | --- | --- | --- | --- |
| `schoolId` | String | No | -- | -- |
| `plan` | String | No | -- | starter, growth, enterprise |
| `price` | Number | No | -- | -- |
| `startDate` | Date | No | -- | -- |
| `endDate` | Date | No | -- | -- |
| `status` | String | No | `'active'` | active, expired, cancelled |
| `maxStudents` | Number | No | -- | -- |

### StudentModel (`backend/models/Student.ts`) -> collection: `students`

| Field | Type | Required | Default | Enum |
| --- | --- | --- | --- | --- |
| `name` | String | No | -- | -- |
| `email` | String | No | -- | -- |
| `phone` | String | No | -- | -- |
| `enrollmentDate` | String | No | -- | -- |
| `status` | String | No | -- | -- |
| `course` | String | No | -- | -- |
| `batch` | String | No | -- | -- |
| `batchIds` | [String] | No | -- | -- |
| `feeStatus` | String | No | -- | paid, pending |
| `attendance` | Number | No | -- | -- |
| `schoolId` | String | No | -- | -- |
| `parentId` | String | No | -- | -- |

### TeacherModel (`backend/models/Teacher.ts`) -> collection: `teachers`

| Field | Type | Required | Default | Enum |
| --- | --- | --- | --- | --- |
| `name` | String | Yes | -- | -- |
| `email` | String | No | -- | -- |
| `phone` | String | No | -- | -- |
| `subject` | String | No | -- | -- |
| `status` | String | No | -- | -- |
| `schoolId` | String | No | -- | -- |

### BatchModel (`backend/models/Batch.ts`) -> collection: `batches`

| Field | Type | Required | Default | Enum |
| --- | --- | --- | --- | --- |
| `name` | String | Yes | -- | -- |
| `course` | String | No | -- | -- |
| `teacherId` | String | No | -- | -- |
| `schedule` | String | No | -- | -- |
| `capacity` | Number | No | -- | -- |
| `enrolled` | Number | No | `0` | -- |
| `schoolId` | String | No | -- | -- |

### CourseModel (`backend/models/Course.ts`) -> collection: `courses`

| Field | Type | Required | Default | Enum |
| --- | --- | --- | --- | --- |
| `courseName` | String | Yes | -- | -- |
| `duration` | String | No | -- | -- |
| `fee` | Number | No | -- | -- |
| `instructor` | String | No | -- | -- |
| `description` | String | No | -- | -- |
| `status` | String | No | `'active'` | active, inactive |
| `schoolId` | String | No | -- | -- |

### FeeRecordModel (`backend/models/Payment.ts`) -> collection: `feerecords`

| Field | Type | Required | Default | Enum |
| --- | --- | --- | --- | --- |
| `studentId` | String | Yes | -- | -- |
| `title` | String | No | -- | -- |
| `amount` | Number | Yes | -- | -- |
| `dueDate` | String | No | -- | -- |
| `status` | String | No | `'pending'` | paid, pending, overdue |
| `paymentDate` | String | No | -- | -- |
| `razorpayOrderId` | String | No | -- | -- |
| `razorpayPaymentId` | String | No | -- | -- |
| `schoolId` | String | No | -- | -- |

### PaymentModel (`backend/models/Payment.ts`) -> collection: `payments`

| Field | Type | Required | Default | Enum |
| --- | --- | --- | --- | --- |
| `studentId` | String | No | -- | -- |
| `feeRecordId` | ObjectId | No | -- | -- |
| `amount` | Number | No | -- | -- |
| `razorpayOrderId` | String | No | -- | -- |
| `razorpayPaymentId` | String | No | -- | -- |
| `razorpaySignature` | String | No | -- | -- |
| `status` | String | No | `'created'` | created, paid, failed |
| `date` | Date | No | `Date.now` | -- |
| `schoolId` | String | No | -- | -- |

### AttendanceRecordModel (`backend/models/Attendance.ts`) -> collection: `attendancerecords`

| Field | Type | Required | Default | Enum |
| --- | --- | --- | --- | --- |
| `batchId` | String | Yes | -- | -- |
| `date` | String | Yes | -- | -- |
| `presentStudentIds` | [String] | No | -- | -- |
| `schoolId` | String | No | -- | -- |

### TeacherAttendanceRecordModel (`backend/models/Attendance.ts`) -> collection: `teacherattendancerecords`

| Field | Type | Required | Default | Enum |
| --- | --- | --- | --- | --- |
| `date` | String | Yes | -- | -- |
| `presentTeacherIds` | [String] | No | -- | -- |
| `schoolId` | String | No | -- | -- |

### ExamModel (`backend/models/Exam.ts`) -> collection: `exams`

| Field | Type | Required | Default | Enum |
| --- | --- | --- | --- | --- |
| `title` | String | Yes | -- | -- |
| `batchId` | String | No | -- | -- |
| `date` | String | No | -- | -- |
| `maxScore` | Number | No | -- | -- |
| `questionPaperUrl` | String | No | -- | -- |
| `schoolId` | String | No | -- | -- |

### PerformanceRecordModel (`backend/models/Exam.ts`) -> collection: `performancerecords`

| Field | Type | Required | Default | Enum |
| --- | --- | --- | --- | --- |
| `studentId` | String | Yes | -- | -- |
| `batchId` | String | No | -- | -- |
| `examId` | String | No | -- | -- |
| `examName` | String | No | -- | -- |
| `score` | Number | No | -- | -- |
| `maxScore` | Number | No | -- | -- |
| `date` | String | No | -- | -- |
| `remarks` | String | No | -- | -- |
| `schoolId` | String | No | -- | -- |

### AnnouncementModel (`backend/models/Announcement.ts`) -> collection: `announcements`

| Field | Type | Required | Default | Enum |
| --- | --- | --- | --- | --- |
| `title` | String | Yes | -- | -- |
| `content` | String | No | -- | -- |
| `date` | String | No | -- | -- |
| `targetAudience` | String | No | -- | -- |
| `batchId` | String | No | -- | -- |
| `channels` | [String] | No | -- | -- |
| `type` | String | No | -- | -- |
| `schoolId` | String | No | -- | -- |

### StudyMaterialModel (`backend/models/StudyMaterial.ts`) -> collection: `studymaterials`

| Field | Type | Required | Default | Enum |
| --- | --- | --- | --- | --- |
| `title` | String | Yes | -- | -- |
| `description` | String | No | -- | -- |
| `type` | String | No | -- | pdf, video, homework, notes |
| `url` | String | No | -- | -- |
| `batchId` | String | No | -- | -- |
| `teacherId` | String | No | -- | -- |
| `dateAdded` | String | No | -- | -- |
| `dueDate` | String | No | -- | -- |
| `schoolId` | String | No | -- | -- |

### SalaryRecordModel (`backend/models/Salary.ts`) -> collection: `salaryrecords`

| Field | Type | Required | Default | Enum |
| --- | --- | --- | --- | --- |
| `teacherId` | String | Yes | -- | -- |
| `amount` | Number | Yes | -- | -- |
| `month` | String | No | -- | -- |
| `status` | String | No | `'pending'` | paid, pending |
| `paymentDate` | String | No | -- | -- |
| `schoolId` | String | No | -- | -- |

### TeacherPerformanceModel (`backend/models/Salary.ts`) -> collection: `teacherperformances`

| Field | Type | Required | Default | Enum |
| --- | --- | --- | --- | --- |
| `teacherId` | String | Yes | -- | -- |
| `reviewDate` | String | No | -- | -- |
| `rating` | Number | No | -- | -- |
| `feedback` | String | No | -- | -- |
| `schoolId` | String | No | -- | -- |

### VisitorModel (`backend/models/Visitor.ts`) -> collection: `visitors`

| Field | Type | Required | Default | Enum |
| --- | --- | --- | --- | --- |
| `name` | String | Yes | -- | -- |
| `phone` | String | No | -- | -- |
| `email` | String | No | -- | -- |
| `purpose` | String | No | -- | -- |
| `visitingTeacher` | String | No | -- | -- |
| `schoolId` | String | Yes | -- | -- |
| `entryTime` | Date | No | `Date.now` | -- |
| `exitTime` | Date | No | -- | -- |
| `notes` | String | No | -- | -- |

---

## 16. Frontend Page Deep Reference

Every useState, modal, form field, table column, tab, and user interaction per page.

### Dashboard.tsx

- **useState:** none (all data from `useCMS()`)
- **Sections:** Stat cards (role-conditional), Revenue bar chart (Recharts, admin/principal/accounts only), Recent enrollments list, Quick Access links (student/parent only)
- **Functions:** `getUserRole()` reads role from localStorage
- **Seed button:** calls `seedDatabase()` from context (admin/principal only)
- **Computed values:** `totalRevenue` (sum of paid fees), `pendingFees` (sum of pending/overdue), `revenueData` (monthly aggregation Jan-Dec)

### Students.tsx

- **useState:** `searchTerm`, `selectedStudent`, `isFormOpen`, `editingStudent`, `formData`
- **Add/Edit Modal fields:** Full Name, Email, Phone, Status (active/inactive), Batch checkboxes
- **Profile Modal sections:** Courses enrolled, Attendance summary (%), Fee status list, Performance history (score bars)
- **Table columns:** Name (+id), Contact (email+phone), Enrollment Date, Status badge, Actions (view/edit/delete)
- **Functions:** `getStudentBatches()`, `getStudentFees()`, `getStudentAttendance()`, `getStudentPerformance()`, `handleBatchToggle()`

### Teachers.tsx

- **useState:** `searchTerm`, `selectedTeacher`, `isFormOpen`, `editingTeacher`, `formData`
- **Add/Edit Modal fields:** Full Name, Email, Phone, Subject, Status
- **Table columns:** Name (+id), Contact, Subject badge, Status badge, Actions (edit/delete/drill-down)
- **Drill-down:** clicking a row replaces the page with `<TeacherDetails>` component

### TeacherDetails.tsx (component, not a page)

- **Props:** `teacher`, `onBack`
- **Tab 1 "Overview & Schedule":** Subject allocation, assigned batches (filtered from context by teacherId)
- **Tab 2 "Salary Tracking":** Salary records table (Amount, Month, Status, Payment Date), Add salary form (amount, month, status)
- **Tab 3 "Performance Reports":** Review cards with star ratings (1-5), Add review form (date, rating, feedback)

### Batches.tsx

- **useState:** `searchTerm`, `isFormOpen`, `editingBatch`, `formData`
- **Add/Edit Modal fields:** Batch Name, Course Name, Assign Teacher (select), Schedule, Capacity (number), Enrolled (number)
- **Display:** Card grid (not table). Each card shows batch name, course, teacher, schedule, enrollment progress bar
- **Functions:** `getTeacherName(id)` resolves teacher display name

### Courses.tsx

- **useState:** `courses`, `loading`, `showForm`, `editCourse`, `form`
- **useEffect:** loads courses on mount via `courseApi.getAll()`
- **Inline form fields:** Course Name, Duration, Fee (INR), Instructor, Description
- **Display:** Card grid. Each card shows course name, status badge, description, duration, fee, instructor
- **Data source:** `courseApi` directly (not CMSContext)

### Fees.tsx

- **useState:** 11 variables including `activeTab`, `paymentModalOpen`, `receiptModalOpen`, `isProcessingPayment`, `notification`
- **Tabs:** "overview" (student fee summary cards) and "records" (full fee table)
- **Add/Edit Modal fields:** Student (select), Title, Amount (INR), Due Date, Status
- **Payment Modal:** student name, fee title, amount display, payment method radio (Card/UPI), Pay button with spinner
- **Receipt Modal:** institute header, student info, receipt details table, Download PDF button (simulated)
- **Table columns (records tab):** Student (+id), Title, Amount, Due Date, Status badge, Actions (pay/receipt/edit/delete)
- **Functions:** `processPayment()` simulates 2s delay, `handleSendReminder()` shows notification

### Payments.tsx

- **useState:** none
- **Sections:** Summary cards (Paid/Pending/Overdue totals), Pending payments table, Payment history table
- **Pending table columns:** Student, Title, Amount, Due Date, Status, Action (Pay Now)
- **History table columns:** Student, Title, Amount, Payment Date, Status
- **Key function:** `handlePay(feeId, amount, studentId)` creates Razorpay order -> opens Razorpay checkout popup -> verifies payment
- **External dependency:** `window.Razorpay` SDK must be loaded

### Attendance.tsx

- **useState:** `activeTab`, `selectedBatchId`, `selectedDate`, `isScanning`, `scanResult`
- **Tab "students":** Date picker, batch selector, student card grid (green/red = present/absent), Mark All buttons
- **Tab "teachers":** Date picker, teacher card grid, Mark All buttons
- **Tab "report":** Daily summary cards (student/teacher stats), Batch breakdown table
- **Batch breakdown table columns:** Batch Name, Course, Teacher, Attendance (fraction + % badge)
- **Functions:** `simulateQRScan()` fakes 1.5s biometric scan, `getDailyReport()` computes daily stats

### Exams.tsx

- **useState:** 10 variables including `activeTab`, `examFormData`, `selectedExamId`, `marksData`, `reportCardModalOpen`
- **Tab "exams":** Search + exams table
- **Tab "results":** Exam selector, marks entry table, Save All Marks button
- **Tab "analytics":** Exam selector, stat cards (avg/pass%/highest), top performers list
- **Exam Form Modal fields:** Title, Batch (select), Date, Max Score, Question Paper (file upload simulated)
- **Report Card Modal:** institute header, student name, batch, exam title, marks display, teacher remarks, signature lines, Download PDF
- **Exams table columns:** Title, Batch, Date, Max Score, Question Paper, Actions (enter marks/edit/delete)
- **Results table columns:** Student, Score (number input), Remarks (text input), Report Card (Generate button)
- **Functions:** `simulateFileUpload()`, `handleLoadMarks()`, `handleSaveMarks()`, `getAnalytics()`

### Communication.tsx

- **useState:** `searchTerm`, `isFormOpen`, `formData`, `notification`
- **Compose Modal fields:** Message Type (general/homework/fee-reminder/exam-schedule/holiday), Target Audience (everyone/students/teachers/batch), Batch (conditional), Channels (email/sms/whatsapp toggles), Title, Content
- **Display:** Announcement card list (not table). Each card shows icon, title, type, date, audience, content, channel badges, delete button

### StudyMaterials.tsx

- **useState:** `searchTerm`, `activeFilter`, `isFormOpen`, `formData`, `notification`
- **Filter bar:** All, PDF, Video, Homework, Notes
- **Upload Modal fields:** Title, Description, Type (pdf/notes/homework/video), Target Batch (select), Due Date (homework only), File upload or URL input
- **Display:** Card grid. Each card shows type icon/badge, title, description, batch, uploader, date, due date, download/watch button

### Visitors.tsx

- **useState:** `visitors`, `showForm`, `form`, `dateFilter`, `loading`
- **useEffect:** reloads visitors when `dateFilter` changes
- **Inline form fields:** Visitor Name, Phone, Email, Purpose, Visiting Teacher, Notes
- **Active visitors:** Card grid with checkout/delete actions, entry time, phone
- **Checked out table columns:** Name, Purpose, Entry time, Exit time, Contact
- **Data source:** `visitorApi` directly (not CMSContext)

### Reports.tsx

- **useState:** `activeTab` (fees/attendance/exams)
- **Tab "fees":** 3 stat cards (Revenue/Pending/Overdue), Monthly Revenue bar chart, Fee Status pie chart
- **Tab "attendance":** 3 stat cards (Students/Sessions/Batches), Attendance Rate bar chart, Batch attendance table
- **Tab "exams":** 3 stat cards (Exams/Results/Pass Rate), Exam results table
- **All data computed client-side** from CMSContext (no API calls)

### Chatbot.tsx

- **useState:** `messages` (starts with welcome message), `input`, `loading`
- **useRef:** `messagesEndRef` for auto-scroll
- **useEffect:** auto-scrolls to bottom on new messages
- **UI:** Scrollable message list with user/bot avatars, text input + send button
- **Functions:** `sendMessage()` calls `chatbotApi.sendMessage(input, context)` with user name/role from localStorage

### AIFeatures.tsx

- **Parent tabs:** prediction, test-generator, doubt-solver, study-plan
- **Sub-components:** `PredictionTab`, `TestGeneratorTab`, `DoubtSolverTab`, `StudyPlanTab`, `MarkdownRenderer`
- **PredictionTab:** Student selector -> AI prediction result (student info cards + markdown analysis)
- **TestGeneratorTab:** Subject, Topic, Difficulty, Count, Question Type toggles -> generated test paper in markdown
- **DoubtSolverTab:** Subject, Level, Question textarea -> AI solution in markdown
- **StudyPlanTab:** Student (optional), Subjects, Exam Date, Hours/Day -> study plan in markdown
- **MarkdownRenderer:** converts markdown to HTML with regex (headers, bold, italic, code, lists)

### Automation.tsx

- **Parent tabs:** fee-reminders, attendance-analytics
- **Sub-components:** `FeeRemindersTab`, `AttendanceAnalyticsTab`, `StatCard`, `SimpleMarkdown`
- **FeeRemindersTab:** Send button -> results table (Student, Pending Fees, Total Due, WhatsApp status)
- **AttendanceAnalyticsTab:** Run button -> 6 stat cards, batch-wise cards with progress bars, At-Risk students table, AI insights markdown
- **At-Risk table columns:** Student, Attended, Total, %, Status (Critical/Warning)

### Login.tsx

- **useState:** 11 variables: `step`, `isRegister`, `schoolCode`, `schoolName`, `name`, `email`, `password`, `role`, `phone`, `error`, `loading`
- **Step 1:** School Code input -> verify via API
- **Step 2 Login:** Email, Password
- **Step 2 Register:** Name, Email, Password, Role (select: admin/principal/hod/teacher/student/parent/accounts), Phone
- **Toggle:** switch between login and register mode

### SuperAdmin.tsx

- **useState:** `tab`, `analytics`, `schools`, `subscriptions`, `users`, `showForm`, `editingSchool`, `form`, `loading`
- **useEffect:** loads data when tab changes
- **Tab "overview":** 4 stat cards, plan distribution bars, recent schools
- **Tab "schools":** Schools table (Name, Code, Plan, Students, Teachers, Status, Actions), inline add/edit form
- **Tab "subscriptions":** Subscriptions table (School, Plan, Price, Period, Status)
- **Tab "users":** Users table (Name, Email, Role, School)
- **School form fields:** School Name, School Code (readonly when editing), Address, Phone, Email, Plan

### SuperAdminLogin.tsx

- **useState:** `isRegister`, `name`, `email`, `password`, `superSecret`, `error`, `loading`
- **Login fields:** Email, Password
- **Register fields:** Name, Email, Password, Platform Secret
- **Dark theme** (slate-900 background, purple accent)

---

## 17. CMSContext Complete CRUD Reference

All 34 CRUD functions available from `useCMS()` hook.

### State arrays loaded on mount (12 parallel fetches)

| State | Type | Endpoint |
| --- | --- | --- |
| `students` | `Student[]` | `GET /api/students` |
| `teachers` | `Teacher[]` | `GET /api/teachers` |
| `batches` | `Batch[]` | `GET /api/batches` |
| `fees` | `FeeRecord[]` | `GET /api/fees` |
| `attendance` | `AttendanceRecord[]` | `GET /api/attendance` |
| `teacherAttendance` | `TeacherAttendanceRecord[]` | `GET /api/teacher-attendance` |
| `exams` | `Exam[]` | `GET /api/exams` |
| `announcements` | `Announcement[]` | `GET /api/announcements` |
| `studyMaterials` | `StudyMaterial[]` | `GET /api/study-materials` |
| `performance` | `PerformanceRecord[]` | `GET /api/performance` |
| `salaries` | `SalaryRecord[]` | `GET /api/salary` |
| `teacherPerformances` | `TeacherPerformance[]` | `GET /api/teacher-performance` |
| `loading` | `boolean` | -- |

### CRUD functions

| # | Function signature | API call | What it does to state |
| --- | --- | --- | --- |
| 1 | `addStudent(data)` | `POST /api/students` | Appends to `students` |
| 2 | `updateStudent(id, data)` | `PUT /api/students/:id` | Replaces matching item in `students` |
| 3 | `deleteStudent(id)` | `DELETE /api/students/:id` | Removes from `students` |
| 4 | `addTeacher(data)` | `POST /api/teachers` | Appends to `teachers` |
| 5 | `updateTeacher(id, data)` | `PUT /api/teachers/:id` | Replaces matching item in `teachers` |
| 6 | `deleteTeacher(id)` | `DELETE /api/teachers/:id` | Removes from `teachers` |
| 7 | `addBatch(data)` | `POST /api/batches` | Appends to `batches` |
| 8 | `updateBatch(id, data)` | `PUT /api/batches/:id` | Replaces matching item in `batches` |
| 9 | `deleteBatch(id)` | `DELETE /api/batches/:id` | Removes from `batches` |
| 10 | `addFee(data)` | `POST /api/fees` | Appends to `fees` |
| 11 | `updateFee(id, data)` | `PUT /api/fees/:id` | Replaces matching item in `fees` |
| 12 | `deleteFee(id)` | `DELETE /api/fees/:id` | Removes from `fees` |
| 13 | `markAttendance(data)` | `POST /api/attendance` | Upserts (replaces or appends) in `attendance` |
| 14 | `markTeacherAttendance(data)` | `POST /api/teacher-attendance` | Upserts in `teacherAttendance` |
| 15 | `addExam(data)` | `POST /api/exams` | Appends to `exams` |
| 16 | `updateExam(id, data)` | `PUT /api/exams/:id` | Replaces matching item in `exams` |
| 17 | `deleteExam(id)` | `DELETE /api/exams/:id` | Removes from `exams` |
| 18 | `addAnnouncement(data)` | `POST /api/announcements` | Appends to `announcements` |
| 19 | `updateAnnouncement(id, data)` | `PUT /api/announcements/:id` | Replaces matching item in `announcements` |
| 20 | `deleteAnnouncement(id)` | `DELETE /api/announcements/:id` | Removes from `announcements` |
| 21 | `addStudyMaterial(data)` | `POST /api/study-materials` | Appends to `studyMaterials` |
| 22 | `updateStudyMaterial(id, data)` | `PUT /api/study-materials/:id` | Replaces matching item in `studyMaterials` |
| 23 | `deleteStudyMaterial(id)` | `DELETE /api/study-materials/:id` | Removes from `studyMaterials` |
| 24 | `addPerformance(data)` | `POST /api/performance` | Appends to `performance` |
| 25 | `updatePerformance(id, data)` | `PUT /api/performance/:id` | Replaces matching item in `performance` |
| 26 | `deletePerformance(id)` | `DELETE /api/performance/:id` | Removes from `performance` |
| 27 | `addSalary(data)` | `POST /api/salary` | Appends to `salaries` |
| 28 | `updateSalary(id, data)` | `PUT /api/salary/:id` | Replaces matching item in `salaries` |
| 29 | `deleteSalary(id)` | `DELETE /api/salary/:id` | Removes from `salaries` |
| 30 | `addTeacherPerformance(data)` | `POST /api/teacher-performance` | Appends to `teacherPerformances` |
| 31 | `updateTeacherPerformance(id, data)` | `PUT /api/teacher-performance/:id` | Replaces matching item in `teacherPerformances` |
| 32 | `deleteTeacherPerformance(id)` | `DELETE /api/teacher-performance/:id` | Removes from `teacherPerformances` |
| 33 | `seedDatabase()` | `POST /api/seed` | Reloads entire page to refresh all data |

Internal helper: `authFetch(url, options)` -- wraps `fetch()` with `Authorization: Bearer <token>` from localStorage.

---

## 18. Frontend API Service Reference (`frontend/services/api.ts`)

Functions that bypass CMSContext and call the backend directly.

### Base helper

`request<T>(url, options?)` -- Generic authenticated fetch. Auto-injects JWT Bearer token, sets JSON Content-Type, parses JSON response. Throws on non-ok status.

### API modules

**`authApi`**

| Function | Method | Endpoint | Body | Returns |
| --- | --- | --- | --- | --- |
| `verifySchool(schoolCode)` | POST | `/api/auth/verify-school` | `{ schoolCode }` | `{ schoolCode, schoolName, logo }` |
| `login(data)` | POST | `/api/auth/login` | `{ email, password, schoolCode? }` | `{ token, user }` |
| `register(data)` | POST | `/api/auth/register` | `{ name, email, password, role, ... }` | `{ token, user }` |
| `getProfile()` | GET | `/api/auth/profile` | -- | `{ id, name, email, role, ... }` |

**`superAdminApi`**

| Function | Method | Endpoint |
| --- | --- | --- |
| `getAnalytics()` | GET | `/api/super-admin/analytics` |
| `getSchools()` | GET | `/api/super-admin/schools` |
| `createSchool(data)` | POST | `/api/super-admin/schools` |
| `updateSchool(id, data)` | PUT | `/api/super-admin/schools/:id` |
| `deleteSchool(id)` | DELETE | `/api/super-admin/schools/:id` |
| `getSubscriptions()` | GET | `/api/super-admin/subscriptions` |
| `updateSubscription(id, data)` | PUT | `/api/super-admin/subscriptions/:id` |
| `getUsers()` | GET | `/api/super-admin/users` |

**`courseApi`**

| Function | Method | Endpoint |
| --- | --- | --- |
| `getAll()` | GET | `/api/courses` |
| `create(data)` | POST | `/api/courses` |
| `update(id, data)` | PUT | `/api/courses/:id` |
| `delete(id)` | DELETE | `/api/courses/:id` |

**`visitorApi`**

| Function | Method | Endpoint |
| --- | --- | --- |
| `getAll(date?)` | GET | `/api/visitors?date=...` |
| `create(data)` | POST | `/api/visitors` |
| `checkout(id)` | PUT | `/api/visitors/:id/checkout` |
| `delete(id)` | DELETE | `/api/visitors/:id` |

**`chatbotApi`**

| Function | Method | Endpoint |
| --- | --- | --- |
| `sendMessage(message, context?)` | POST | `/api/chatbot/chat` |

**`paymentApi`**

| Function | Method | Endpoint |
| --- | --- | --- |
| `createOrder(data)` | POST | `/api/fees/create-order` |
| `verifyPayment(data)` | POST | `/api/fees/verify-payment` |

Note: These point to `/api/fees/*` but backend mounts at `/api/payments/*`. This is a known mismatch (see Section 11.3).

**`notifyApi`**

| Function | Method | Endpoint |
| --- | --- | --- |
| `sendWhatsApp(data)` | POST | `/api/notify/whatsapp` |
| `sendFeeReminder(data)` | POST | `/api/notify/fee-reminder` |

**`aiApi`**

| Function | Method | Endpoint |
| --- | --- | --- |
| `predictPerformance(data)` | POST | `/api/ai/predict-performance` |
| `generateTest(data)` | POST | `/api/ai/generate-test` |
| `solveDoubt(data)` | POST | `/api/ai/solve-doubt` |
| `generateStudyPlan(data)` | POST | `/api/ai/study-plan` |

**`automationApi`**

| Function | Method | Endpoint |
| --- | --- | --- |
| `triggerFeeReminders()` | POST | `/api/automation/fee-reminders` |
| `getAttendanceAnalytics()` | GET | `/api/automation/attendance-analytics` |

---

## 19. Backend Utility Functions Reference

### `backend/utils/aiChatbot.ts`

| Function | Exported | Description |
| --- | --- | --- |
| `getAIClient()` | No | Lazily initializes `GoogleGenAI` from `GEMINI_API_KEY`. Returns `null` if key missing or placeholder |
| `localChatResponse(message, context?)` | No | Pattern-matching fallback. Keyword triggers: greetings, fees, attendance, exams, batches, study materials, courses, teachers, students, communication, help, thanks, bye. Default: generic help message |
| `generateChatResponse(message, context?)` | Yes | Tries Gemini AI model `gemini-3.1-flash-lite-preview` with system prompt. Falls back to `localChatResponse` on any error |

### `backend/utils/razorpay.ts`

| Function | Exported | Description |
| --- | --- | --- |
| `getRazorpay()` | Yes | Lazily creates `Razorpay` instance from `RAZORPAY_KEY` + `RAZORPAY_SECRET`. Returns `null` if not configured |
| `verifyRazorpaySignature(orderId, paymentId, signature)` | Yes | Creates HMAC-SHA256 of `orderId\|paymentId` using `RAZORPAY_SECRET`, compares with provided signature. Returns `boolean` |

### `backend/utils/whatsapp.ts`

| Function | Exported | Description |
| --- | --- | --- |
| `sendWhatsApp(phone, message)` | Yes | Sends text message via `POST https://graph.facebook.com/v18.0/{WHATSAPP_PHONE_ID}/messages`. Returns `true` on success, `false` if not configured or on error |
| `formatFeeReminder(studentName, courseName, amount, dueDate)` | Yes | Returns: `Dear {name}, your fee of Rs.{amount} for {course} is due on {date}. Please pay at your earliest convenience.` |
| `formatAttendanceAlert(studentName, batchName, date, status)` | Yes | Returns: `Attendance Alert: {name} was marked {status} in {batch} on {date}.` |
| `formatExamAnnouncement(examTitle, batchName, date)` | Yes | Returns: `Exam Announcement: {title} for {batch} is scheduled on {date}. Please prepare accordingly.` |

---

## 20. Complete Role Permissions Grid

All 8 roles mapped against every feature. Read this as a cross-reference matrix.

### Frontend sidebar visibility (`Layout.tsx`)

| Nav Item | admin | principal | hod | teacher | student | parent | accounts |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Dashboard | Y | Y | Y | Y | Y | Y | Y |
| Students | Y | Y | Y | Y | -- | -- | Y |
| Teachers | Y | Y | Y | -- | -- | -- | -- |
| Batches | Y | Y | Y | Y | -- | -- | -- |
| Courses | Y | Y | Y | Y | -- | -- | -- |
| Fees | Y | Y | -- | -- | Y | Y | Y |
| Payments | Y | Y | -- | -- | -- | -- | Y |
| Attendance | Y | Y | Y | Y | -- | -- | -- |
| Exams | Y | Y | Y | Y | Y | -- | -- |
| Communication | Y | Y | Y | Y | -- | -- | -- |
| Study Materials | Y | Y | Y | Y | Y | -- | -- |
| Visitors | Y | Y | -- | Y | -- | -- | Y |
| Reports | Y | Y | -- | -- | -- | -- | -- |
| AI Chatbot | Y | Y | Y | Y | Y | Y | Y |
| AI Features | Y | Y | Y | Y | -- | -- | -- |
| Automation | Y | Y | -- | -- | -- | -- | -- |

### Backend API read access (GET routes)

| Endpoint | admin | principal | hod | teacher | student | parent | accounts |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `/api/students` | Y | Y | Y | Y | -- | -- | Y |
| `/api/teachers` | Y | Y | Y | -- | -- | -- | -- |
| `/api/batches` | Y | Y | Y | Y | -- | -- | -- |
| `/api/courses` | Y | Y | Y | Y | Y | -- | -- |
| `/api/fees` | Y | Y | -- | -- | Y | Y | Y |
| `/api/payments` | Y | Y | -- | -- | -- | -- | Y |
| `/api/attendance` | Y | Y | Y | Y | Y | Y | -- |
| `/api/teacher-attendance` | Y | Y | Y | -- | -- | -- | -- |
| `/api/exams` | Y | Y | Y | Y | Y | -- | -- |
| `/api/announcements` | Y | Y | Y | Y | Y | Y | Y |
| `/api/study-materials` | Y | Y | Y | Y | Y | -- | -- |
| `/api/performance` | Y | Y | Y | Y | Y | Y | -- |
| `/api/salary` | Y | Y | -- | -- | -- | -- | Y |
| `/api/teacher-performance` | Y | Y | Y | -- | -- | -- | -- |
| `/api/visitors` | Y | -- | -- | Y | -- | -- | Y |
| `/api/dashboard/stats` | Y | Y | Y | Y | Y | Y | Y |

### Backend API write access (POST/PUT/DELETE)

| Endpoint | admin | principal | hod | teacher | student | parent | accounts |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Students CUD | Y | Y | -- | -- | -- | -- | -- |
| Teachers CUD | Y | Y | -- | -- | -- | -- | -- |
| Batches CUD | Y | Y | Y | -- | -- | -- | -- |
| Courses CUD | Y | Y | Y | -- | -- | -- | -- |
| Fees CUD | Y | -- | -- | -- | -- | -- | Y |
| Payments CUD | Y | -- | -- | -- | -- | -- | Y |
| Payment create-order | Y | -- | -- | -- | Y | Y | Y |
| Payment verify | Y | -- | -- | -- | Y | Y | Y |
| Attendance mark | Y | Y | -- | Y | -- | -- | -- |
| Teacher attendance mark | Y | Y | -- | -- | -- | -- | -- |
| Exams CUD | Y | Y | Y | Y | -- | -- | -- |
| Announcements CUD | Y | Y | Y | Y | -- | -- | -- |
| Study Materials CUD | Y | Y | Y | Y | -- | -- | -- |
| Performance CUD | Y | Y | -- | Y | -- | -- | -- |
| Salary CUD | Y | -- | -- | -- | -- | -- | Y |
| Teacher Perf CUD | Y | Y | -- | -- | -- | -- | -- |
| Visitors create/checkout | Y | -- | -- | Y | -- | -- | Y |
| Visitors delete | Y | -- | -- | -- | -- | -- | -- |
| AI predict/test | Y | Y | Y | Y | -- | -- | -- |
| AI doubt/plan | Y | Y | Y | Y | Y | -- | -- |
| Automation | Y | Y | -- | -- | -- | -- | -- |
| WhatsApp send | Y | Y | -- | -- | -- | -- | -- |
| WhatsApp fee reminder | Y | Y | -- | -- | -- | -- | Y |
| Seed database | Y | Y | -- | -- | -- | -- | -- |

---

## 21. Data Flow Diagrams

### Login Flow (School User)

```
Browser                     Frontend                      Backend
  |                           |                             |
  |-- enter school code ----> Login.tsx                     |
  |                           |-- POST /api/auth/verify --> authController.verifySchool
  |                           |<--- { schoolName } ---------|
  |-- enter email/password -> Login.tsx                     |
  |                           |-- POST /api/auth/login ---> authController.login
  |                           |                             |-- SchoolModel.findOne
  |                           |                             |-- UserModel.findOne
  |                           |                             |-- bcrypt.compare
  |                           |                             |-- generateToken(JWT)
  |                           |<--- { token, user } --------|
  |                           |-- localStorage.setItem('token', token)
  |                           |-- localStorage.setItem('user', user)
  |                           |-- onLogin(user)
  |                           |
  |                           App.tsx re-renders with user
  |                           |-- CMSProvider mounts
  |                           |-- 12x parallel GET /api/* -> all controllers
  |                           |<--- all data arrays ---------|
  |<-- Dashboard shown -------|
```

### Payment Flow (Razorpay)

```
Payments.tsx                  Backend                     Razorpay
  |                             |                           |
  |-- click "Pay Now" -------> |                           |
  |-- POST /api/payments/      |                           |
  |   create-order ----------> paymentController            |
  |                             |-- razorpay.orders.create ------------> creates order
  |                             |<----- order object -------------------|
  |                             |-- PaymentModel.save(status:'created')
  |<--- { orderId, key } ------|                           |
  |                             |                           |
  |-- new Razorpay(options) ---|-------------------------> opens checkout popup
  |-- user pays in popup ------|-------------------------> processes payment
  |<--- success callback ------|<--------------------------|
  |                             |                           |
  |-- POST /api/payments/      |                           |
  |   verify-payment --------> paymentController            |
  |                             |-- verifyRazorpaySignature (HMAC-SHA256)
  |                             |-- PaymentModel.update(status:'paid')
  |                             |-- FeeRecordModel.update(status:'paid')
  |<--- { success: true } -----|                           |
  |-- updateFee in context     |                           |
```

### Attendance Marking Flow

```
Attendance.tsx                 Backend                     MongoDB
  |                              |                           |
  |-- select batch + date        |                           |
  |-- click student card ------> toggles in presentStudentIds
  |-- calls markAttendance() --> |                           |
  |                              POST /api/attendance        |
  |                              |-- findOne({batchId,date,schoolId})
  |                              |   found? -> update presentStudentIds
  |                              |   not found? -> create new record
  |                              |-------------------------> save/update
  |<--- updated record ---------|                           |
  |-- state updated in context   |                           |
```

### AI Feature Flow (example: Performance Prediction)

```
AIFeatures.tsx                 Backend                     Gemini AI
  |                              |                           |
  |-- select student             |                           |
  |-- click Predict -----------> |                           |
  |                              POST /api/ai/predict-performance
  |                              |-- StudentModel.findById
  |                              |-- PerformanceRecordModel.find
  |                              |-- AttendanceRecordModel.find
  |                              |-- compute attendance %
  |                              |-- build prompt with student data
  |                              |-- askGemini(prompt) ----------------> Gemini generates analysis
  |                              |<--- analysis text -------------------|
  |                              |   (or local fallback if Gemini unavailable)
  |<--- { student, analysis } ---|                           |
  |-- render markdown result     |                           |
```

---

This coding book is meant to be the "do not waste time searching" map for the project. If you add new features, update this file alongside the code so the next developer inherits the same clarity.
