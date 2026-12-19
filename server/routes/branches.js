const express = require('express');
const { query, get } = require('../db');

const router = express.Router();

// GET /api/branches
// Returns active branches for CAS with subject and resource counts
router.get('/', async (req, res) => {
  try {
    const branches = await query(
      `SELECT b.id, b.college_id, b.name, b.code, b.degree, b.total_semesters, b.is_active,
              COUNT(DISTINCT s.id) AS subject_count,
              COUNT(DISTINCT r.id) AS resource_count
       FROM branches b
       LEFT JOIN subjects s ON s.branch_id = b.id
       LEFT JOIN resources r ON r.subject_id = s.id
       WHERE b.is_active = 1
       GROUP BY b.id
       ORDER BY b.degree ASC, b.name ASC`
    );

    return res.json({ branches });
  } catch (err) {
    console.error('Error fetching branches:', err);
    return res.status(500).json({ error: 'Failed to fetch branches.' });
  }
});

// GET /api/branches/:id
router.get('/:id', async (req, res) => {
  try {
    const branch = await get(
      `SELECT b.*, c.name AS college_name, c.university 
       FROM branches b 
       JOIN colleges c ON b.college_id = c.id 
       WHERE b.id = ?`,
      [req.params.id]
    );

    if (!branch) {
      return res.status(404).json({ error: 'Branch not found.' });
    }

    const subjects = await query(
      `SELECT s.*, 
              (SELECT COUNT(*) FROM resources r WHERE r.subject_id = s.id) AS resource_count,
              (SELECT COUNT(*) FROM units u WHERE u.subject_id = s.id) AS unit_count
       FROM subjects s
       WHERE s.branch_id = ?
       ORDER BY s.semester ASC, s.code ASC`,
      [req.params.id]
    );

    return res.json({ branch, subjects });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch branch details.' });
  }
});

module.exports = router;
