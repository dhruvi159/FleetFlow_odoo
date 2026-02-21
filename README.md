# FleetFlow: Next-Gen Digital Fleet Management Hub 🚛💨

**"Transforming raw logistics data into actionable enterprise intelligence."**

FleetFlow is a high-performance, centralized digital hub designed to replace manual logbooks with rule-based automation. It manages the entire lifecycle of a delivery fleet—from driver compliance and logistics dispatch to deep financial analytics.

---

## 🚀 Key Feature Pillars

### 1. 🛡️ Safety & Compliance Hub
*   **Proactive Guardrails**: Automated system blocks for trip assignments if a driver's license is expired.
*   **Performance Metrics**: Real-time safety scores and trip completion rate analysis.
*   **Dynamic Status**: Live duty-status toggling with integrated compliance verification.

### 2. 📍 Logistics & Dispatch Engine
*   **Intelligent Dispatching**: Streamlined origin-to-destination routing with precise cargo load (tons) accounting.
*   **Asset Lifecycle Tracking**: Seamless odometer synchronization across vehicles to monitor wear and tear.
*   **Real-time Visibility**: Live status overview of vehicles (Available, On Trip, Maintenance).

### 3. 📊 Operational Intelligence & Financial Analytics
*   **Enterprise ROI module**: Dynamic calculation using the formula: `(Revenue - (Maintenance + Fuel)) / Acquisition Cost`.
*   **Fuel Efficiency Index**: Sub-second km/L tracking calculated across total fleet distance and consumption.
*   **One-Click Audits**: Instant CSV/PDF exports for monthly payroll (with commission logic) and regulatory health audits.

### 4. 🔧 Lifecycle Maintenance & Fuel Logs
*   **Service Pipelines**: Digital maintenance logs tracking service types, costs, and downtime.
*   **Granular Refueling Data**: Precise tracking of fuel liters and costs per vehicle to identify high-OpEx assets.

---

## 🛠 Technical Excellence (Tech Stack)

*   **Backend**: `FastAPI` (Python), `SQLAlchemy` (Asynchronous ORM), `Pydantic` (Robust Data Validation).
*   **Frontend**: `React 19`, `Vite`, `Tailwind CSS 4`, `Framer Motion` (Advanced UI Micro-animations).
*   **Database**: `PostgreSQL` (Relational integrity for complex logistics).
*   **Security**: `JWT` (JSON Web Tokens) with a rigid **Role-Based Access Control (RBAC)** system.
*   **UI/UX**: Custom **Glassmorphic** Design System with ultra-low opacity background decorations and contextual iconography.

---

## 👨‍💻 Engineering Highlights (For Recruiters)

*   **Scalable Architecture**: Implemented using a **Service-Repository** pattern, ensuring high maintainability and separation of concerns.
*   **Async-First Backend**: Leverages Python's `async/await` throughout the data layer for high-concurrency dispatching environments.
*   **Premium Design**: Focused on developer-led UI design, featuring a responsive, Apple-esque "Glass" aesthetic with high-performance animations.
*   **Calculative Accuracy**: Real-time background data crunching for complex financial metrics like Fleet ROI and Efficiency ratios.

---

## 📦 Getting Started

### Backend Setup
1.  **Venv**: `python -m venv venv`
2.  **Activate**: `.\venv\Scripts\activate` (Windows)
3.  **Dependencies**: `pip install fastapi uvicorn sqlalchemy psycopg2-binary passlib python-jose pydantic`
4.  **Database**: Ensure PostgreSQL is running and update `.env`.
5.  **Migrate**: `python migrate_db.py`
6.  **Run**: `python -m uvicorn app.main:app --reload`

### Frontend Setup
1.  **Install**: `cd frontend && npm install`
2.  **Dev Server**: `npm run dev`

---
**Build with precision. Driven by data. Scaled for growth.**
