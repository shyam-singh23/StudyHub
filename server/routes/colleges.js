const express = require('express');
const { get, query } = require('../db');

const router = express.Router();

// GET /api/colleges/current
// Returns CAS details (fixed for current phase, extensible in DB)
router.get('/current', async (req, res) => {
  try {
    const college = await get(
      `SELECT id, name, code, university, city, state, country, is_active, is_default, created_at 
       FROM colleges 
       WHERE is_default = 1 OR code = 'CAS' 
       ORDER BY is_default DESC 
       LIMIT 1`
    );

    if (!college) {
      return res.status(404).json({ error: 'CAS college record not found.' });
    }

    return res.json({
      college: {
        ...college,
        platformName: 'StudyHub',
        institutionName: 'Centre for Advanced Studies, AKTU',
        tagline: 'Your Campus. Your Resources. Your Success.',
        campusLocation: 'Jankipuram Vistar, Lucknow, Uttar Pradesh, India',
        affiliation: 'Dr. A.P.J. Abdul Kalam Technical University (AKTU)'
      }
    });
  } catch (err) {
    console.error('Error fetching college:', err);
    return res.status(500).json({ error: 'Failed to fetch college details.' });
  }
});

// GET /api/colleges (For future multi-college scalability, currently returns only active colleges)
router.get('/', async (req, res) => {
  try {
    // Only return the active default college in current version
    const colleges = await query('SELECT id, name, code, university, city, state FROM colleges WHERE is_active = 1 AND is_default = 1');
    return res.json({ colleges });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch colleges.' });
  }
});

module.exports = router;
