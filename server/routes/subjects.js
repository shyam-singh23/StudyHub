const express = require('express');
const { query, get } = require('../db');
const { optionalToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/subjects
// Supports: ?branch_id=... &semester=... &search=...
router.get('/', async (req, res) => {
  try {
    const { college_id, course, branch_id, semester, search } = req.query;

    let sql = `
      SELECT s.id, s.branch_id, s.semester, s.code, s.name, s.credits, s.description,
             b.college_id, b.name AS branch_name, b.code AS branch_code, b.degree,
             (SELECT COUNT(*) FROM units u WHERE u.subject_id = s.id) AS unit_count,
             (SELECT COUNT(*) FROM resources r WHERE r.subject_id = s.id) AS total_resources,
             (SELECT COUNT(*) FROM resources r WHERE r.subject_id = s.id AND r.type = 'minor_1') AS minor1_count,
             (SELECT COUNT(*) FROM resources r WHERE r.subject_id = s.id AND r.type = 'minor_2') AS minor2_count,
             (SELECT COUNT(*) FROM resources r WHERE r.subject_id = s.id AND r.type = 'semester_exam') AS sem_exam_count,
             (SELECT COUNT(*) FROM resources r WHERE r.subject_id = s.id AND r.type IN ('unit_note', 'subject_note')) AS notes_count,
             (SELECT COUNT(*) FROM resources r WHERE r.subject_id = s.id AND r.type = 'syllabus') AS syllabus_count
      FROM subjects s
      JOIN branches b ON s.branch_id = b.id
      WHERE 1=1
    `;
    const params = [];

    if (college_id && college_id !== 'undefined' && !isNaN(Number(college_id))) {
      sql += ' AND b.college_id = ?';
      params.push(Number(college_id));
    }

    if (course && course.trim() && course !== 'undefined') {
      sql += ' AND LOWER(b.degree) = LOWER(?)';
      params.push(course.trim());
    }

    if (branch_id && branch_id !== 'undefined' && !isNaN(Number(branch_id))) {
      sql += ' AND s.branch_id = ?';
      params.push(Number(branch_id));
    }

    if (semester && semester !== 'undefined' && !isNaN(Number(semester))) {
      sql += ' AND s.semester = ?';
      params.push(Number(semester));
    }

    if (search && search.trim() && search !== 'undefined') {
      sql += ' AND (s.name LIKE ? OR s.code LIKE ? OR s.description LIKE ?)';
      const term = `%${search.trim()}%`;
      params.push(term, term, term);
    }

    sql += ' ORDER BY s.semester ASC, s.code ASC';

    const subjects = await query(sql, params);
    return res.json({ subjects });
  } catch (err) {
    console.error('Error fetching subjects:', err);
    return res.status(500).json({ error: 'Failed to fetch subjects.' });
  }
});

// GET /api/subjects/:id
router.get('/:id', optionalToken, async (req, res) => {
  try {
    const subjectId = Number(req.params.id);
    const userId = req.user ? req.user.id : null;

    const subject = await get(
      `SELECT s.*, b.name AS branch_name, b.code AS branch_code, b.degree, 
              c.name AS college_name, c.code AS college_code, c.university
       FROM subjects s
       JOIN branches b ON s.branch_id = b.id
       JOIN colleges c ON b.college_id = c.id
       WHERE s.id = ?`,
      [subjectId]
    );

    if (!subject) {
      return res.status(404).json({ error: 'Subject not found.' });
    }

    // Units for this subject
    const units = await query(
      `SELECT u.*, 
              (SELECT COUNT(*) FROM resources r WHERE r.unit_id = u.id) AS resource_count
       FROM units u
       WHERE u.subject_id = ?
       ORDER BY u.unit_number ASC`,
      [subjectId]
    );

    // Resources for this subject
    let resourceSql = `
      SELECT r.*, u.unit_number, u.title AS unit_title,
             (SELECT COUNT(*) FROM bookmarks bm WHERE bm.resource_id = r.id AND bm.user_id = ?) AS is_bookmarked
      FROM resources r
      LEFT JOIN units u ON r.unit_id = u.id
      WHERE r.subject_id = ?
      ORDER BY r.created_at DESC
    `;
    const rawResources = await query(resourceSql, [userId || 0, subjectId]);
    const allResources = rawResources.map((r) => ({
      ...r,
      file_url: userId ? r.file_url : null
    }));

    // Group resources by type for convenience
    const categorized = {
      minor_1: allResources.filter(r => r.type === 'minor_1'),
      minor_2: allResources.filter(r => r.type === 'minor_2'),
      semester_exam: allResources.filter(r => r.type === 'semester_exam'),
      unit_notes: allResources.filter(r => r.type === 'unit_note'),
      subject_notes: allResources.filter(r => r.type === 'subject_note'),
      syllabus: allResources.filter(r => r.type === 'syllabus'),
      reference_books: allResources.filter(r => r.type === 'reference_book'),
      all: allResources
    };

    return res.json({
      subject,
      units,
      resources: categorized
    });
  } catch (err) {
    console.error('Error fetching subject details:', err);
    return res.status(500).json({ error: 'Failed to fetch subject details.' });
  }
});

module.exports = router;
