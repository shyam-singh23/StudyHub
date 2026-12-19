const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { get, run } = require('../db');
const { JWT_SECRET, verifyToken } = require('../middleware/auth');
const { emitDbChange } = require('../realtime');

const router = express.Router();

const USER_PROFILE_SQL = `
  SELECT u.id, u.college_id, u.full_name, u.college_email, u.personal_email,
         u.course, u.branch_id, u.current_semester,
         u.admission_year, u.profile_completed, u.role, u.created_at,
         c.name AS college_name, c.code AS college_code, c.university,
         b.name AS branch_name, b.code AS branch_code
  FROM users u
  JOIN colleges c ON u.college_id = c.id
  LEFT JOIN branches b ON u.branch_id = b.id
`;

function generateToken(userId) {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' });
}

// POST /api/auth/register (Email & Password student registration)
router.post('/register', async (req, res) => {
  try {
    const {
      fullName,
      collegeEmail,
      personalEmail,
      password,
      collegeId,
      course,
      branchId,
      currentSemester,
      admissionYear
    } = req.body;

    if (!fullName || !personalEmail || !password || !course || !branchId || !currentSemester || !admissionYear) {
      return res.status(400).json({
        error: 'Full Name, Email, Password, Course, Branch, Current Semester, and Admission Year are all required.'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    const cleanPersonalEmail = personalEmail.trim().toLowerCase();
    const existingUser = await get(
      'SELECT id FROM users WHERE LOWER(personal_email) = ?',
      [cleanPersonalEmail]
    );
    if (existingUser) {
      return res.status(409).json({
        error: 'An account with this email already exists. Please login instead.'
      });
    }

    let college = null;
    if (collegeId) {
      college = await get('SELECT id, name, code, university FROM colleges WHERE id = ? AND is_active = 1 LIMIT 1', [Number(collegeId)]);
    }
    if (!college) {
      college = (await get('SELECT id, name, code, university FROM colleges WHERE is_default = 1 LIMIT 1'))
        || (await get('SELECT id, name, code, university FROM colleges WHERE code = "CAS" LIMIT 1'));
    }

    if (!college) {
      return res.status(500).json({ error: 'College configuration not found in database.' });
    }

    const branch = await get(
      'SELECT id, degree, total_semesters FROM branches WHERE id = ? AND college_id = ? AND is_active = 1',
      [Number(branchId), college.id]
    );
    if (!branch) {
      return res.status(400).json({ error: 'Invalid or inactive branch selected.' });
    }

    const cleanCourse = String(course).trim();
    if (cleanCourse.toLowerCase() !== String(branch.degree).toLowerCase()) {
      return res.status(400).json({ error: `Selected branch belongs to ${branch.degree}, not ${cleanCourse}.` });
    }

    const semNum = Number(currentSemester);
    const maxSem = branch.total_semesters || 8;
    if (!Number.isInteger(semNum) || semNum < 1 || semNum > maxSem) {
      return res.status(400).json({ error: `Current semester must be between 1 and ${maxSem}.` });
    }

    const currentYear = new Date().getFullYear();
    const yearNum = Number(admissionYear);
    if (!Number.isInteger(yearNum) || yearNum < 2018 || yearNum > currentYear + 1) {
      return res.status(400).json({ error: `Admission year must be between 2018 and ${currentYear + 1}.` });
    }

    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(password, salt);

    const insertRes = await run(
      `INSERT INTO users (
        college_id, full_name, college_email, personal_email, password_hash,
        course, branch_id, current_semester, admission_year, profile_completed, role
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 'student')`,
      [
        college.id,
        fullName.trim(),
        collegeEmail ? collegeEmail.trim().toLowerCase() : null,
        cleanPersonalEmail,
        passwordHash,
        branch.degree,
        branch.id,
        semNum,
        yearNum
      ]
    );

    const newUserId = Number(insertRes.lastInsertRowid);
    const token = generateToken(newUserId);
    const user = await get(`${USER_PROFILE_SQL} WHERE u.id = ?`, [newUserId]);

    emitDbChange('users', 'created', { id: newUserId });
    return res.status(201).json({
      message: 'Registration successful! Welcome to StudyHub CAS.',
      token,
      user
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    console.error('Registration error:', err);
    return res.status(500).json({ error: 'Internal server error during registration.' });
  }
});

// POST /api/auth/login (Email & Password login)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Please enter both email and password.' });
    }

    const cleanEmail = email.trim().toLowerCase();

    const user = await get(
      `SELECT u.id, u.college_id, u.full_name, u.college_email, u.personal_email,
              u.password_hash, u.course, u.branch_id, u.current_semester,
              u.admission_year, u.profile_completed, u.role,
              c.name AS college_name, c.code AS college_code, c.university,
              b.name AS branch_name, b.code AS branch_code
       FROM users u
       JOIN colleges c ON u.college_id = c.id
       LEFT JOIN branches b ON u.branch_id = b.id
       WHERE LOWER(u.personal_email) = ? OR LOWER(u.college_email) = ?`,
      [cleanEmail, cleanEmail]
    );

    if (!user || !user.password_hash) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isValidPassword = bcrypt.compareSync(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = generateToken(user.id);
    delete user.password_hash;

    return res.json({
      message: 'Login successful!',
      token,
      user
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Internal server error during login.' });
  }
});

// GET /api/auth/me
router.get('/me', verifyToken, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
