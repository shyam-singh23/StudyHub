const express = require('express');
const path = require('node:path');
const fs = require('node:fs');
const multer = require('multer');
const { query, get, run } = require('../db');
const { verifyToken, requireAdmin } = require('../middleware/auth');
const { emitDbChange } = require('../realtime');

const router = express.Router();

const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const baseName = path.basename(file.originalname, path.extname(file.originalname))
      .replace(/[^a-zA-Z0-9-_]/g, '_')
      .slice(0, 60) || 'document';
    cb(null, `${Date.now()}-${baseName}.pdf`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 }, // 25 MB limit
  fileFilter: (req, file, cb) => {
    const isPdf = file.mimetype === 'application/pdf' || path.extname(file.originalname).toLowerCase() === '.pdf';
    if (!isPdf) {
      return cb(new Error('Only PDF files (.pdf) are allowed.'));
    }
    cb(null, true);
  }
});

function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

// Protect all admin routes
router.use(verifyToken, requireAdmin);

// GET /api/admin/stats
router.get('/stats', async (req, res) => {
  try {
    const [
      totalStudentsRow,
      totalBranchesRow,
      totalSubjectsRow,
      totalUnitsRow,
      totalResourcesRow,
      totalDownloadsRow,
      totalViewsRow,
      minor1Row,
      minor2Row,
      semExamRow,
      unitNoteRow,
      syllabusRow,
      otherRow
    ] = await Promise.all([
      get("SELECT COUNT(*) AS c FROM users WHERE role = 'student'"),
      get('SELECT COUNT(*) AS c FROM branches WHERE is_active = 1'),
      get('SELECT COUNT(*) AS c FROM subjects'),
      get('SELECT COUNT(*) AS c FROM units'),
      get('SELECT COUNT(*) AS c FROM resources'),
      get('SELECT COALESCE(SUM(downloads_count), 0) AS c FROM resources'),
      get('SELECT COALESCE(SUM(views_count), 0) AS c FROM resources'),
      get("SELECT COUNT(*) AS c FROM resources WHERE type = 'minor_1'"),
      get("SELECT COUNT(*) AS c FROM resources WHERE type = 'minor_2'"),
      get("SELECT COUNT(*) AS c FROM resources WHERE type = 'semester_exam'"),
      get("SELECT COUNT(*) AS c FROM resources WHERE type = 'unit_note'"),
      get("SELECT COUNT(*) AS c FROM resources WHERE type = 'syllabus'"),
      get("SELECT COUNT(*) AS c FROM resources WHERE type NOT IN ('minor_1', 'minor_2', 'semester_exam', 'unit_note', 'syllabus')")
    ]);

    const stats = {
      totalStudents: Number(totalStudentsRow.c),
      totalBranches: Number(totalBranchesRow.c),
      totalSubjects: Number(totalSubjectsRow.c),
      totalUnits: Number(totalUnitsRow.c),
      totalResources: Number(totalResourcesRow.c),
      totalDownloads: Number(totalDownloadsRow.c),
      totalViews: Number(totalViewsRow.c),
      resourcesByType: {
        minor_1: Number(minor1Row.c),
        minor_2: Number(minor2Row.c),
        semester_exam: Number(semExamRow.c),
        unit_note: Number(unitNoteRow.c),
        syllabus: Number(syllabusRow.c),
        other: Number(otherRow.c)
      }
    };

    return res.json({ stats });
  } catch (err) {
    console.error('Error fetching admin stats:', err);
    return res.status(500).json({ error: 'Failed to fetch admin dashboard statistics.' });
  }
});

