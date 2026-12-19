const express = require('express');
const cors = require('cors');
const path = require('node:path');
const fs = require('node:fs');

// Ensure db and initial schema are ready
const { ensureReady } = require('./db');
const { sseHandler } = require('./realtime');
const { verifyToken } = require('./middleware/auth');

// Import routes
const authRoutes = require('./routes/auth');
const collegesRoutes = require('./routes/colleges');
const branchesRoutes = require('./routes/branches');
const subjectsRoutes = require('./routes/subjects');
const resourcesRoutes = require('./routes/resources');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    if (req.originalUrl.startsWith('/api')) {
      console.log(`[API] ${req.method} ${req.originalUrl} - ${res.statusCode} (${duration}ms)`);
    }
  });
  next();
});

// Ensure uploads directory exists and serve uploaded PDFs only to authenticated users
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', verifyToken, express.static(uploadsDir));

// Mount API routes
app.get('/api/events', sseHandler);
app.use('/api/auth', authRoutes);
app.use('/api/colleges', collegesRoutes);
app.use('/api/branches', branchesRoutes);
app.use('/api/subjects', subjectsRoutes);
app.use('/api/resources', resourcesRoutes);
app.use('/api/admin', adminRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    platform: 'StudyHub',
    institution: 'Centre for Advanced Studies (CAS), AKTU Lucknow',
    timestamp: new Date().toISOString()
  });
});

// Return JSON 404 for unknown /api routes before SPA fallback
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Serve frontend build if present (for single-process production run)
const clientDist = path.join(__dirname, '../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res) => {
    if (!req.originalUrl.startsWith('/api')) {
      res.sendFile(path.join(clientDist, 'index.html'));
    }
  });
}

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({ error: 'An unexpected internal server error occurred.' });
});

// Start listening after ensuring MySQL schema is initialized
if (require.main === module) {
  ensureReady()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`================================================================`);
        console.log(`🚀 StudyHub Backend running on http://localhost:${PORT}`);
        console.log(`🏛️ Target: Centre for Advanced Studies (CAS), AKTU Lucknow`);
        console.log(`📚 Ready to serve academic resources, PYQs, and study notes.`);
        console.log(`================================================================`);
      });
    })
    .catch((err) => {
      console.error('❌ MySQL connection failed:', err.message);
      console.error('👉 Update MYSQL_USER / MYSQL_PASSWORD in .env and restart.');
      process.exit(1);
    });
}

module.exports = app;
