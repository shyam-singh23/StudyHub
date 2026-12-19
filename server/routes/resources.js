const express = require('express');
const path = require('node:path');
const fs = require('node:fs');
const { query, get, run } = require('../db');
const { optionalToken, verifyToken } = require('../middleware/auth');
const { emitDbChange } = require('../realtime');

const router = express.Router();
const uploadsDir = path.join(__dirname, '../uploads');

// GET /api/resources
// Supports query: ?type=minor_1&branch_id=1&semester=3&subject_id=1&search=tree
router.get('/', optionalToken, async (req, res) => {
  try {
    const { type, college_id, course, branch_id, semester, subject_id, unit_id, academic_year, search } = req.query;
    const userId = req.user ? req.user.id : 0;

    let sql = `
      SELECT r.*, 
             s.name AS subject_name, s.code AS subject_code, s.semester AS subject_semester,
             b.id AS branch_id, b.college_id, b.degree AS course, b.name AS branch_name, b.code AS branch_code,
             u.unit_number, u.title AS unit_title,
             (SELECT COUNT(*) FROM bookmarks bm WHERE bm.resource_id = r.id AND bm.user_id = ?) AS is_bookmarked
      FROM resources r
      JOIN subjects s ON r.subject_id = s.id
      JOIN branches b ON s.branch_id = b.id
      LEFT JOIN units u ON r.unit_id = u.id
      WHERE 1=1
    `;
    const params = [userId];

    if (college_id && college_id !== 'undefined' && !isNaN(Number(college_id))) {
      sql += ' AND b.college_id = ?';
      params.push(Number(college_id));
    }

    if (course && course.trim() && course !== 'undefined') {
      sql += ' AND LOWER(b.degree) = LOWER(?)';
      params.push(course.trim());
    }

    if (type && type !== 'undefined') {
      if (type === 'pyq') {
        sql += " AND r.type IN ('minor_1', 'minor_2', 'semester_exam')";
      } else if (type === 'notes') {
        sql += " AND r.type IN ('unit_note', 'subject_note')";
      } else {
        sql += ' AND r.type = ?';
        params.push(type);
      }
    }

    if (branch_id && branch_id !== 'undefined' && !isNaN(Number(branch_id))) {
      sql += ' AND s.branch_id = ?';
      params.push(Number(branch_id));
    }

    if (semester && semester !== 'undefined' && !isNaN(Number(semester))) {
      sql += ' AND r.semester = ?';
      params.push(Number(semester));
    }

    if (subject_id && subject_id !== 'undefined' && !isNaN(Number(subject_id))) {
      sql += ' AND r.subject_id = ?';
      params.push(Number(subject_id));
    }

    if (unit_id && unit_id !== 'undefined' && !isNaN(Number(unit_id))) {
      sql += ' AND r.unit_id = ?';
      params.push(Number(unit_id));
    }

    if (academic_year && academic_year !== 'undefined' && academic_year.trim()) {
      sql += ' AND r.academic_year = ?';
      params.push(academic_year.trim());
    }

    if (search && search.trim() && search !== 'undefined') {
      sql += ' AND (r.title LIKE ? OR r.description LIKE ? OR s.name LIKE ? OR s.code LIKE ?)';
      const term = `%${search.trim()}%`;
      params.push(term, term, term, term);
    }

    sql += ' ORDER BY r.created_at DESC LIMIT 100';

    const rows = await query(sql, params);
    const resources = rows.map((r) => ({
      ...r,
      file_url: req.user ? r.file_url : null
    }));
    return res.json({ resources });
  } catch (err) {
    console.error('Error fetching resources:', err);
    return res.status(500).json({ error: 'Failed to fetch resources.' });
  }
});

