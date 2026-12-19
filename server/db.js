const mysql = require('mysql2/promise');
require('dotenv').config({ path: require('node:path').join(__dirname, '../.env') });

const DB_CONFIG = {
  host: process.env.MYSQL_HOST || 'localhost',
  port: Number(process.env.MYSQL_PORT || 3306),
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'studyhub_cas',
  allowPublicKeyRetrieval: true,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

let pool = null;
let readyPromise = null;

async function initSchema() {
  // Ensure database exists first
  const bootstrap = await mysql.createConnection({
    host: DB_CONFIG.host,
    port: DB_CONFIG.port,
    user: DB_CONFIG.user,
    password: DB_CONFIG.password,
    allowPublicKeyRetrieval: true
  });

  await bootstrap.query(
    `CREATE DATABASE IF NOT EXISTS \`${DB_CONFIG.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await bootstrap.end();

  pool = mysql.createPool(DB_CONFIG);

  const statements = [
    `CREATE TABLE IF NOT EXISTS colleges (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      code VARCHAR(64) NOT NULL UNIQUE,
      university VARCHAR(255) NOT NULL,
      city VARCHAR(120) NOT NULL,
      state VARCHAR(120) NOT NULL,
      country VARCHAR(120) NOT NULL DEFAULT 'India',
      is_active TINYINT(1) DEFAULT 1,
      is_default TINYINT(1) DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS branches (
      id INT AUTO_INCREMENT PRIMARY KEY,
      college_id INT NOT NULL,
      name VARCHAR(255) NOT NULL,
      code VARCHAR(64) NOT NULL,
      degree VARCHAR(64) NOT NULL DEFAULT 'B.Tech',
      total_semesters INT DEFAULT 8,
      is_active TINYINT(1) DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uq_branch_college_code (college_id, code),
      CONSTRAINT fk_branches_college FOREIGN KEY (college_id) REFERENCES colleges(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS subjects (
      id INT AUTO_INCREMENT PRIMARY KEY,
      branch_id INT NOT NULL,
      semester INT NOT NULL,
      code VARCHAR(64) NOT NULL,
      name VARCHAR(255) NOT NULL,
      credits INT DEFAULT 4,
      description TEXT,
      syllabus_overview TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_subjects_branch FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS units (
      id INT AUTO_INCREMENT PRIMARY KEY,
      subject_id INT NOT NULL,
      unit_number INT NOT NULL,
      title VARCHAR(255) NOT NULL,
      topics TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uq_subject_unit (subject_id, unit_number),
      CONSTRAINT fk_units_subject FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      college_id INT NOT NULL,
      full_name VARCHAR(255) NOT NULL,
      college_email VARCHAR(255),
      personal_email VARCHAR(255) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NULL,
      google_id VARCHAR(255) NULL UNIQUE,
      profile_picture TEXT NULL,
      course VARCHAR(64) NOT NULL DEFAULT 'B.Tech',
      branch_id INT NULL,
      current_semester INT NOT NULL,
      admission_year INT NULL,
      profile_completed TINYINT(1) NOT NULL DEFAULT 1,
      role VARCHAR(32) NOT NULL DEFAULT 'student',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_users_college FOREIGN KEY (college_id) REFERENCES colleges(id),
      CONSTRAINT fk_users_branch FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE SET NULL
    )`,
    `CREATE TABLE IF NOT EXISTS resources (
      id INT AUTO_INCREMENT PRIMARY KEY,
      subject_id INT NOT NULL,
      unit_id INT NULL,
      title VARCHAR(255) NOT NULL,
      type VARCHAR(64) NOT NULL,
      academic_year VARCHAR(32),
      semester INT NOT NULL,
      file_url TEXT,
      file_size VARCHAR(64),
      file_type VARCHAR(32) DEFAULT 'PDF',
      description TEXT,
      uploaded_by INT NULL,
      downloads_count INT DEFAULT 0,
      views_count INT DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_resources_subject FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
      CONSTRAINT fk_resources_unit FOREIGN KEY (unit_id) REFERENCES units(id) ON DELETE SET NULL,
      CONSTRAINT fk_resources_user FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL
    )`,
    `CREATE TABLE IF NOT EXISTS bookmarks (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      resource_id INT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uq_user_resource (user_id, resource_id),
      CONSTRAINT fk_bookmarks_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      CONSTRAINT fk_bookmarks_resource FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE
    )`
  ];

  for (const sql of statements) {
    await pool.query(sql);
  }

  // Safely migrate existing users table if Google onboarding columns are missing
  const [existingCols] = await pool.query(
    `SELECT COLUMN_NAME, IS_NULLABLE
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'users'`,
    [DB_CONFIG.database]
  );
  const colNames = new Set(existingCols.map((c) => c.COLUMN_NAME));
  const passCol = existingCols.find((c) => c.COLUMN_NAME === 'password_hash');

  if (passCol && passCol.IS_NULLABLE === 'NO') {
    await pool.query('ALTER TABLE users MODIFY COLUMN password_hash VARCHAR(255) NULL');
  }
  if (!colNames.has('google_id')) {
    await pool.query('ALTER TABLE users ADD COLUMN google_id VARCHAR(255) NULL UNIQUE AFTER password_hash');
  }
  if (!colNames.has('profile_picture')) {
    await pool.query('ALTER TABLE users ADD COLUMN profile_picture TEXT NULL AFTER google_id');
  }
  if (!colNames.has('course')) {
    await pool.query("ALTER TABLE users ADD COLUMN course VARCHAR(64) NOT NULL DEFAULT 'B.Tech' AFTER profile_picture");
  }
  if (!colNames.has('admission_year')) {
    await pool.query('ALTER TABLE users ADD COLUMN admission_year INT NULL AFTER current_semester');
  }
  if (!colNames.has('profile_completed')) {
    await pool.query('ALTER TABLE users ADD COLUMN profile_completed TINYINT(1) NOT NULL DEFAULT 1 AFTER admission_year');
  }

  console.log(`✅ Connected to MySQL database "${DB_CONFIG.database}" at ${DB_CONFIG.host}:${DB_CONFIG.port}`);
}

function ensureReady() {
  if (!readyPromise) {
    readyPromise = initSchema().catch((err) => {
      readyPromise = null;
      throw err;
    });
  }
  return readyPromise;
}

module.exports = {
  ensureReady,
  getPool: () => pool,
  async query(sql, params = []) {
    await ensureReady();
    const [rows] = await pool.execute(sql, params);
    return rows;
  },
  async get(sql, params = []) {
    await ensureReady();
    const [rows] = await pool.execute(sql, params);
    return rows[0] || undefined;
  },
  async run(sql, params = []) {
    await ensureReady();
    const [result] = await pool.execute(sql, params);
    return {
      lastInsertRowid: result.insertId,
      changes: result.affectedRows
    };
  }
};
