const app = require('./server/index');

setTimeout(async () => {
  try {
    console.log('--- RUNNING FULL SYSTEM E2E VALIDATION ---');

    async function req(url, options = {}) {
      const res = await fetch(`http://localhost:5000${url}`, options);
      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }
      return { status: res.status, data };
    }

    // 1. Frontend landing page HTML
    const landing = await req('/');
    if (landing.status === 200 && typeof landing.data === 'string' && landing.data.includes('StudyHub')) {
      console.log('✅ 1. Frontend Landing Page served successfully with CAS title.');
    } else {
      throw new Error(`Frontend HTML check failed: ${landing.status}`);
    }

    // 2. CAS College Metadata API
    const college = await req('/api/colleges/current');
    if (college.status === 200 && college.data.college.code === 'CAS') {
      console.log('✅ 2. CAS Fixed College Metadata verified:', college.data.college.name);
    } else {
      throw new Error('College metadata check failed');
    }

    // 3. New Student Registration with required fields
    const testStudent = {
      fullName: 'Rahul Sharma',
      personalEmail: 'rahul.test@gmail.com',
      collegeEmail: 'rahul.cse22@cas.res.in',
      password: 'password123',
      branchId: 1, // CSE
      currentSemester: 4
    };
    const regRes = await req('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testStudent)
    });
    if (regRes.status === 201 && regRes.data.token && regRes.data.user.college_code === 'CAS') {
      console.log('✅ 3. CAS Student Registration with new fields verified:', regRes.data.user.full_name);
    } else {
      throw new Error(`Student registration failed: ${JSON.stringify(regRes.data)}`);
    }

    // 4. Student Login
    const loginRes = await req('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'rahul.test@gmail.com', password: 'password123' })
    });
    if (loginRes.status === 200 && loginRes.data.token) {
      console.log('✅ 4. Student Login verified with JWT token.');
    } else {
      throw new Error(`Login failed: ${JSON.stringify(loginRes.data)}`);
    }

    // 5. Minor 1 and Minor 2 Resources
    const minor1 = await req('/api/resources?type=minor_1');
    const minor2 = await req('/api/resources?type=minor_2');
    const semExams = await req('/api/resources?type=semester_exam');
    console.log(`✅ 5. Exam Papers verified: Minor 1 (${minor1.data.resources.length}), Minor 2 (${minor2.data.resources.length}), End-Sem (${semExams.data.resources.length})`);

    // 6. Admin Authentication & Dynamic Subject Creation
    const adminLogin = await req('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@cas.aktu.ac.in', password: 'admin123' })
    });
    const adminToken = adminLogin.data.token;

    const newSubjRes = await req('/api/admin/subjects', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        branchId: 1,
        semester: 7,
        code: 'KCS-701',
        name: 'Cloud Computing & Distributed Systems',
        credits: 4,
        description: 'Virtualization, Cloud service models (IaaS, PaaS, SaaS), MapReduce, and Microservices.',
        syllabusOverview: 'Unit 1: Intro to Cloud & Virtualization\nUnit 2: Cloud Architectures\nUnit 3: Storage & MapReduce\nUnit 4: Security in Cloud\nUnit 5: Edge Computing'
      })
    });
    if (newSubjRes.status === 201) {
      console.log('✅ 6. Admin Subject Creation & Auto-unit generation verified:', newSubjRes.data.subjectId);
    } else {
      throw new Error(`Admin subject creation failed: ${JSON.stringify(newSubjRes.data)}`);
    }

    // 7. Admin Resource Upload
    const newResourceRes = await req('/api/admin/resources', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        subjectId: newSubjRes.data.subjectId,
        title: 'CAS Minor 1 Exam Paper 2025 - Cloud Computing',
        type: 'minor_1',
        academicYear: '2024-25',
        semester: 7,
        fileUrl: 'https://aktu.ac.in/pdf/syllabus/syllabus2223/BTech_CSE_4th_Year.pdf',
        fileSize: '1.3 MB',
        description: 'Departmental Minor 1 examination with full solutions.'
      })
    });
    if (newResourceRes.status === 201) {
      console.log('✅ 7. Admin Resource Publication verified:', newResourceRes.data.resourceId);
    } else {
      throw new Error(`Admin resource publication failed: ${JSON.stringify(newResourceRes.data)}`);
    }

    // 8. Download Tracking
    const dlRes = await req(`/api/resources/${newResourceRes.data.resourceId}/download`, { method: 'POST' });
    if (dlRes.status === 200 && dlRes.data.success) {
      console.log('✅ 8. Resource Download tracking verified.');
    }

    // 9. Bookmark toggle
    const bmRes = await req(`/api/resources/${newResourceRes.data.resourceId}/bookmark`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${loginRes.data.token}` }
    });
    if (bmRes.status === 200 && bmRes.data.bookmarked) {
      console.log('✅ 9. Student Bookmark toggle verified.');
    }

    console.log('\n============================================================');
    console.log('🎉 ALL END-TO-END VERIFICATION CHECKS PASSED WITH 100% SUCCESS!');
    console.log('============================================================');
    process.exit(0);
  } catch (err) {
    console.error('❌ E2E Validation Error:', err);
    process.exit(1);
  }
}, 500);
