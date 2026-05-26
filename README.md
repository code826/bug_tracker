# 🐛 Bug Tracker Enterprise Web App

A production-ready, full-stack bug tracking web application featuring an interactive analytics dashboard, progress pipelines, status history timelines, dynamic multi-select filters, and robust server-side schema validations.

---

### 🌐 Live Production Deployments

*   **Production Frontend:** [https://bug-tracker-client-gules.vercel.app/](https://bug-tracker-client-gules.vercel.app/)
*   **Production Backend API:** [https://bug-tracker-mp94.onrender.com/api](https://bug-tracker-mp94.onrender.com/api)

> 💡 **Important Deployment Note:** The backend is hosted on a **Free Tier Render instance**. If the app has been idle, the server will go to sleep. The first request (such as opening the app or refreshing) may trigger a cold start and can take **50–70 seconds** to spin back up. Subsequent operations will be extremely fast.

---

### 🖥️ Application Dashboard Preview

Below is the dynamic and responsive interface of the Bug Tracker analytics console, showcasing the **Range-Based Performance** section (which automatically expands to full-width when there are more than 5 weekly intervals, and includes manual toggle controls) and the **Global Backlog Metrics**:

![Bug Tracker Analytics Console](./screenshot/analytics.png)

---

## 🛠️ Technology Stack

### Frontend Client
*   **Vite + React (JavaScript)**: Hot-reloading module bundler for high-speed client-side rendering.
*   **Tailwind CSS & Modular UI**: High-end styling patterns for rich data displays, loading skeletons, and inline form feedback.
*   **Flexible Layouts**: Automatic chart expansion when data scales, plus responsive grid behaviors.

### Backend Server & DB
*   **Node.js + Express**: Enterprise service-layered REST architecture.
*   **Mongoose + MongoDB**: Fully indexed models mapping bugs and transition states with validation hooks.

---

## 🗄️ Database & Schema Design

To ensure data integrity, optimized query performance, and reliable analytical lookups, the system relies on two highly-structured Mongoose models equipped with single and compound indexes:

### 1. `Bug` Schema
Stores core information regarding bug reports. Soft-deletes are handled by filtering on the `deletedAt` field.
*   `title` (String, required): Maximum of `160` characters, trimmed.
*   `severity` (String, required): Restrained to strict enum enforcements: `['Critical', 'High', 'Medium', 'Low', 'Trivial']`. Indexed.
*   `progress` (String, required): Restrained to strict status enforcements: `['Not Started', 'In Development', 'In Code Review', 'In QA', 'Ready for Release', 'Live']`. Defaults to `'Not Started'`. Indexed.
*   `reporterName` (String, required): Trimmed and indexed for dynamic reporter filters.
*   `estimatedFixHours` (Number, required): Validated to be non-negative (`min: 0`).
*   `dateReported` (Date, required): Indexed for range filtration.
*   `deletedAt` (Date, optional): Defaults to `null`. Used for soft-delete pipelines.

#### ⚡ Performance Indexes on `Bug`:
To prevent table scans under filtering operations, the collection is indexed:
*   Compound: `{ progress: 1, severity: 1, dateReported: -1 }` (Optimizes multi-select filtration and default chronological order).
*   Compound: `{ reporterName: 1, deletedAt: 1 }` (Optimizes filtering bugs by active reporters).
*   Compound: `{ progress: 1, deletedAt: 1 }` (Optimizes progress counters excluding soft-deleted records).
*   Compound: `{ severity: 1, deletedAt: 1 }` (Optimizes severity distributions).
*   Compound: `{ dateReported: -1, deletedAt: 1 }` (Optimizes analytical date range aggregates).

### 2. `ProgressTransition` Schema
Stores historical logs of progress transitions. It represents a 1-to-many audit trail pointing back to the parent bug.
*   `bugId` (ObjectId, required): Reference to the parent `Bug` collection. Indexed.
*   `fromProgress` (String, optional): The previous progress state. Can be `null` for initial log entries.
*   `toProgress` (String, required): The destination progress state.
*   `note` (String, optional): Optional notes annotation capturing comments at transition time.
*   `changedAt` (Date, required): Defaults to current time. Indexed.

#### ⚡ Performance Indexes on `ProgressTransition`:
*   Compound: `{ bugId: 1, changedAt: 1 }` (Allows O(1) scans to fetch chronological progress timelines for any bug).

---

## 🧮 Analytics Metrics & Mathematics

To deliver a high-fidelity, enterprise-level analytical dashboard, the database aggregation pipelines and analytics services compute key performance indicators (KPIs) mathematically from active records and transition logs.

Below is the technical specification of the major calculations performed in **`server/src/services/analytics.service.js`**:

### 1. Average Estimated Fix Hours
Computes the mean of estimated fix hours specified for all currently unresolved backlog items:
$$\text{Average Fix Hours} = \frac{\sum_{i=1}^{N} \text{EstimatedFixHours}_i}{N}$$
*   **Where:** $N$ is the total count of active, non-soft-deleted bugs currently in the database.
*   **Code Reference:** Calculated dynamically using MongoDB’s `$avg` accumulator inside the aggregation framework.

### 2. Average Backlog Age (Days)
Measures the average duration that active bugs have remained in the backlog since they were reported:
$$\text{Average Age} = \frac{\sum_{i=1}^{N} (\text{Current Timestamp} - \text{DateReported}_i)}{N \times 24 \times 60 \times 60 \times 1000}$$
*   **Time Unit:** Computed in days.
*   **Exclusions:** Bugs marked as soft-deleted (`deletedAt !== null`) are automatically excluded from the calculation.

### 3. Average "Dev to Live" Cycle Time (Hours)
Directly measures the velocity of the development pipeline by extracting empirical timestamps from the event audit trail (`ProgressTransition` collection), completely bypassing subjective estimations:
$$\text{Average Dev to Live} = \frac{\sum_{k=1}^{M} (T_{\text{First Live}, k} - T_{\text{First Dev}, k})}{M}$$
*   **Algorithm (Implementation in `getSummary`):**
    1.  **Group Chronologically:** The engine pulls all chronological `ProgressTransition` records for active bugs grouped by `bugId`.
    2.  **Locate Start ($T_{\text{First Dev}, k}$):** Locates the timestamp when the bug first entered the `In Development` status.
    3.  **Locate Finish ($T_{\text{First Live}, k}$):** Locates the timestamp when that same bug subsequently reached the `Live` status.
    4.  **Compute Duration:** Computes the delta in hours for each matching pair:
        $$\text{Duration (Hours)} = \frac{T_{\text{First Live}} - T_{\text{First Dev}}}{1000 \times 60 \times 60}$$
    5.  **Average Output:** Sums these durations and divides by the total number of bugs ($M$) that have successfully transitioned from work-in-progress to live production releases.

---

## 🚀 Key Functional Capabilities (Fully Implemented)

### 1. Robust CRUD Queue Operations
*   **Log (Create)**: Submit bugs with exact impact/severity mappings, estimates, and reporters.
*   **Read (Retrieve)**: Inspect lists via dynamic paginated requests and drill down into highly-detailed single dossier cards.
*   **Update & Partial Patch**: Perform partial updates, modifying single or multiple fields of a bug in a single request.
*   **Soft-delete**: Safe deletion model setting `deletedAt` timestamps, preserving history while cleanly omitting deleted bugs from calculations and lists.

### 2. State History & Progress Timelines
*   Automatic background triggers that write a `ProgressTransition` history entry whenever a bug’s status is updated, creating a secure audit log of all movement.

### 3. Dynamic Backlog Filtering
*   Fully interactive filter drawer supporting full-text search, multiple severities selection, multiple progress stage selectors, date ranges, and a dynamic reporter directory extracted straight from database fields.

![Triage Backlog Filtering Interface](./screenshot/filter.png)

### 4. Range-Based & Global Analytics
*   **Range-Based Performance**: Charts (Weekly Severity, Progress Pie) update dynamically based on the selected date range.
*   **Global Backlog Metrics**: Backlog aging, conversion funnels, and average dev-to-live cycle hours calculate globally.

---

## 📡 API Reference Index

All APIs respond with a consistent envelope: `{ "data": ..., "meta": ..., "error": ... }`.

### 🏥 System Status
*   `GET /api/health` - Performs health diagnostics on DB connectivity and returns uptime metrics.

### 🐛 Bug Management
*   `GET /api/bugs` - Returns paginated, searched, and sorted lists of active bugs.
*   `POST /api/bugs` - Inserts a new bug and records the initial `Not Started` transition history.
*   `GET /api/bugs/:id` - Retrieves comprehensive details for a single bug.
*   `PATCH /api/bugs/:id` - Performs partial updates (creates a transition state record if `progress` changes).
*   `DELETE /api/bugs/:id` - Soft-deletes a bug.

### 👥 Reporter Directory
*   `GET /api/reporters` - Retrieves unique list of active reporters for filter criteria.

### 📊 Analytics Engine
*   `GET /api/analytics/summary` - Computes backlog KPI summaries (totals, active critical counters, averages, developer lead times).
*   `GET /api/analytics/severity-distribution` - Grouped severity stats.
*   `GET /api/analytics/progress-distribution` - Grouped progress stage stats.
*   `GET /api/analytics/recent-activity` - ordered timeline logs of recent progress adjustments.
*   `GET /api/analytics/funnel` - Aggregates chronologically sorted progress stages for release metrics.
*   `GET /api/analytics/weekly-severity` - Returns weekly report counts, with dynamic range clipping.
*   `GET /api/analytics/aging` - Average and max bug lifetime age.