// GET /api/resources/bookmarked (requires login)
router.get('/bookmarked', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const resources = await query(
      `SELECT r.*, 
              s.name AS subject_name, s.code AS subject_code, s.semester AS subject_semester,
              b.name AS branch_name, b.code AS branch_code,
              u.unit_number, u.title AS unit_title,
              1 AS is_bookmarked
       FROM bookmarks bm
       JOIN resources r ON bm.resource_id = r.id
       JOIN subjects s ON r.subject_id = s.id
       JOIN branches b ON s.branch_id = b.id
       LEFT JOIN units u ON r.unit_id = u.id
       WHERE bm.user_id = ?
       ORDER BY bm.created_at DESC`,
      [userId]
    );

    return res.json({ resources });
  } catch (err) {
    console.error('Error fetching bookmarks:', err);
    return res.status(500).json({ error: 'Failed to fetch bookmarked resources.' });
  }
});

// GET /api/resources/:id
router.get('/:id', optionalToken, async (req, res) => {
  try {
    const resourceId = Number(req.params.id);
    const userId = req.user ? req.user.id : 0;

    // Increment views
    await run('UPDATE resources SET views_count = views_count + 1 WHERE id = ?', [resourceId]);

    const resource = await get(
      `SELECT r.*, 
              s.name AS subject_name, s.code AS subject_code, s.semester AS subject_semester,
              b.name AS branch_name, b.code AS branch_code,
              u.unit_number, u.title AS unit_title,
              (SELECT COUNT(*) FROM bookmarks bm WHERE bm.resource_id = r.id AND bm.user_id = ?) AS is_bookmarked
       FROM resources r
       JOIN subjects s ON r.subject_id = s.id
       JOIN branches b ON s.branch_id = b.id
       LEFT JOIN units u ON r.unit_id = u.id
       WHERE r.id = ?`,
      [userId, resourceId]
    );

    if (!resource) {
      return res.status(404).json({ error: 'Resource not found.' });
    }

    if (!req.user) {
      resource.file_url = null;
    }

    return res.json({ resource });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch resource.' });
  }
});

// GET /api/resources/:id/file (protected: only logged-in users can download/open PDF)
router.get('/:id/file', verifyToken, async (req, res) => {
  try {
    const resourceId = Number(req.params.id);
    const resource = await get('SELECT id, title, file_url FROM resources WHERE id = ?', [resourceId]);

    if (!resource || !resource.file_url) {
      return res.status(404).json({ error: 'Resource file not found.' });
    }

    if (resource.file_url.startsWith('/uploads/')) {
      const safeFilename = path.basename(resource.file_url);
      const filePath = path.join(uploadsDir, safeFilename);
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ error: 'PDF file missing on server.' });
      }
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="${safeFilename}"`);
      return res.sendFile(filePath);
    }

    return res.json({ externalUrl: resource.file_url });
  } catch (err) {
    console.error('Error serving resource file:', err);
    return res.status(500).json({ error: 'Failed to serve resource file.' });
  }
});

// POST /api/resources/:id/download (protected: increments counter only for logged-in users)
router.post('/:id/download', verifyToken, async (req, res) => {
  try {
    const resourceId = Number(req.params.id);
    await run('UPDATE resources SET downloads_count = downloads_count + 1 WHERE id = ?', [resourceId]);
    emitDbChange('resources', 'downloaded', { id: resourceId });
    return res.json({ success: true, message: 'Download counted.' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to record download.' });
  }
});

// POST /api/resources/:id/bookmark (toggle)
router.post('/:id/bookmark', verifyToken, async (req, res) => {
  try {
    const resourceId = Number(req.params.id);
    const userId = req.user.id;

    const existing = await get('SELECT id FROM bookmarks WHERE user_id = ? AND resource_id = ?', [userId, resourceId]);

    if (existing) {
      await run('DELETE FROM bookmarks WHERE user_id = ? AND resource_id = ?', [userId, resourceId]);
      emitDbChange('bookmarks', 'deleted', { userId, resourceId });
      return res.json({ bookmarked: false, message: 'Removed from saved resources.' });
    } else {
      await run('INSERT INTO bookmarks (user_id, resource_id) VALUES (?, ?)', [userId, resourceId]);
      emitDbChange('bookmarks', 'created', { userId, resourceId });
      return res.json({ bookmarked: true, message: 'Saved to your dashboard bookmarks!' });
    }
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update bookmark.' });
  }
});

module.exports = router;
