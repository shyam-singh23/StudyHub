const jwt = require('jsonwebtoken');
const { get } = require('../db');

const JWT_SECRET = process.env.JWT_SECRET || 'cas_studyhub_super_secret_jwt_key_2026';

async function verifyToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required. Please log in.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await get(
      `SELECT u.id, u.college_id, u.full_name, u.college_email, u.personal_email,
              u.google_id, u.profile_picture, u.course, u.branch_id, u.current_semester,
              u.admission_year, u.profile_completed, u.role,
              c.name AS college_name, c.code AS college_code, c.university,
              b.name AS branch_name, b.code AS branch_code
       FROM users u
       JOIN colleges c ON u.college_id = c.id
       LEFT JOIN branches b ON u.branch_id = b.id
       WHERE u.id = ?`,
      [decoded.userId]
    );

    if (!user) {
      return res.status(401).json({ error: 'User session invalid or user deleted.' });
    }

    if (user.profile_completed === 0) {
      return res.status(403).json({
        error: 'Academic profile completion is required before accessing student resources.',
        requiresRegistration: true
      });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Invalid or expired token.' });
  }
}

async function optionalToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    req.user = null;
    return next();
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await get(
      `SELECT u.id, u.college_id, u.full_name, u.college_email, u.personal_email,
              u.google_id, u.profile_picture, u.course, u.branch_id, u.current_semester,
              u.admission_year, u.profile_completed, u.role,
              c.name AS college_name, c.code AS college_code,
              b.name AS branch_name, b.code AS branch_code
       FROM users u
       JOIN colleges c ON u.college_id = c.id
       LEFT JOIN branches b ON u.branch_id = b.id
       WHERE u.id = ?`,
      [decoded.userId]
    );
    req.user = user && user.profile_completed !== 0 ? user : null;
  } catch {
    req.user = null;
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required.' });
  }
  next();
}

module.exports = {
  JWT_SECRET,
  verifyToken,
  optionalToken,
  requireAdmin
};
