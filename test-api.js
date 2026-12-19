const http = require('node:http');

// Start server in background for testing
const app = require('./server/index');

setTimeout(async () => {
  try {
    console.log('Testing API endpoints...');

    async function req(url, options = {}) {
      const res = await fetch(`http://localhost:5000${url}`, options);
      const data = await res.json();
      return { status: res.status, data };
    }

    // 1. Health
    const health = await req('/api/health');
    console.log('1. /api/health:', health.status, health.data.institution);

    // 2. Current College
    const college = await req('/api/colleges/current');
    console.log('2. /api/colleges/current:', college.status, college.data.college.name, college.data.college.code);

    // 3. Branches
    const branches = await req('/api/branches');
    console.log('3. /api/branches:', branches.status, `count=${branches.data.branches.length}`);

    // 4. Subjects
    const subjects = await req('/api/subjects');
    console.log('4. /api/subjects:', subjects.status, `count=${subjects.data.subjects.length}`);

    // 5. Resources
    const resources = await req('/api/resources');
    console.log('5. /api/resources:', resources.status, `count=${resources.data.resources.length}`);

    // 6. Login Admin
    const login = await req('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@cas.aktu.ac.in', password: 'admin123' })
    });
    console.log('6. /api/auth/login:', login.status, login.data.user.full_name, login.data.user.role);

    // 7. Admin Stats with token
    const token = login.data.token;
    const stats = await req('/api/admin/stats', {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('7. /api/admin/stats:', stats.status, stats.data.stats);

    console.log('--- ALL BACKEND CHECKS PASSED SUCCESSFULLY ---');
    process.exit(0);
  } catch (err) {
    console.error('API Test Error:', err);
    process.exit(1);
  }
}, 500);
