# CampusConnect AI – Smart Campus Resource Manager

A complete, full-stack web application built for the **Foundations of Artificial Intelligence (FAI)** academic project. It demonstrates the practical implementation of **all nine FAI modules (I–IX)** using real, local JavaScript algorithms, a real SQLite database (11 tables), JWT authentication with role-based access control, interactive analytics, conflict-detecting bookings, an AI Laboratory, and a smart campus chatbot.

> **100% Local AI**: Zero paid API keys or external AI subscriptions required.

---

## 1. Quick Start

### Prerequisites
- **Node.js v22+** (uses Node's built-in `node:sqlite` — verified on v26.13.1)
- **npm**

### Installation & Running

```bash
cd campusconnect-ai

# 1. Install backend & frontend dependencies
npm install
npm --prefix client install

# 2. Initialize & seed SQLite database (safe to reset anytime)
npm run seed

# 3. Run automated verification tests (all 9 AI modules + CSP + Chatbot)
npm test

# 4. Start both Backend (port 5000) & Frontend (port 5173)
npm run dev
```

Or build for production and serve everything from port `5000`:
```bash
npm run build
npm start
```

Open **http://localhost:5173** (dev) or **http://localhost:5000** (production).

---

## 2. Sample Login Credentials

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@campusconnect.edu` | `admin123` | Manage resources, users, approvals, KB, analytics |
| **Faculty** | `faculty@campusconnect.edu` | `faculty123` | Reserve resources (auto-approved), view analytics |
| **Student** | `student@campusconnect.edu` | `student123` | Search, book (pending approval), AI Lab, Chatbot |

*(Quick demo buttons are also provided on the Login page for effortless classroom presentations!)*

---

## 3. FAI Modules I–IX Mapping

| Module | Concept Implemented | File | Where to Demo |
| :--- | :--- | :--- | :--- |
| **Module I** | Intelligent Agent Architecture (PEAS Framework) | `server/ai/module1_agent.js` | AI Laboratory → Mod I |
| **Module II** | Uninformed Search — Breadth-First Search (BFS) | `server/ai/module2_bfs.js` | AI Laboratory → Mod II |
| **Module III** | Informed Search — A\* (`f(n) = g(n) + h(n)`) | `server/ai/module3_astar.js` | AI Laboratory → Mod III & AI Agent |
| **Module IV** | Optimal Decisions — CSP with Backtracking | `server/ai/module4_csp.js` | AI Laboratory → Mod IV & Bookings |
| **Module V** | Inferences — Forward Chaining Rule Engine | `server/ai/module5_inference.js` | AI Laboratory → Mod V & AI Agent |
| **Module VI** | Knowledge Representation — Triples & Frames | `server/ai/module6_knowledge.js` | Knowledge Base Explorer & Mod VI |
| **Module VII** | State Space Planning — STRIPS Action Plan | `server/ai/module7_planning.js` | AI Laboratory → Mod VII |
| **Module VIII** | Uncertainty in AI — Bayes' Theorem Estimator | `server/ai/module8_bayesian.js` | AI Laboratory → Mod VIII & AI Agent |
| **Module IX** | Learning Agents — ID3 Decision Tree (Entropy/IG) | `server/ai/module9_dtree.js` | AI Laboratory → Mod IX |

---

## 4. Database Schema (11 SQLite Tables)

Stored at `server/database/campusconnect.sqlite`:
`users`, `campus_buildings`, `facilities`, `resources`, `resource_facilities`, `resource_schedules`, `bookings`, `notifications`, `feedback`, `knowledge_base`, `learning_data`.

---

## 5. Architecture Overview

- **Backend**: Node.js, Express.js, `node:sqlite`, `bcryptjs`, `jsonwebtoken`, REST API (`/api/*`)
- **Frontend**: React 18, Vite, Tailwind CSS v4, Lucide React icons, Recharts analytics
- **AI Engine**: Modular local JavaScript algorithms inside `server/ai/`

---

## 6. Classroom Presentation Tips

1. Start at the **Landing Page** to show the problem statement and Modules I–IX overview.
2. Sign in as **Admin** using the quick demo button.
3. Show the **Dashboard** charts loaded live from SQLite.
4. Try creating a **conflicting booking** in **Resources** to demonstrate live CSP conflict detection and AI alternative suggestions.
5. Open **AI Resource Agent** and run a workshop recommendation with Projector set to *"Uncertain (Let Bayes Estimate)"*.
6. Walk through **AI Laboratory (I–IX)** tab-by-tab to demonstrate every single algorithm live, including adding a feedback row in Module IX to retrain the Decision Tree!
7. Finish with the **AI Chatbot** answering natural-language queries live.