// ================= BRANCHES =================
// POST /api/admin/branches
router.post('/branches', async (req, res) => {
  try {
    const { name, code, degree = 'B.Tech', totalSemesters = 8 } = req.body;
    if (!name || !code) {
      return res.status(400).json({ error: 'Branch name and code are required.' });
    }

    const defaultCollege = await get('SELECT id FROM colleges WHERE is_default = 1 LIMIT 1');
    const collegeId = defaultCollege ? defaultCollege.id : 1;

    const result = await run(
      `INSERT INTO branches (college_id, name, code, degree, total_semesters, is_active)
       VALUES (?, ?, ?, ?, ?, 1)`,
      [collegeId, name.trim(), code.trim().toUpperCase(), degree, Number(totalSemesters)]
    );

    const branchId = Number(result.lastInsertRowid);
    emitDbChange('branches', 'created', { id: branchId });

    return res.status(201).json({
      message: 'Branch created successfully.',
      branchId
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY' || (err.message && err.message.includes('UNIQUE'))) {
      return res.status(409).json({ error: 'A branch with this code already exists.' });
    }
    return res.status(500).json({ error: 'Failed to create branch.' });
  }
});

// PUT /api/admin/branches/:id
router.put('/branches/:id', async (req, res) => {
  try {
    const { name, code, degree, totalSemesters, isActive } = req.body;
    const branchId = Number(req.params.id);

    await run(
      `UPDATE branches 
       SET name = COALESCE(?, name),
           code = COALESCE(?, code),
           degree = COALESCE(?, degree),
           total_semesters = COALESCE(?, total_semesters),
           is_active = COALESCE(?, is_active)
       WHERE id = ?`,
      [
        name ? name.trim() : null,
        code ? code.trim().toUpperCase() : null,
        degree || null,
        totalSemesters ? Number(totalSemesters) : null,
        isActive !== undefined ? (isActive ? 1 : 0) : null,
        branchId
      ]
    );

    emitDbChange('branches', 'updated', { id: branchId });
    return res.json({ message: 'Branch updated successfully.' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update branch.' });
  }
});

// DELETE /api/admin/branches/:id
router.delete('/branches/:id', async (req, res) => {
  try {
    const branchId = Number(req.params.id);
    await run('DELETE FROM branches WHERE id = ?', [branchId]);
    emitDbChange('branches', 'deleted', { id: branchId });
    return res.json({ message: 'Branch deleted successfully.' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete branch.' });
  }
});

// ================= SUBJECTS =================
// POST /api/admin/subjects
router.post('/subjects', async (req, res) => {
  try {
    const { branchId, semester, code, name, credits = 4, description, syllabusOverview } = req.body;

    if (!branchId || !semester || !code || !name) {
      return res.status(400).json({ error: 'Branch, semester, subject code, and subject name are required.' });
    }

    const result = await run(
      `INSERT INTO subjects (branch_id, semester, code, name, credits, description, syllabus_overview)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        Number(branchId),
        Number(semester),
        code.trim().toUpperCase(),
        name.trim(),
        Number(credits),
        description ? description.trim() : null,
        syllabusOverview ? syllabusOverview.trim() : null
      ]
    );

    const subjectId = Number(result.lastInsertRowid);

    // Auto-create standard 5 units skeleton if not specified
    for (let u = 1; u <= 5; u++) {
      await run(
        `INSERT IGNORE INTO units (subject_id, unit_number, title, topics)
         VALUES (?, ?, ?, ?)`,
        [subjectId, u, `Unit ${u}`, 'Topics outline to be configured by faculty/admin.']
      );
    }

    emitDbChange('subjects', 'created', { id: subjectId });
    return res.status(201).json({
      message: 'Subject and standard 5 units initialized successfully.',
      subjectId
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to create subject.' });
  }
});

// PUT /api/admin/subjects/:id
router.put('/subjects/:id', async (req, res) => {
  try {
    const { branchId, semester, code, name, credits, description, syllabusOverview } = req.body;
    const subjectId = Number(req.params.id);

    await run(
      `UPDATE subjects
       SET branch_id = COALESCE(?, branch_id),
           semester = COALESCE(?, semester),
           code = COALESCE(?, code),
           name = COALESCE(?, name),
           credits = COALESCE(?, credits),
           description = COALESCE(?, description),
           syllabus_overview = COALESCE(?, syllabus_overview)
       WHERE id = ?`,
      [
        branchId ? Number(branchId) : null,
        semester ? Number(semester) : null,
        code ? code.trim().toUpperCase() : null,
        name ? name.trim() : null,
        credits ? Number(credits) : null,
        description !== undefined ? description : null,
        syllabusOverview !== undefined ? syllabusOverview : null,
        subjectId
      ]
    );

    emitDbChange('subjects', 'updated', { id: subjectId });
    return res.json({ message: 'Subject updated successfully.' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update subject.' });
  }
});

// DELETE /api/admin/subjects/:id
router.delete('/subjects/:id', async (req, res) => {
  try {
    const subjectId = Number(req.params.id);
    await run('DELETE FROM subjects WHERE id = ?', [subjectId]);
    emitDbChange('subjects', 'deleted', { id: subjectId });
    return res.json({ message: 'Subject and associated units/resources deleted.' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete subject.' });
  }
});

// ================= UNITS =================
// POST /api/admin/units
router.post('/units', async (req, res) => {
  try {
    const { subjectId, unitNumber, title, topics } = req.body;
    if (!subjectId || !unitNumber || !title) {
      return res.status(400).json({ error: 'Subject, unit number, and unit title are required.' });
    }

    const result = await run(
      `INSERT INTO units (subject_id, unit_number, title, topics)
       VALUES (?, ?, ?, ?)`,
      [Number(subjectId), Number(unitNumber), title.trim(), topics ? topics.trim() : null]
    );

    const unitId = Number(result.lastInsertRowid);
    emitDbChange('units', 'created', { id: unitId, subjectId: Number(subjectId) });

    return res.status(201).json({
      message: 'Unit created successfully.',
      unitId
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to create unit.' });
  }
});

// PUT /api/admin/units/:id
router.put('/units/:id', async (req, res) => {
  try {
    const { title, topics, unitNumber } = req.body;
    const unitId = Number(req.params.id);

    await run(
      `UPDATE units
       SET title = COALESCE(?, title),
           topics = COALESCE(?, topics),
           unit_number = COALESCE(?, unit_number)
       WHERE id = ?`,
      [
        title ? title.trim() : null,
        topics !== undefined ? topics : null,
        unitNumber ? Number(unitNumber) : null,
        unitId
      ]
    );

    emitDbChange('units', 'updated', { id: unitId });
    return res.json({ message: 'Unit updated successfully.' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update unit.' });
  }
});

// DELETE /api/admin/units/:id
router.delete('/units/:id', async (req, res) => {
  try {
    const unitId = Number(req.params.id);
    await run('DELETE FROM units WHERE id = ?', [unitId]);
    emitDbChange('units', 'deleted', { id: unitId });
    return res.json({ message: 'Unit deleted.' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete unit.' });
  }
});

// ================= RESOURCES =================
// POST /api/admin/resources (supports multipart PDF upload or fallback fileUrl)
router.post('/resources', (req, res) => {
  upload.single('file')(req, res, async (uploadErr) => {
    if (uploadErr) {
      return res.status(400).json({ error: uploadErr.message || 'Failed to upload PDF file.' });
    }

    try {
      const {
        subjectId,
        unitId,
        title,
        type, // 'minor_1', 'minor_2', 'semester_exam', 'unit_note', 'subject_note', 'syllabus', 'reference_book'
        academicYear,
        semester,
        fileUrl,
        fileSize,
        fileType = 'PDF',
        description
      } = req.body;

      if (!subjectId || !title || !type) {
        if (req.file) fs.unlink(req.file.path, () => { });
        return res.status(400).json({ error: 'Subject, resource title, and resource type are required.' });
      }

      if (!req.file && !fileUrl) {
        return res.status(400).json({ error: 'Please upload a PDF file for this resource.' });
      }

      const finalFileUrl = req.file ? `/uploads/${req.file.filename}` : fileUrl.trim();
      const finalFileSize = req.file ? formatFileSize(req.file.size) : (fileSize || '1.5 MB');
      const finalFileType = req.file ? 'PDF' : fileType;

      // Auto-derive semester from subject if not provided
      let finalSemester = semester;
      if (!finalSemester) {
        const subj = await get('SELECT semester FROM subjects WHERE id = ?', [Number(subjectId)]);
        finalSemester = subj ? subj.semester : 1;
      }

      const result = await run(
        `INSERT INTO resources (
          subject_id, unit_id, title, type, academic_year, semester,
          file_url, file_size, file_type, description, uploaded_by
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          Number(subjectId),
          unitId ? Number(unitId) : null,
          title.trim(),
          type,
          academicYear ? academicYear.trim() : '2024-25',
          Number(finalSemester),
          finalFileUrl,
          finalFileSize,
          finalFileType,
          description ? description.trim() : null,
          req.user.id
        ]
      );

      const resourceId = Number(result.lastInsertRowid);
      emitDbChange('resources', 'created', { id: resourceId, subjectId: Number(subjectId), type });

      return res.status(201).json({
        message: 'Resource published successfully.',
        resourceId,
        fileUrl: finalFileUrl
      });
    } catch (err) {
      if (req.file) fs.unlink(req.file.path, () => { });
      console.error('Error creating resource:', err);
      return res.status(500).json({ error: 'Failed to publish resource.' });
    }
  });
});

// PUT /api/admin/resources/:id
router.put('/resources/:id', async (req, res) => {
  try {
    const { title, type, academicYear, semester, fileUrl, fileSize, fileType, description, unitId } = req.body;
    const resourceId = Number(req.params.id);

    await run(
      `UPDATE resources
       SET title = COALESCE(?, title),
           type = COALESCE(?, type),
           academic_year = COALESCE(?, academic_year),
           semester = COALESCE(?, semester),
           file_url = COALESCE(?, file_url),
           file_size = COALESCE(?, file_size),
           file_type = COALESCE(?, file_type),
           description = COALESCE(?, description),
           unit_id = COALESCE(?, unit_id)
       WHERE id = ?`,
      [
        title ? title.trim() : null,
        type || null,
        academicYear || null,
        semester ? Number(semester) : null,
        fileUrl || null,
        fileSize || null,
        fileType || null,
        description !== undefined ? description : null,
        unitId !== undefined ? (unitId ? Number(unitId) : null) : null,
        resourceId
      ]
    );

    emitDbChange('resources', 'updated', { id: resourceId });
    return res.json({ message: 'Resource updated successfully.' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update resource.' });
  }
});

// DELETE /api/admin/resources/:id
router.delete('/resources/:id', async (req, res) => {
  try {
    const resourceId = Number(req.params.id);
    const existing = await get('SELECT file_url FROM resources WHERE id = ?', [resourceId]);
    await run('DELETE FROM resources WHERE id = ?', [resourceId]);

    if (existing && existing.file_url && existing.file_url.startsWith('/uploads/')) {
      const filePath = path.join(uploadsDir, path.basename(existing.file_url));
      if (fs.existsSync(filePath)) {
        fs.unlink(filePath, () => { });
      }
    }

    emitDbChange('resources', 'deleted', { id: resourceId });
    return res.json({ message: 'Resource removed.' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete resource.' });
  }
});

// ================= USERS LIST =================
// GET /api/admin/users
router.get('/users', async (req, res) => {
  try {
    const users = await query(
      `SELECT u.id, u.full_name, u.college_email, u.personal_email, u.current_semester, 
              u.role, u.created_at,
              b.name AS branch_name, b.code AS branch_code,
              c.name AS college_name
       FROM users u
       JOIN colleges c ON u.college_id = c.id
       LEFT JOIN branches b ON u.branch_id = b.id
       ORDER BY u.created_at DESC`
    );

    return res.json({ users });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch users.' });
  }
});

// ================= DATABASE TABLE VIEWER =================
// GET /api/admin/tables/:tableName
const ALLOWED_TABLES = {
  colleges: 'SELECT id, name, code, university, city, state, country, is_active, is_default, created_at FROM colleges ORDER BY id ASC LIMIT 200',
  branches: 'SELECT id, college_id, name, code, degree, total_semesters, is_active, created_at FROM branches ORDER BY id ASC LIMIT 200',
  subjects: 'SELECT id, branch_id, semester, code, name, credits, created_at FROM subjects ORDER BY semester ASC, id ASC LIMIT 200',
  units: 'SELECT id, subject_id, unit_number, title, topics, created_at FROM units ORDER BY subject_id ASC, unit_number ASC LIMIT 200',
  users: 'SELECT id, college_id, full_name, college_email, personal_email, google_id, course, branch_id, current_semester, admission_year, profile_completed, role, created_at FROM users ORDER BY id DESC LIMIT 200',
  resources: 'SELECT id, subject_id, unit_id, title, type, academic_year, semester, file_type, file_size, downloads_count, views_count, created_at FROM resources ORDER BY id DESC LIMIT 200',
  bookmarks: 'SELECT id, user_id, resource_id, created_at FROM bookmarks ORDER BY id DESC LIMIT 200'
};

router.get('/tables/:tableName', async (req, res) => {
  try {
    const tableName = String(req.params.tableName || '').toLowerCase();
    const sql = ALLOWED_TABLES[tableName];
    if (!sql) {
      return res.status(400).json({ error: 'Invalid table name requested.' });
    }
    const rows = await query(sql);
    const columns = rows.length > 0 ? Object.keys(rows[0]) : [];
    return res.json({ tableName, columns, rows });
  } catch (err) {
    console.error('Error reading table:', err);
    return res.status(500).json({ error: 'Failed to load database table.' });
  }
});

module.exports = router;
