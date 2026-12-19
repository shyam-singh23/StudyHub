# StudyHub – Centre for Advanced Studies (CAS), AKTU Lucknow

> **"Your Campus. Your Resources. Your Success."**

**StudyHub** is the dedicated academic resource portal built exclusively for students and faculty of:

- **College:** Centre for Advanced Studies (CAS)
- **University:** Dr. A.P.J. Abdul Kalam Technical University (AKTU)
- **Location:** Jankipuram Vistar, Sector 11, Lucknow, Uttar Pradesh, India

---

## 🎯 Target Audience & Initial Scope

- **Exclusivity:** Initially developed exclusively for students of the **Centre for Advanced Studies (CAS)**.
- **Single College Focus:** The platform is scoped strictly to CAS and does **not** expose multi-college selection to students in this version.
- **Future Scalability:** The underlying SQLite database schema includes an extensible `colleges` table with `is_default` and `is_active` flags, so additional AKTU colleges can be seamlessly integrated in future versions without schema migrations.

---

## 📚 Academic Structure & Resources

The curriculum and resources are structured according to the official CAS / AKTU syllabus:

1. **Academic Programs & Branches:**
   - Computer Science & Engineering (B.Tech CSE)
   - CSE (Artificial Intelligence & Machine Learning - B.Tech CSE-AIML)
   - VLSI Design & Technology (B.Tech VLSI)
   - Mechanical & Mechatronics (B.Tech MECH-MTR)
   - M.Tech Mechatronics (MTECH-MTR)
   - M.Tech Cyber Security (MTECH-CS)
2. **Examination Papers (PYQs):**
   - **Minor 1 Examination Papers** (Class Test 1 papers with marking schemes)
   - **Minor 2 Examination Papers** (Class Test 2 papers)
   - **Semester Examination Papers** (AKTU university end-semester original PYQs)
3. **Study Notes & Guides:**
   - Subject-wise and **Unit-wise notes (Units 1 to 5)**
   - High-yield handwritten and faculty lecture notes
4. **Syllabus & Free Resources:**
   - Official AKTU CAS course outlines and reference book guides
5. **No Hallucinated Data / Admin Manageability:**
   - Real, established AKTU CAS course codes (`KCS-301`, `KCS-401`, `KCS-501`, `KCS-603`, etc.).
   - All branches, subjects, codes, syllabus details, units, and materials are completely manageable via the **Admin Dashboard**.

---

## 🔐 Student Registration & Authentication

The signup flow features:
- **Full Name**
- **Personal Email** *(required)*
- **College Email** *(optional / if applicable, e.g. `rollno@cas.res.in`)*
- **Password** *(bcrypt hashed)*
- **Branch / Department** *(populated dynamically from CAS branches)*
- **Current Semester** *(dropdown Semester 1 to 8)*
- **Fixed College Identity:** Displays **Centre for Advanced Studies (CAS), AKTU Lucknow** as a locked institutional badge.

---

## 🏛️ Campus Branding & Visual Identity

- **Platform Name:** StudyHub
- **Institution Name:** Centre for Advanced Studies, AKTU
- **Tagline:** *"Your Campus. Your Resources. Your Success."*
- **Aesthetic:** Deep CAS Navy (`#072849`), Academic Gold/Amber (`#f59e0b`), and clean slate cards with Lucide icons.

---

## 🛠️ Tech Stack

- **Backend:** Node.js, Express.js, `node:sqlite` (native zero-dependency SQLite 3.51 with WAL mode), JWT, bcryptjs.
- **Frontend:** React 18, Vite 5, Tailwind CSS 3, React Router DOM 6, Lucide Icons.
- **Architecture:** Full-stack unified repository. In development, run concurrently; in production, Express statically serves the built Vite bundle on a single port (`5000`).

---

## 🚀 Quickstart Guide

### 1. Install Dependencies
```bash
# In the root folder:
npm install
cd client && npm install && cd ..
```

### 2. Database Seeding
To initialize the SQLite database with CAS college info, branches, subjects, units, exam papers, and demo users:
```bash
npm run seed
```

### 3. Running in Development Mode
Starts both the backend (port 5000) and the Vite frontend (port 3000 with `/api` proxy):
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Production Build & Run
Build the frontend and run the unified server on port 5000:
```bash
npm run build:client
npm start
```
Open [http://localhost:5000](http://localhost:5000) in your browser.

---

## 🔑 Demo Login Accounts

| Role | Email | Password | Scope |
| :--- | :--- | :--- | :--- |
| **CAS Student** | `aman.cas@gmail.com` | `student123` | B.Tech CSE, Semester 4 |
| **Curriculum Admin** | `admin@cas.aktu.ac.in` | `admin123` | Full Admin Dashboard Access |

---

## 🗄️ Database Architecture & Extensibility

```
colleges (id, name, code, university, city, state, country, is_active, is_default)
  │
  ├── branches (id, college_id, name, code, degree, total_semesters, is_active)
  │     │
  │     └── subjects (id, branch_id, semester, code, name, credits, description, syllabus_overview)
  │           │
  │           ├── units (id, subject_id, unit_number [1-5], title, topics)
  │           │
  │           └── resources (id, subject_id, unit_id, title, type, academic_year, semester, file_url, file_size)
  │                 (Types: minor_1, minor_2, semester_exam, unit_note, subject_note, syllabus, reference_book)
  │
  └── users (id, college_id, full_name, personal_email, college_email, password_hash, branch_id, current_semester, role)
```

In the current version, `college_id = 1` (Centre for Advanced Studies) is fixed. When AKTU expands StudyHub to other affiliated colleges in future releases, new colleges can be activated in the `colleges` table without altering existing data.
