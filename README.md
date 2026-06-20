# PAKKA — Employee Exit Management System (EEMS)

> A full-stack, role-based Employee Exit & Offboarding platform built with **React + Vite** (frontend) and **Express + MongoDB** (backend).

---

## 📋 Table of Contents

1. [Project Overview](#-project-overview)
2. [Recent Changes](#-recent-changes--admin-role-removed)
3. [How to Run](#-how-to-run-the-project)
4. [Login Credentials](#-login-credentials)
5. [Roles & Features](#-features-by-role)
6. [Resignation Workflow](#-resignation-workflow)
7. [Project Structure](#️-project-structure)
8. [Tech Stack](#️-tech-stack)
9. [API Endpoints](#️-api-endpoints)
10. [Email Simulation](#-email-simulation)
11. [Design System](#-design-system)

---

## 🧾 Project Overview

**PAKKA EEMS** is a complete Employee Exit Management System that digitizes and streamlines the entire offboarding process of an organization — from the moment an employee submits their resignation to the final issuance of relieving and experience letters.

The system supports **4 core roles**:

| Role | Who They Are |
|---|---|
| 👷 **Employee** | The person resigning |
| 👨‍💼 **Leader** | The reporting manager who reviews resignations |
| 👩‍💼 **HR** | Human Resources — oversees the entire process |
| 💻 **IT** | IT Support — handles clearances and asset recovery |

---

## 🔄 Recent Changes — Admin Role Removed

### What Changed & Why

In the previous version of the system, there was a **5th role: Admin**. After a detailed review of the system's responsibilities and access requirements, the **Admin role has been completely removed** from the application.

### Why Was Admin Removed?

The Admin role was a **redundant role** — it had the same access and permissions as the HR role. Instead of having two roles doing the same job, we simplified the system to make it **cleaner, easier to maintain, and easier to explain**.

> "If two roles do the same thing, one of them is unnecessary."

### Files That Were Modified

| File | What Was Changed |
|---|---|
| `src/App.jsx` | Removed `case 'Admin'` from the role-based dashboard router |
| `src/pages/LoginPage.jsx` | Removed Admin test credentials from the login hint panel |
| `src/components/layout/Navbar/Navbar.jsx` | Removed `'Admin'` from navigation visibility checks for Assets and Clearances links |
| `src/pages/AssetManagement.jsx` | Removed `'Admin'` from both the data fetch access guard and the page-level authorization check |
| `src/pages/ClearanceDashboard.jsx` | Removed `'Admin'` from the clearance page authorization check |

### Before vs After

**Before (5 roles):**
```
Employee → Leader → HR → Admin → IT
```

**After (4 roles):**
```
Employee → Leader → HR → IT
```

### Impact

- ✅ No features were lost — HR now covers everything Admin used to do
- ✅ The login page no longer shows Admin test credentials
- ✅ Admin users attempting to log in will be redirected to the login page (no dashboard access)
- ✅ Asset Management and Clearance pages are now guarded for IT and HR only
- ✅ Navigation links are only shown to relevant roles

---

## 🚀 How to Run the Project

### Prerequisites
- Node.js v18+
- npm v9+
- MongoDB is **embedded** (uses `mongodb-memory-server` — no external MongoDB needed)

### Step 1 — Start the Backend (API Server)

Open a **PowerShell / CMD** window and run:

```powershell
cd "C:\Users\Asus\OneDrive\Desktop\employee exit\server"
npm run dev
```

The backend starts on → **http://localhost:5000**  
You should see: `Server running on port 5000` and `Database seeded with test users...`

---

### Step 2 — Start the Frontend (Vite Dev Server)

Open a **second PowerShell / CMD** window and run:

```powershell
cd "C:\Users\Asus\OneDrive\Desktop\employee exit"
npm run dev
```

The frontend starts on → **http://localhost:5173**

---

### Step 3 — Open the App

Open your browser and go to: **http://localhost:5173**

You will see the **PAKKA** login page.

---

## 🔐 Login Credentials

Use these credentials to test each role in the system:

| Role | Email | Password |
|---|---|---|
| 👷 **Employee** | alice@pakka.com | `employee` |
| 👷 **Employee** | john@pakka.com | `password` |
| 👷 **Employee** | sarah@pakka.com | `password` |
| 👨‍💼 **Leader** | bob@pakka.com | `leader` |
| 👩‍💼 **HR** | carol@pakka.com | `hr` |
| 💻 **IT** | it@pakka.com | `it` |

> ⚠️ Note: The **Admin** role has been removed from the system. The `dave@pakka.com` account is no longer active.

---

## 🧩 Features by Role

### 👷 Employee
- Submit resignation (reason, context, last working day)
- View resignation lifecycle on a visual timeline (Pending → Approved → Completed)
- **Revoke Response Panel** — when a leader revokes a resignation, the employee can:
  - ✅ **Accept Revocation** — withdraws resignation, continues employment
  - 🔄 **Re-submit to Leader** — sends resignation back as Pending with a farewell email
- Manage KT (Knowledge Transfer) checklist
- Assign successor and upload documentation link
- Fill offboarding logistics (personal email, asset return slot)
- View department clearance statuses
- Complete exit interview / survey
- Download Relieving Letter & Experience Certificate (on completion)

---

### 👨‍💼 Leader
- Dashboard with team stats (Pending, Approved, Revoked, Completed)
- View all team exit requests in a rich interactive table
- Per-employee inline actions with comment field:
  - ✅ **Accept Resignation** — triggers full clearance pipeline, notifies employee
  - 🔄 **Revoke Resignation** — sends email to employee with two options
  - ✗ **Reject Resignation** — notifies employee
- See employee's live response to revocation in the table
- View full exit request detail page
- Update KT handover tasks

---

### 👩‍💼 HR
- Comprehensive analytics dashboard with charts:
  - Sentiment distribution
  - Department-wise exit trends
  - Timeline analytics
- View all exit requests across the organization
- Approve or reject resignations from the detail view
- Monitor clearance pipeline progress for each employee
- Finalize offboarding and issue:
  - 📄 Relieving Letter
  - 📄 Experience Certificate

---

### 💻 IT Support
- **IT Clearance Desk** — deactivate accounts:
  - Google Workspace, Slack, AWS, GitHub, VPN
- **Asset Recovery Desk** — track returned assets:
  - Mark returned with condition (Good / Damaged / Missing) + remarks

---

## 🔄 Resignation Workflow

This is the complete end-to-end flow of a resignation in the system:

```
Employee submits resignation
         │
         ▼
    Leader reviews
         │
    ┌────┴──────────────┐
    │                   │
  Accept             Revoke ─────────────────────────────┐
    │                                                     │
    ▼                                         Email sent to employee
Clearances                                               │
auto-created                         ┌───────────────────┴──────────────────┐
    │                                │                                      │
IT / HR                     Accept Revocation                  Re-submit Resignation
                            (stays employed)               (back to Leader as Pending)
    │                                                                       │
    ▼                                                          Farewell email → Employee
Exit Interview                                                 Leader must re-review
    │
    ▼
HR finalizes → Relieving + Experience Letter issued
    │
    ▼
  COMPLETED ✅
```

---

## 🗂️ Project Structure

```
employee exit/
├── server/                          ← Express.js Backend
│   ├── config/
│   │   └── db.js                    ← MongoDB (in-memory) connection
│   ├── controllers/
│   │   ├── authController.js        ← Login / Register logic
│   │   ├── resignationController.js ← Core resignation CRUD + revoke workflow
│   │   ├── clearanceController.js   ← Department clearance management
│   │   ├── assetController.js       ← Asset return tracking
│   │   └── exitInterviewController.js ← Exit survey management
│   ├── middleware/
│   │   └── authMiddleware.js        ← JWT protect + role-based authorize
│   ├── models/
│   │   ├── User.js                  ← User schema (role, leaderId, etc.)
│   │   ├── Resignation.js           ← Resignation schema (status, revokeResponse, etc.)
│   │   ├── Clearance.js             ← Department clearance schema
│   │   ├── Asset.js                 ← Asset schema
│   │   └── ExitInterview.js         ← Exit interview/survey schema
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── resignationRoutes.js
│   │   ├── clearanceRoutes.js
│   │   ├── assetRoutes.js
│   │   └── exitInterviewRoutes.js
│   ├── package.json
│   └── server.js                    ← Express app entry point + DB seeding
│
├── src/                             ← React Frontend (Vite)
│   ├── api/
│   │   └── axiosClient.js           ← Axios instance (base URL: localhost:5000/api)
│   ├── components/
│   │   ├── forms/
│   │   │   └── ResignationForm.jsx  ← Employee resignation submission form
│   │   ├── layout/
│   │   │   └── Navbar/              ← Top navigation bar (role-aware links)
│   │   └── ui/
│   │       ├── Button/              ← Reusable Button component
│   │       └── Timeline/            ← Resignation lifecycle timeline
│   ├── context/
│   │   └── AuthContext.jsx          ← React context: user state + JWT token
│   ├── pages/
│   │   ├── LoginPage.jsx            ← Login form
│   │   ├── RegisterPage.jsx         ← New user registration
│   │   ├── EmployeeDashboard.jsx    ← Employee offboarding hub
│   │   ├── LeaderDashboard.jsx      ← Leader: review / accept / revoke resignations
│   │   ├── HRDashboard.jsx          ← HR analytics + sentiment + oversight
│   │   ├── ClearanceDashboard.jsx   ← IT clearance desk
│   │   ├── ExitRequestDetail.jsx    ← Detailed exit view (all roles)
│   │   ├── ExitRequestList.jsx      ← List of all exits (HR + Leader)
│   │   └── AssetManagement.jsx      ← IT asset tracking
│   ├── routes/
│   │   └── PrivateRoutes.jsx        ← Route guard (requires auth token)
│   ├── App.jsx                      ← Router + role-based dashboard routing
│   ├── index.css                    ← Global design tokens + glassmorphism theme
│   └── main.jsx                     ← React entry point
│
├── package.json                     ← Frontend dependencies
├── vite.config.js                   ← Vite + proxy config (port 5173 → 5000)
└── README.md                        ← This file
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, Vite, React Router v7, TanStack Query v5 |
| **State Management** | React Context API + TanStack Query |
| **UI / Styling** | Vanilla CSS (glassmorphism dark theme), Lucide React icons |
| **Charts** | Recharts |
| **Backend** | Express.js 5 |
| **Authentication** | JWT (jsonwebtoken) + bcryptjs |
| **Database** | Mongoose + mongodb-memory-server (in-memory, zero setup) |
| **Dev Tools** | nodemon, concurrently, ESLint |

---

## ⚙️ API Endpoints

### Auth
| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/login` | Public |
| POST | `/api/auth/register` | Public |

### Resignations
| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/exit-requests` | All roles |
| POST | `/api/exit-requests` | Employee |
| GET | `/api/exit-requests/:id` | All roles |
| PUT | `/api/exit-requests/:id` | Leader, HR |
| PUT | `/api/exit-requests/reject/:id` | Leader, HR |
| PUT | `/api/exit-requests/revoke/:id` | Leader, HR |
| PUT | `/api/exit-requests/:id/revoke-response` | **Employee** only |
| PUT | `/api/exit-requests/:id/kt` | Employee, Leader |
| PUT | `/api/exit-requests/:id/contact` | Employee |

### Clearances
| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/clearance/:resignationId` | All roles |
| PUT | `/api/clearance/:id` | IT, HR |

### Assets
| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/assets` | IT, HR |
| PUT | `/api/assets/return/:id` | IT |

### Exit Interviews
| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/exit-interviews` | HR |
| POST | `/api/exit-interviews` | Employee |

---

## ✉️ Email Simulation

Since this is a demo project, emails are **simulated via server console logs**.  
Every email event prints to the terminal with a `[EMAIL SIMULATED]` header including **To**, **Subject**, and full **Body**.

| Event | Recipients |
|---|---|
| Resignation submitted | Leader |
| Resignation approved | Employee |
| Resignation rejected | Employee |
| Resignation revoked | Employee (with 2 action options) |
| Employee accepts revocation | Leader |
| Employee re-submits resignation | Leader + Employee (farewell email) |

---

## 🎨 Design System

- **Theme**: Premium Light Theme (`rgba` glassmorphism + `backdrop-filter: blur` on light surfaces)
- **Brand Colors**:
  - Pakka Green (`--primary-color`) — primary actions
  - Pakka Maroon (`--danger-color`) — destructive actions
  - Pakka Yellow (`--warning-color`) — pending/caution states
  - Pakka Blue (`--info-color`) — informative links
- **Typography**: Nunito Sans system font with weighted hierarchy
- **Components**: Light Glass cards, refined borders, animated hover states, smooth transitions

---

*Built with ❤️ as a full-stack portfolio project — PAKKA EEMS*
