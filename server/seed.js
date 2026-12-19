const bcrypt = require('bcryptjs');
const { ensureReady, get, run, query } = require('./db');

async function seed() {
  await ensureReady();
  console.log('--- Seeding StudyHub CAS Database with Official 2025-26 Evaluation Scheme & Syllabus ---');

  // 1. Fixed College: CAS Lucknow
  let college = await get('SELECT id FROM colleges WHERE code = ?', ['CAS']);
  let collegeId;
  if (!college) {
    const res = await run(
      `INSERT INTO colleges (name, code, university, city, state, country, is_active, is_default)
       VALUES (?, ?, ?, ?, ?, ?, 1, 1)`,
      [
        'Centre for Advanced Studies',
        'CAS',
        'Dr. A.P.J. Abdul Kalam Technical University (AKTU)',
        'Lucknow',
        'Uttar Pradesh',
        'India'
      ]
    );
    collegeId = Number(res.lastInsertRowid);
  } else {
    collegeId = college.id;
  }

  // 2. Official CAS Branches
  const branchesData = [
    { name: 'Computer Science & Engineering', code: 'CSE', degree: 'B.Tech', total_semesters: 8 },
    { name: 'Computer Science & Engineering (AI/ML)', code: 'CSE-AIML', degree: 'B.Tech', total_semesters: 8 },
    { name: 'VLSI Design and Technology', code: 'VLSI', degree: 'B.Tech', total_semesters: 8 },
    { name: 'Mechanical & Mechatronics', code: 'MECH-MTR', degree: 'B.Tech', total_semesters: 8 },
    { name: 'M.Tech Mechatronics', code: 'MTECH-MTR', degree: 'M.Tech', total_semesters: 4 },
    { name: 'M.Tech Cyber Security', code: 'MTECH-CS', degree: 'M.Tech', total_semesters: 4 }
  ];

  const branchMap = {};
  for (const b of branchesData) {
    let bRow = await get('SELECT id FROM branches WHERE college_id = ? AND code = ?', [collegeId, b.code]);
    if (!bRow) {
      const res = await run(
        `INSERT INTO branches (college_id, name, code, degree, total_semesters, is_active)
         VALUES (?, ?, ?, ?, ?, 1)`,
        [collegeId, b.name, b.code, b.degree, b.total_semesters]
      );
      branchMap[b.code] = Number(res.lastInsertRowid);
    } else {
      branchMap[b.code] = bRow.id;
    }
  }

  const cseId = branchMap['CSE'];
  const aimlId = branchMap['CSE-AIML'];

  // 3. Official CAS 2025-26 Syllabus Subjects for Sem 1 & Sem 2 (+ future semesters placeholders)
  const officialSubjects = [
    // ================= CSE SEMESTER 1 (Official CAS 2025-26) =================
    {
      branch_id: cseId,
      semester: 1,
      code: 'CAS 103',
      name: 'Engineering Mathematics-I',
      credits: 3,
      description: 'Matrix techniques, differential calculus, functions of several variables, multiple integrals, and vector calculus.',
      syllabus_overview: 'Unit 1: Matrices\nUnit 2: Differential Calculus- I\nUnit 3: Differential Calculus-II\nUnit 4: Multiple Integration\nUnit 5: Vector Calculus'
    },
    {
      branch_id: cseId,
      semester: 1,
      code: 'CCS 101',
      name: 'Introduction to Computer Science',
      credits: 3,
      description: 'Computer architecture, number systems, computational problem solving, memory hierarchy, operating systems, and network security.',
      syllabus_overview: 'Unit 1: Computer Architecture & Number Systems\nUnit 2: Computational Problem Solving\nUnit 3: Memory & System Software\nUnit 4: Windows and Linux OS\nUnit 5: Data Communication & Network Security'
    },
    {
      branch_id: cseId,
      semester: 1,
      code: 'CEE 102',
      name: 'Electrical & Electronics Engineering',
      credits: 4,
      description: 'PN diodes, BJT, FET, rectifiers, AC/DC circuit analysis, transformers, and electrical machines.',
      syllabus_overview: 'Unit 1: PN Diode and Transistor\nUnit 2: Rectifiers and Transistor Characteristics\nUnit 3: DC & AC Circuit Analysis\nUnit 4: Transformers & Magnetic Circuits\nUnit 5: Electrical Machines (DC, Induction, Synchronous)'
    },
    {
      branch_id: cseId,
      semester: 1,
      code: 'CCS 102',
      name: 'Computational Thinking through Programming',
      credits: 4,
      description: 'Computational thinking, problem solving through C programming, control structures, functions, arrays, pointers, structures and file handling.',
      syllabus_overview: 'Unit 1: Digital Computer & Computational Thinking\nUnit 2: Fundamentals of C & Control Statements\nUnit 3: Functions and Variables\nUnit 4: Arrays and Pointers\nUnit 5: Structure and File Handling'
    },
    {
      branch_id: cseId,
      semester: 1,
      code: 'CAS 104',
      name: 'Environment & Energy',
      credits: 3,
      description: 'Ecosystems, environmental pollution, global climate issues, energy conservation systems, and Environmental Protection Act.',
      syllabus_overview: 'Unit 1: Environment & Ecosystems\nUnit 2: Pollution and their Effects\nUnit 3: Current Environmental Issues\nUnit 4: Energy Sources & Conservation Systems\nUnit 5: Environmental Protection & Policies'
    },
    {
      branch_id: cseId,
      semester: 1,
      code: 'CME 101',
      name: 'Engineering Visualization & Design Lab',
      credits: 1,
      description: 'Engineering drawing, orthographic projections, isometric views, and CAD modeling.',
      syllabus_overview: 'Unit 1: Lines & Scales\nUnit 2: Engineering Curves\nUnit 3: Orthographic Projections\nUnit 4: Projections of Solids\nUnit 5: Isometric Views & CAD'
    },
    {
      branch_id: cseId,
      semester: 1,
      code: 'CEE 152',
      name: 'Electrical & Electronics Engineering Lab',
      credits: 1,
      description: 'Practical experiments on diodes, rectifiers, BJT characteristics, single-phase transformers, and power measurement.',
      syllabus_overview: 'Hands-on lab experiments including V-I characteristics, transformer testing, and amplifier measurements.'
    },
    {
      branch_id: cseId,
      semester: 1,
      code: 'CCS 152',
      name: 'Computational Thinking through Programming Lab',
      credits: 1,
      description: 'C programming lab covering loops, functions, array manipulations, matrix calculations, pointers, and structures.',
      syllabus_overview: '32 practical coding exercises and virtual lab mapping for algorithms and C programming.'
    },
    {
      branch_id: cseId,
      semester: 1,
      code: 'CME 151',
      name: 'IDEA Lab Workshop',
      credits: 2,
      description: 'Hands-on product design, SolidWorks, fitting, welding, machining, sheet metal, and 3D printing fabrication.',
      syllabus_overview: 'Digital fabrication, CNC machining, 3D printing prototyping, and workshop trade skills.'
    },

    // ================= CSE SEMESTER 2 (Official CAS 2025-26) =================
    {
      branch_id: cseId,
      semester: 2,
      code: 'CAS 203',
      name: 'Engineering Mathematics-II',
      credits: 3,
      description: 'Higher order differential equations, Laplace transforms, Fourier series, and complex variable differentiation and integration.',
      syllabus_overview: 'Unit 1: Higher Order Ordinary Differential Equations\nUnit 2: Laplace Transform\nUnit 3: Sequence and Series & Fourier Series\nUnit 4: Complex Variable - Differentiation\nUnit 5: Complex Variable - Integration'
    },
    {
      branch_id: cseId,
      semester: 2,
      code: 'CCS 201',
      name: 'Computer Organization',
      credits: 4,
      description: 'Wave-shaping circuits, operational amplifiers, Boolean algebra, sequential logic circuits, counters, shift registers, and processor design.',
      syllabus_overview: 'Unit 1: Waveshaping Circuits & Op-Amps\nUnit 2: Boolean Algebra & Switching Functions\nUnit 3: Sequential Logic Circuits\nUnit 4: Counters & Shift Registers\nUnit 5: Register Transfer Logic & Processor Design'
    },
    {
      branch_id: cseId,
      semester: 2,
      code: 'CCS 202',
      name: 'Web Programming and Python',
      credits: 4,
      description: 'HTML5, CSS, client-side scripting, web publishing, Python fundamentals, complex data structures, file operations, and GUI development.',
      syllabus_overview: 'Unit 1: Web Basics & Static Pages\nUnit 2: Dynamic Web Pages & Scripting\nUnit 3: CSS & Introduction to Python\nUnit 4: Python Control Flow & Data Types\nUnit 5: File Operations, Packages & Tkinter'
    },
    {
      branch_id: cseId,
      semester: 2,
      code: 'CCS 203',
      name: 'Data Structures',
      credits: 4,
      description: 'Arrays, linked lists, stacks, queues, recursion, hashing, sorting, binary search trees, AVL trees, graphs, and shortest path algorithms.',
      syllabus_overview: 'Unit 1: Arrays & Linked Lists\nUnit 2: Stacks & Queues\nUnit 3: Searching & Sorting Techniques\nUnit 4: Trees, BST & AVL Trees\nUnit 5: Graphs & Spanning Trees'
    },
    {
      branch_id: cseId,
      semester: 2,
      code: 'CAS 201',
      name: 'English for Technical Writing',
      credits: 3,
      description: 'Vocabulary building, basic writing skills, sentence structures, common errors in writing, and technical writing practices.',
      syllabus_overview: 'Unit 1: Vocabulary Building\nUnit 2: Basic Writing Skills\nUnit 3: Common Errors in Writing\nUnit 4: Nature & Style of Sensible Writing\nUnit 5: Writing Practices (Comprehension, Precis, Essay)'
    },
    {
      branch_id: cseId,
      semester: 2,
      code: 'CCS 251',
      name: 'Computer Organization Lab',
      credits: 1,
      description: 'Experiments on BJT amplifiers, RC filters, adders, multiplexers, flip-flops, ripple counters, and shift registers.',
      syllabus_overview: 'Digital logic, circuit analysis, and sequential circuit implementation.'
    },
    {
      branch_id: cseId,
      semester: 2,
      code: 'CCS 252',
      name: 'Web Programming and Python Lab',
      credits: 1,
      description: 'Hands-on web page styling, form validation, Python scripts, file handling, and Tkinter GUI creation.',
      syllabus_overview: 'Web scripting and Python application development experiments.'
    },
    {
      branch_id: cseId,
      semester: 2,
      code: 'CCS 253',
      name: 'Data Structure Lab',
      credits: 1,
      description: 'Implementation of sorting, searching, linked lists, stacks, queues, BST, and graph algorithms in C/C++.',
      syllabus_overview: 'Practical data structures programming and complexity evaluation.'
    },
    {
      branch_id: cseId,
      semester: 2,
      code: 'CAS 251',
      name: 'English Language Lab',
      credits: 1,
      description: 'Oral presentations, group discussions, speech delivery, and computer-assisted language learning.',
      syllabus_overview: 'Interactive communication skills and professional presentations.'
    },
    {
      branch_id: cseId,
      semester: 2,
      code: 'CVA 252',
      name: 'Sports and Yoga/NSS',
      credits: 0,
      description: 'Compulsory qualifying audit course focusing on physical wellness, yoga practices, and community service.',
      syllabus_overview: 'Audit course on physical education and community involvement.'
    },

    // ================= CSE (AI/ML) SEMESTER 1 (Official CAS 2025-26, Page 5) =================
    {
      branch_id: aimlId,
      semester: 1,
      code: 'CAS 103',
      name: 'Engineering Mathematics-I',
      credits: 3,
      description: 'Matrix techniques, differential calculus, functions of several variables, multiple integrals, and vector calculus.',
      syllabus_overview: 'Unit 1: Matrices\nUnit 2: Differential Calculus- I\nUnit 3: Differential Calculus-II\nUnit 4: Multiple Integration\nUnit 5: Vector Calculus'
    },
    {
      branch_id: aimlId,
      semester: 1,
      code: 'CAI 101',
      name: 'Introduction to Computer Science and Artificial Intelligence',
      credits: 3,
      description: 'Computer systems, number representations, computational problem solving, foundations of AI, intelligent agents, soft computing, and AI applications.',
      syllabus_overview: 'Unit 1: Computer Architecture & Number Systems\nUnit 2: Computational Problem Solving\nUnit 3: Memory & System Softwares\nUnit 4: Introduction to Artificial Intelligence\nUnit 5: AI Search Strategies & Applications'
    },
    {
      branch_id: aimlId,
      semester: 1,
      code: 'CEE 101',
      name: 'Electrical & Electronics Engineering',
      credits: 4,
      description: 'PN diodes, BJT, FET, rectifiers, AC/DC circuit analysis, transformers, and electrical machines.',
      syllabus_overview: 'Unit 1: PN Diode and Transistor\nUnit 2: Rectifiers and Transistor Amplifiers\nUnit 3: DC and AC Circuits Analysis\nUnit 4: Transformers & Magnetic Circuits\nUnit 5: Electrical Machines'
    },
    {
      branch_id: aimlId,
      semester: 1,
      code: 'CCS 102',
      name: 'Computational Thinking through Programming',
      credits: 4,
      description: 'Computational thinking, problem solving through C programming, control structures, functions, arrays, pointers, structures and file handling.',
      syllabus_overview: 'Unit 1: Digital Computer & Computational Thinking\nUnit 2: Fundamentals of C & Control Statements\nUnit 3: Functions and Variables\nUnit 4: Arrays and Pointers\nUnit 5: Structure and File Handling'
    },
    {
      branch_id: aimlId,
      semester: 1,
      code: 'CAS 104',
      name: 'Environment & Energy',
      credits: 3,
      description: 'Ecosystems, environmental pollution, global climate issues, energy conservation systems, and Environmental Protection Act.',
      syllabus_overview: 'Unit 1: Environment & Ecosystems\nUnit 2: Pollution and their Effects\nUnit 3: Current Environmental Issues\nUnit 4: Energy Sources & Conservation Systems\nUnit 5: Environmental Protection & Policies'
    },
    {
      branch_id: aimlId,
      semester: 1,
      code: 'CED 101',
      name: 'Engineering Visualization & Design Lab',
      credits: 1,
      description: 'Engineering drawing, orthographic projections, projections of solids, isometric views, and AutoCAD modeling.',
      syllabus_overview: 'Unit 1: Lines, Lettering, Dimensioning & Scales\nUnit 2: Curves used in Engineering Practice\nUnit 3: Orthographic Projection of Points, Lines & Planes\nUnit 4: Projections & Sections of Solids\nUnit 5: Isometric Views & CAD'
    },
    {
      branch_id: aimlId,
      semester: 1,
      code: 'CEE 151',
      name: 'Electrical & Electronics Engineering Lab',
      credits: 1,
      description: 'Practical experiments on incandescent lamp V-I, single/three-phase power measurement, transformer OC/SC tests, PN diode, rectifiers, and BJT characteristics.',
      syllabus_overview: '9 indicative lab experiments including V-I characteristics, transformer OC/SC testing, rectifiers, and CB/CE/CC characteristics.'
    },
    {
      branch_id: aimlId,
      semester: 1,
      code: 'CCS 152',
      name: 'Computational Thinking through Programming Lab',
      credits: 1,
      description: 'C programming lab covering loops, functions, array manipulations, matrix calculations, pointers, structures, and file handling.',
      syllabus_overview: '32 practical coding exercises and virtual lab mapping for algorithms and C programming.'
    },
    {
      branch_id: aimlId,
      semester: 1,
      code: 'CVA 151',
      name: 'IDEA Lab Workshop',
      credits: 2,
      description: 'Hands-on product design, SolidWorks, fitting, welding, lathe/CNC machining, moulding & casting, sheet metal, and 3D printing fabrication.',
      syllabus_overview: '9 workshop modules: Product Design, Mechanical Tools, Machine Shop, Fitting, Welding, Moulding & Casting, CNC, Sheet Metal, and 3D Printing.'
    },

    // ================= CSE (AI/ML) SEMESTER 2 (Official CAS 2025-26, Page 6) =================
    {
      branch_id: aimlId,
      semester: 2,
      code: 'CAS 203',
      name: 'Engineering Mathematics-II',
      credits: 3,
      description: 'Higher order differential equations, Laplace transforms, sequence & series, Fourier series, and complex variable differentiation and integration.',
      syllabus_overview: 'Unit 1: Ordinary Differential Equation of Higher Order\nUnit 2: Laplace Transform\nUnit 3: Sequence and Series\nUnit 4: Complex Variable–Differentiation\nUnit 5: Complex Variable–Integration'
    },
    {
      branch_id: aimlId,
      semester: 2,
      code: 'CCS 201',
      name: 'Computer Organization',
      credits: 4,
      description: 'Wave-shaping circuits, operational amplifiers, Boolean algebra, sequential logic circuits, counters, shift registers, and processor design.',
      syllabus_overview: 'Unit 1: Waveshaping Circuits & Op-Amps\nUnit 2: Boolean Algebra & Switching Functions\nUnit 3: Sequential Logic Circuits\nUnit 4: Sequential Logic Circuit Design\nUnit 5: Register Transfer Logic & Processor Design'
    },
    {
      branch_id: aimlId,
      semester: 2,
      code: 'CCS 202',
      name: 'Web Programming and Python',
      credits: 4,
      description: 'HTML, CSS, client-side scripting, web publishing, Python fundamentals, complex data types, file operations, packages, and Tkinter GUI.',
      syllabus_overview: 'Unit 1: Web Basics & Static Pages\nUnit 2: Dynamic Web Pages & Scripting\nUnit 3: Style Sheet, Web Publishing & Python Intro\nUnit 4: Python Control Flow & Complex Data Types\nUnit 5: Python File Operations, Packages & Tkinter'
    },
    {
      branch_id: aimlId,
      semester: 2,
      code: 'CCS 203',
      name: 'Data Structures',
      credits: 4,
      description: 'Arrays, linked lists, stacks, queues, recursion, hashing, sorting, binary search trees, AVL trees, graphs, and shortest path algorithms.',
      syllabus_overview: 'Unit 1: Introduction, Arrays & Linked Lists\nUnit 2: Stacks & Queues\nUnit 3: Searching & Sorting\nUnit 4: Trees, BST & AVL Trees\nUnit 5: Graphs & Spanning Trees'
    },
    {
      branch_id: aimlId,
      semester: 2,
      code: 'CAS 201',
      name: 'English for Technical Writing',
      credits: 3,
      description: 'Vocabulary building, basic writing skills, identifying common errors in writing, sensible writing style, and technical writing practices.',
      syllabus_overview: 'Unit 1: Vocabulary Building\nUnit 2: Basic Writing Skills\nUnit 3: Identifying Common Errors in Writing\nUnit 4: Nature and Style of Sensible Writing\nUnit 5: Writing Practices'
    },
    {
      branch_id: aimlId,
      semester: 2,
      code: 'CCS 251',
      name: 'Computer Organization Lab',
      credits: 1,
      description: '16 practicals on BJT/FET characteristics, CE/RC amplifiers, clippers/clampers, RC filters, adders, MUX IC 74153, flip-flops, Modulo-7 counter, and shift registers.',
      syllabus_overview: '16 hands-on hardware and digital logic experiments.'
    },
    {
      branch_id: aimlId,
      semester: 2,
      code: 'CCS 252',
      name: 'Web Programming and Python Lab',
      credits: 1,
      description: '8 indicative experiments on HTML web pages, web server setup, client/server scripting, CSS styling, Python file functions, dictionaries, and programming.',
      syllabus_overview: 'Web scripting and Python application development experiments.'
    },
    {
      branch_id: aimlId,
      semester: 2,
      code: 'CCS 253',
      name: 'Data Structure Lab',
      credits: 1,
      description: '7 experiment groups covering sorting, searching & hashing, stacks, queues, linked lists, BST & heaps, and graphs (BFS, Prim/Kruskal MST).',
      syllabus_overview: 'Practical data structures programming in C/C++.'
    },
    {
      branch_id: aimlId,
      semester: 2,
      code: 'CAS 251',
      name: 'English Language Lab',
      credits: 1,
      description: '10 interactive communication practicals (GD, interviews, presentations, JAM) plus computer-assisted CEFR-B2 language learning.',
      syllabus_overview: 'Interactive communication skills and CEFR-B2 software-based language lab.'
    },
    {
      branch_id: aimlId,
      semester: 2,
      code: 'CVA 252',
      name: 'Sports and Yoga/NSS',
      credits: 0,
      description: 'Compulsory qualifying audit course focusing on physical wellness, yoga practices, and NSS community service.',
      syllabus_overview: 'Compulsory qualifying audit course (3 hours/week, 100 sessional marks).'
    },

    // ================= FUTURE SEMESTERS ROADMAP (Sem 3-8) =================
    {
      branch_id: cseId,
      semester: 3,
      code: 'KCS-302',
      name: 'Computer Organization & Architecture (Advanced)',
      credits: 4,
      description: 'Functional units, bus architecture, instruction cycle, memory hierarchy, pipelining, and I/O organization.',
      syllabus_overview: 'Advanced computer architecture and system organization for subsequent semesters.'
    },
    {
      branch_id: cseId,
      semester: 4,
      code: 'KCS-401',
      name: 'Operating Systems (Advanced)',
      credits: 4,
      description: 'Process management, concurrency, deadlock prevention, virtual memory, paging, and file systems.',
      syllabus_overview: 'Modern multi-threaded OS concepts and distributed scheduling.'
    },
    {
      branch_id: cseId,
      semester: 5,
      code: 'KCS-501',
      name: 'Database Management Systems',
      credits: 4,
      description: 'Relational data model, SQL, normalization (1NF-BCNF), ACID properties, concurrency control, and indexing.',
      syllabus_overview: 'Relational databases and transaction processing.'
    },
    {
      branch_id: cseId,
      semester: 6,
      code: 'KCS-603',
      name: 'Computer Networks',
      credits: 4,
      description: 'OSI and TCP/IP protocol suite, data link layer, routing algorithms, transport protocols (TCP/UDP), and network security.',
      syllabus_overview: 'Network architecture, routing protocols, and socket programming.'
    }
  ];

  const subjectMap = {};
  for (const s of officialSubjects) {
    let sRow = await get('SELECT id FROM subjects WHERE branch_id = ? AND code = ?', [s.branch_id, s.code]);
    if (!sRow) {
      const res = await run(
        `INSERT INTO subjects (branch_id, semester, code, name, credits, description, syllabus_overview)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [s.branch_id, s.semester, s.code, s.name, s.credits, s.description, s.syllabus_overview]
      );
      subjectMap[`${s.branch_id}_${s.code}`] = Number(res.lastInsertRowid);
      console.log(`[+] Subject created: [Sem ${s.semester}] ${s.code} - ${s.name}`);
    } else {
      await run(
        `UPDATE subjects SET name = ?, credits = ?, description = ?, syllabus_overview = ? WHERE id = ?`,
        [s.name, s.credits, s.description, s.syllabus_overview, sRow.id]
      );
      subjectMap[`${s.branch_id}_${s.code}`] = sRow.id;
    }
  }

  // 4. Exact 5 Units from Official Syllabus Document
  const officialUnits = [
    // CAS 103: Engineering Mathematics-I
    {
      code: 'CAS 103',
      units: [
        { num: 1, title: 'Matrices', topics: 'Elementary transformations, Inverse of a matrix, Rank of matrix, Solution of system of linear equations, Characteristic equation, Cayley-Hamilton Theorem and its application, Linear Dependence and Independence of vectors, Eigen values and Eigen vectors, Complex Matrices, Hermitian, Skew-Hermitian and Unitary Matrices, Applications to Engineering problems.' },
        { num: 2, title: 'Differential Calculus- I', topics: 'Successive Differentiation (nth order derivatives), Leibnitz theorem, Curve tracing, Partial derivatives, Euler’s Theorem for homogeneous functions, Total derivative, Change of variables.' },
        { num: 3, title: 'Differential Calculus-II', topics: 'Expansion of functions by Taylor’s and Maclaurin’s theorems for functions of one and two variables, Maxima and Minima of functions of several variables, Lagrange’s method of multipliers, Jacobians, Approximation of errors.' },
        { num: 4, title: 'Multiple Integration', topics: 'Double integral, Triple integral, Change of order of integration, Change of variables, Beta and Gamma function and their properties, Dirichlet’s integral and its applications to area and volume, Liouville’s extensions of Dirichlet’s integral.' },
        { num: 5, title: 'Vector Calculus', topics: 'Vector Differentiation: Gradient, Curl and Divergence and their Physical interpretation, Directional derivatives. Vector Integration: Line integral, Surface integral, Volume integral, Gauss’s Divergence theorem, Green’s theorem and Stoke’s theorem (without proof) and their applications.' }
      ]
    },

    // CAS 203: Engineering Mathematics-II
    {
      code: 'CAS 203',
      units: [
        { num: 1, title: 'Ordinary Differential Equation of Higher Order', topics: 'Linear differential equation of nth order with constant coefficients, Simultaneous linear differential equations, Second order linear differential equations with variable coefficients, Solution by changing independent variable, Method of variation of parameters, Cauchy-Euler equation, Application of differential equations in solving engineering problems.' },
        { num: 2, title: 'Laplace Transform', topics: 'Laplace transform, Existence theorem, Properties of Laplace Transform, Laplace transform of derivates and integrals, Unit step function, Laplace transform of periodic function, Inverse Laplace transform, Convolution theorem. Application of Laplace Transform to solve ordinary differential equations and simultaneous differential equations.' },
        { num: 3, title: 'Sequence and Series', topics: 'Definition of Sequence and series with examples, Convergence of series, Tests for convergence of series, Ratio test, D’ Alembert’s test, Raabe’s test, Comparison test. Fourier series, Half range Fourier sine and cosine series.' },
        { num: 4, title: 'Complex Variable–Differentiation', topics: 'Functions of complex variable, Limit, Continuity and differentiability, Analytic functions, Cauchy- Riemann equations (Cartesian and Polar form), Harmonic function, Method to find Analytic functions, Milne’s Thompson Method, Conformal mapping, Mobius transformation and their properties.' },
        { num: 5, title: 'Complex Variable –Integration', topics: 'Complex integration, Cauchy- Integral theorem, Cauchy integral formula, Taylor’s and Laurent’s series, singularities and its classification, zeros of analytic functions, Residues, Cauchy’s Residue theorem and its application.' }
      ]
    },

    // CCS 101: Introduction to Computer Science
    {
      code: 'CCS 101',
      units: [
        { num: 1, title: 'Computer Architecture & Number Systems', topics: 'Introduction to computer, characteristics, Computer Architecture, Generations, Classifications, CPU and Memory, Processor Speed, Multiprocessor System, Peripheral Buses. Number Systems: Conversions, Arithmetic Operations, Signed and Unsigned Number Systems.' },
        { num: 2, title: 'Computational Problem Solving', topics: 'Program Development Cycle, Pseudocode, Flowchart, Representing Information as Bits, Binary System, Storing Integers & Fractions, Iterative and Recursive Approaches, Easy and Hard Computational Problems.' },
        { num: 3, title: 'Memory, I/O & System Softwares', topics: 'Memory Hierarchy, Primary & Secondary Memory, Types of Secondary Storage. System Softwares: Classification of Computer Languages, OS Functions & Evolution, Unix Commands, Program Testing, Debugging, and Paradigms.' },
        { num: 4, title: 'Windows & Linux OS Environments', topics: 'GUI based OS, Configuration, Setup, Services. Linux OS: Navigation, File Permissions (R/W/X), Sudo privileges, Bash Shell and Scripting, Network Configuration.' },
        { num: 5, title: 'Computer Networks & System Security', topics: 'Data Communication, Multiplexing, Switching, Topologies, Protocols, Internet, Email. System and Network Security: Security Services, Attacks, Authentication, Password Entropy, HTTPS, and Digital Certificates.' }
      ]
    },

    // CAI 101: Introduction to Computer Science and Artificial Intelligence
    {
      code: 'CAI 101',
      units: [
        { num: 1, title: 'Computer Architecture & Number Systems', topics: 'Computer characteristics, Architecture, Generations, CPU and Memory, Peripheral Buses, Number System conversions and signed representations.' },
        { num: 2, title: 'Computational Problem Solving', topics: 'Program Development Cycle, Pseudocode, Flowchart, Bits representation, Storing Numbers, Iterative and Recursive Problem Solving.' },
        { num: 3, title: 'Memory Hierarchy & System Software', topics: 'Primary and Secondary Memory, Operating Systems, Unix Commands, Language Classifications, Testing and Debugging.' },
        { num: 4, title: 'Introduction to Artificial Intelligence', topics: 'Definition, foundation and history of AI, types of AI, intelligent agents, structure of intelligent agents, introduction to soft computing, fuzzy sets, nature inspired computing and algorithms.' },
        { num: 5, title: 'AI Search Strategies & Applications', topics: 'AI terminologies, searching for solutions, search strategies. Applications in healthcare, gaming, finance, security, robotics, and ethical issues of AI.' }
      ]
    },

    // CEE 102 / CEE 101: Electrical & Electronics Engineering
    ...['CEE 102', 'CEE 101'].map(code => ({
      code,
      units: [
        { num: 1, title: 'PN Diode and Transistor', topics: 'PN Diode Theory, PN Characteristic and Breakdown Region, Application as Rectifier. Zener Diode, Voltage Regulator, Clamper and Clipper, Photodiode, LED. Bipolar Junction Transistor (BJT) Configurations, Biasing Techniques, Amplifier concept, FET Transistor.' },
        { num: 2, title: 'Rectifiers and Transistor Amplifiers', topics: 'Half wave, center tapped, bridge rectifiers. BJT and MOSFET characteristics, small signal low frequency h-parameter model, analysis of transistor amplifier, biasing stabilization, self-bias circuits.' },
        { num: 3, title: 'DC and AC Circuits Analysis', topics: 'Voltage and current sources, source conversion, Mesh & Nodal analysis, Thevenin’s, Superposition theorem. 1-phase AC circuits, active, reactive, apparent power, power factor.' },
        { num: 4, title: 'Transformers & Magnetic Circuits', topics: 'Laws of electromagnetism, Flux, MMF, Single-phase transformer: construction, EMF equation, voltage, current and impedance transformation, Equivalent circuits.' },
        { num: 5, title: 'Electrical Machines', topics: 'DC Machines: construction, working principle, characteristics. Induction Machines: construction and types of induction motors. Synchronous Machines: construction and EMF equation.' }
      ]
    })),

    // CME 101 / CED 101: Engineering Visualization & Design Lab (Page 41)
    ...['CME 101', 'CED 101'].map(code => ({
      code,
      units: [
        { num: 1, title: 'Lines Lettering and Dimensioning', topics: 'Types of lines, Lettering, Dimensioning, Geometrical Constructions, Polygons. Scales: Plain scales, Diagonal scales, Scale of chords.' },
        { num: 2, title: 'Curves used in Engineering Practice', topics: 'Ellipse, Parabola, Hyperbola, normal and tangents to these curves, Involute, Cycloid, Epi-cycloid, Hypocycloid, Spiral, Helix on cone and cylinder.' },
        { num: 3, title: 'Orthographic Projection of Points, Lines & Planes', topics: 'Principles of Orthographic projection, Projections of points, Projections of Lines inclined to reference planes, Traces, Projections of Planes and Oblique planes.' },
        { num: 4, title: 'Projections & Sections of Solids', topics: 'Projections of solids whose axis is parallel or inclined to reference planes. Section of Solids: Sectional planes, Sectional views - Prism, pyramid, cylinder and cone, true shape of the section.' },
        { num: 5, title: 'Isometric Views & CAD', topics: 'Isometric axis, Isometric Planes, Isometric View, Isometric projection, Isometric views – simple objects, Assembly drawings of machine parts, CAD solid modeling & virtual labs.' }
      ]
    })),

    // CCS 102: Computational Thinking through Programming
    {
      code: 'CCS 102',
      units: [
        { num: 1, title: 'Digital Computer & Computational Thinking', topics: 'Basic components of computer, binary representation, bits and bytes. Computational Thinking: Procedural approach, algorithms, flowcharts, pseudocode, compiling and running C programs.' },
        { num: 2, title: 'Fundamentals of C & Control Statements', topics: 'Character set, identifiers, keywords, data types, operators. Control Statements: if-else, while, do-while, for loops, nested control, switch, break, continue, goto.' },
        { num: 3, title: 'Functions and Variables', topics: 'Defining functions, function prototypes, argument passing, recursion. Variable scopes: automatic, external/global, static variables.' },
        { num: 4, title: 'Arrays and Pointers', topics: '1D and Multidimensional arrays, passing arrays to functions. Pointers: definition, dynamic memory allocation, pointer operations, arrays of pointers, call by value vs call by reference.' },
        { num: 5, title: 'Structure, Unions & File Handling', topics: 'User defined data types, structures and pointers, self-referential structures, Unions. File handling, multi-file programming, string operations, gdb debugging.' }
      ]
    },

    // CAS 104: Environment & Energy
    {
      code: 'CAS 104',
      units: [
        { num: 1, title: 'Environment & Ecosystems', topics: 'Components and segments of environment, public awareness. Ecosystem: structure, Food Chain, Food Web, Ecological pyramid. Human activities, EIA, Sustainable Development.' },
        { num: 2, title: 'Pollution and their Effects', topics: 'Public health aspects of environmental pollution: Water, Air, Soil, Noise, Thermal, Radioactive, Marine pollution, and Solid waste management.' },
        { num: 3, title: 'Current Environmental Issues', topics: 'Global Warming, Greenhouse Effect, Climate Change, Acid Rain, Ozone Layer Depletion, Automobile pollution, Stubble burning, Carbon credits, CO2 sequestration.' },
        { num: 4, title: 'Basics of Energy & Conversion Systems', topics: 'Classification of energy sources, fossil and alternate fuels. Energy conservation systems: Power plants, Pumps, Refrigerators, AC, Solar PV, Solar water heating, Wind turbines, Fuel cells.' },
        { num: 5, title: 'Environmental Protection & Policies', topics: 'Environmental Protection Act 1986, Initiatives by NGOs, Human Population growth, Environmental Education, Women Education.' }
      ]
    },

    // CCS 201: Computer Organization
    {
      code: 'CCS 201',
      units: [
        { num: 1, title: 'Waveshaping Circuits & Operational Amplifiers', topics: 'Linear & Nonlinear waveshaping, RC high-pass and low-pass, clippers, clampers, 741 Op-Amp package, inverting/non-inverting amplifier, voltage follower, adder, subtractor.' },
        { num: 2, title: 'Boolean Algebra & Switching Functions', topics: 'Logic gates, truth tables, Boolean postulates, SOP and POS standard forms, K-Map simplification, Quine-McCluskey tabular method, Combinational logic synthesis.' },
        { num: 3, title: 'Sequential Logic Circuits', topics: 'SR, JK, D-Type, Toggle flip-flops, Master-Slave configuration, Edge vs Level triggering, switch bounce elimination, preset and clear.' },
        { num: 4, title: 'Sequential Logic Circuit Design', topics: 'Binary and BCD counters, Up-Down counters, Johnson counter, Mod-N counter, Shift registers (SIPO, PISO), Sequence generators.' },
        { num: 5, title: 'Register Transfer Logic & Processor Design', topics: 'Arithmetic, logic and shift micro-operations, Fixed/Floating point data, Simple computer instruction codes, ALU design, Accumulator, Hardwired vs Microprogrammed control.' }
      ]
    },

    // CCS 202: Web Programming and Python
    {
      code: 'CCS 202',
      units: [
        { num: 1, title: 'Web Basics & Static Pages', topics: 'Internet, WWW, HTTP protocol, URLs, Web servers, HTML tags, formatting, tables, lists, images, forms, input types, session and cookie management, frames.' },
        { num: 2, title: 'Dynamic Web Pages & Client Scripting', topics: 'Scripting languages, form validation, dynamic drop-downs, accessing variable pairs, animations, dynamic image maps, event handling.' },
        { num: 3, title: 'CSS & Introduction to Python', topics: 'CSS styles, selectors, external/internal style sheets, web publishing. Python compiler and PVM, environment, datatypes, operators, control statements, functions, modules and packages.' },
        { num: 4, title: 'Python Control Flow & Complex Data Types', topics: 'Conditionals, for and while loops, break, continue, pass. Lists, tuples, dictionaries, string manipulations, list comprehensions.' },
        { num: 5, title: 'File Operations, Packages & GUI', topics: 'Reading and writing files in Python, seek operations, packages (matplotlib, numpy, pandas). GUI programming with Tkinter widgets and event bindings.' }
      ]
    },

    // CCS 203: Data Structures
    {
      code: 'CCS 203',
      units: [
        { num: 1, title: 'Arrays & Linked Lists', topics: 'Algorithm efficiency, time and space complexity, asymptotic notations (Big-O, Omega, Theta), 1D/2D arrays, row/column major order, Singly, Doubly, Circular Linked Lists, polynomial representations.' },
        { num: 2, title: 'Stacks & Queues', topics: 'Stack ADT, push/pop, infix to postfix conversion, postfix evaluation, recursion, circular queue, dequeue, priority queue.' },
        { num: 3, title: 'Searching & Sorting Techniques', topics: 'Sequential search, binary search, hashing and collision resolution techniques. Sorting: Bubble, Selection, Insertion, Quick, Merge, Heap, and Radix sort.' },
        { num: 4, title: 'Trees & Binary Search Trees', topics: 'Binary tree traversals (Inorder, Preorder, Postorder), BST operations, Threaded binary trees, Huffman coding, AVL trees, B-Trees, Binary Heaps.' },
        { num: 5, title: 'Graphs & Spanning Trees', topics: 'Graph representations (Adjacency Matrix, Adjacency List), BFS, DFS, Minimum Spanning Trees (Prim, Kruskal), Dijkstra shortest path, Warshall algorithm.' }
      ]
    },

    // CAS 201: English for Technical Writing
    {
      code: 'CAS 201',
      units: [
        { num: 1, title: 'Vocabulary Building', topics: 'Word formation, root words from foreign languages, prefixes and suffixes, synonyms, antonyms, and standard technical abbreviations.' },
        { num: 2, title: 'Basic Writing Skills', topics: 'Sentence structures, phrases and clauses, proper punctuation, creating coherence, organizing principles of paragraphs, precise writing techniques.' },
        { num: 3, title: 'Common Errors in Writing', topics: 'Subject-verb agreement, noun-pronoun agreement, misplaced modifiers, articles, prepositions, redundancies, and clichés.' },
        { num: 4, title: 'Nature & Style of Sensible Writing', topics: 'Describing, defining, classifying, providing evidence, drafting technical introductions and conclusions.' },
        { num: 5, title: 'Writing Practices', topics: 'Reading comprehension, precis writing, essay writing, and technical reports.' }
      ]
    }
  ];

  const unitMap = {};
  for (const item of officialUnits) {
    // Find all subjects matching this code (could be in CSE and CSE-AIML)
    const matchingSubjects = await query('SELECT id, branch_id FROM subjects WHERE code = ?', [item.code]);
    for (const s of matchingSubjects) {
      for (const u of item.units) {
        let uRow = await get('SELECT id FROM units WHERE subject_id = ? AND unit_number = ?', [s.id, u.num]);
        if (!uRow) {
          const res = await run(
            `INSERT INTO units (subject_id, unit_number, title, topics) VALUES (?, ?, ?, ?)`,
            [s.id, u.num, u.title, u.topics]
          );
          unitMap[`${s.id}_U${u.num}`] = Number(res.lastInsertRowid);
        } else {
          await run(
            `UPDATE units SET title = ?, topics = ? WHERE id = ?`,
            [u.title, u.topics, uRow.id]
          );
          unitMap[`${s.id}_U${u.num}`] = uRow.id;
        }
      }
    }
    console.log(`[+] Synced 5 Units for official CAS course: ${item.code}`);
  }

  // 5. Seed Exam Papers (Minor 1, Minor 2, End-Sem PYQs) and Notes for 1st Year (Sem 1 and 2)
  const officialResources = [
    // CAS 103: Engineering Mathematics-I
    {
      code: 'CAS 103',
      semester: 1,
      title: 'CAS Minor 1 Examination Paper 2025 - Engineering Mathematics-I',
      type: 'minor_1',
      unitNum: null,
      academicYear: '2025-26',
      fileSize: '1.1 MB',
      description: 'Official CAS Minor-1 question paper covering Unit 1 (Matrices, Eigen values, Cayley-Hamilton) and Unit 2 (Differential Calculus-I).'
    },
    {
      code: 'CAS 103',
      semester: 1,
      title: 'CAS Minor 2 Examination Paper 2025 - Engineering Mathematics-I',
      type: 'minor_2',
      unitNum: null,
      academicYear: '2025-26',
      fileSize: '1.2 MB',
      description: 'Official CAS Minor-2 examination paper covering Unit 3 (Differential Calculus-II, Taylor series, Jacobians) and Unit 4 (Multiple Integrals, Dirichlet).'
    },
    {
      code: 'CAS 103',
      semester: 1,
      title: 'AKTU Semester End Examination Question Paper - Engineering Mathematics-I',
      type: 'semester_exam',
      unitNum: null,
      academicYear: '2024-25',
      fileSize: '2.0 MB',
      description: 'Complete university end-semester examination original paper for CAS 103 with standard marking scheme.'
    },
    {
      code: 'CAS 103',
      semester: 1,
      title: 'Unit 1 Master Notes: Matrices, Eigen Values & Cayley-Hamilton',
      type: 'unit_note',
      unitNum: 1,
      academicYear: '2025-26',
      fileSize: '3.4 MB',
      description: 'Step-by-step matrix rank, linear independence, Hermitian matrices, and solved eigenvalue problems.'
    },

    // CCS 102: Computational Thinking through Programming
    {
      code: 'CCS 102',
      semester: 1,
      title: 'CAS Minor 1 Examination Paper 2025 - Computational Thinking (C Programming)',
      type: 'minor_1',
      unitNum: null,
      academicYear: '2025-26',
      fileSize: '1.3 MB',
      description: 'CAS Minor-1 test questions on binary representation, flowcharts, C syntax, operators, and if-else/loops.'
    },
    {
      code: 'CCS 102',
      semester: 1,
      title: 'CAS Minor 2 Examination Paper 2025 - Computational Thinking (C Programming)',
      type: 'minor_2',
      unitNum: null,
      academicYear: '2025-26',
      fileSize: '1.4 MB',
      description: 'CAS Minor-2 test questions on functions, recursion, array processing, pointers, and structures.'
    },
    {
      code: 'CCS 102',
      semester: 1,
      title: 'Unit 2 High-Yield Notes: C Fundamentals, Operators & Loops',
      type: 'unit_note',
      unitNum: 2,
      academicYear: '2025-26',
      fileSize: '2.8 MB',
      description: 'Comprehensive handwritten guide on C operators, precedence, switch-case, and while/for loops with sample programs.'
    },

    // CEE 102: Electrical & Electronics Engineering
    {
      code: 'CEE 102',
      semester: 1,
      title: 'CAS Minor 1 Examination Paper 2025 - Electrical & Electronics Engineering',
      type: 'minor_1',
      unitNum: null,
      academicYear: '2025-26',
      fileSize: '1.2 MB',
      description: 'CAS Minor-1 test covering PN diode theory, rectifiers, Zener diode, and BJT configurations.'
    },
    {
      code: 'CEE 102',
      semester: 1,
      title: 'AKTU Semester End Examination Question Paper - Electrical & Electronics Engineering',
      type: 'semester_exam',
      unitNum: null,
      academicYear: '2024-25',
      fileSize: '2.1 MB',
      description: 'End-semester original paper covering AC/DC circuit theorems, transformers, and electrical machines.'
    },

    // CAS 203: Engineering Mathematics-II (Semester 2)
    {
      code: 'CAS 203',
      semester: 2,
      title: 'CAS Minor 1 Examination Paper 2025 - Engineering Mathematics-II',
      type: 'minor_1',
      unitNum: null,
      academicYear: '2025-26',
      fileSize: '1.1 MB',
      description: 'CAS Lucknow Minor-1 test paper covering Higher Order Linear Differential Equations and Laplace Transforms.'
    },
    {
      code: 'CAS 203',
      semester: 2,
      title: 'Unit 2 Complete Notes: Laplace Transforms & Applications',
      type: 'unit_note',
      unitNum: 2,
      academicYear: '2025-26',
      fileSize: '3.6 MB',
      description: 'Formulas, step functions, periodic functions, convolution theorem, and solved differential equations.'
    },

    // CCS 203: Data Structures (Semester 2)
    {
      code: 'CCS 203',
      semester: 2,
      title: 'CAS Minor 1 Examination Paper 2025 - Data Structures',
      type: 'minor_1',
      unitNum: null,
      academicYear: '2025-26',
      fileSize: '1.4 MB',
      description: 'CAS Department Minor-1 exam covering algorithm complexity, arrays, linked lists, stacks, and queues.'
    },
    {
      code: 'CCS 203',
      semester: 2,
      title: 'CAS Minor 2 Examination Paper 2025 - Data Structures',
      type: 'minor_2',
      unitNum: null,
      academicYear: '2025-26',
      fileSize: '1.5 MB',
      description: 'CAS Department Minor-2 exam covering trees, BST, AVL trees, graphs (BFS/DFS), and Dijkstra algorithm.'
    },
    {
      code: 'CCS 203',
      semester: 2,
      title: 'AKTU Semester End Examination Question Paper - Data Structures',
      type: 'semester_exam',
      unitNum: null,
      academicYear: '2024-25',
      fileSize: '2.2 MB',
      description: 'AKTU university final exam paper for CCS 203 Data Structures.'
    },

    // CCS 202: Web Programming and Python (Semester 2)
    {
      code: 'CCS 202',
      semester: 2,
      title: 'CAS Minor 1 Examination Paper 2025 - Web Programming & Python',
      type: 'minor_1',
      unitNum: null,
      academicYear: '2025-26',
      fileSize: '1.3 MB',
      description: 'CAS test paper covering HTML5, CSS, client-side scripting, DOM, and Python basic constructs.'
    },
    {
      code: 'CCS 202',
      semester: 2,
      title: 'Unit 4 High-Scoring Notes: Python Control Flow & Complex Data Types',
      type: 'unit_note',
      unitNum: 4,
      academicYear: '2025-26',
      fileSize: '2.9 MB',
      description: 'List comprehensions, dictionary operations, string manipulation methods, and solved programming questions.'
    },

    // CAI 101: Introduction to CS and AI
    {
      code: 'CAI 101',
      semester: 1,
      title: 'CAS Minor 1 Examination Paper 2025 - Introduction to CS & AI',
      type: 'minor_1',
      unitNum: null,
      academicYear: '2025-26',
      fileSize: '1.2 MB',
      description: 'CAS Department Minor-1 exam for CSE-AIML covering computer systems, number conversions, and AI foundation concepts.'
    }
  ];

  // Remove legacy demo accounts and ensure official Admin account exists
  await run(
    "DELETE FROM users WHERE personal_email IN ('aman.cas@gmail.com', 'admin.cas@gmail.com', 'admin@cas.res.in', 'admin@cas.aktu.ac.in', 'neuralshyam750@gmail.com')"
  );

  const adminEmail = 'neuralshyam7509@gmail.com';
  const adminHash = bcrypt.hashSync('Shyam@0907', bcrypt.genSaltSync(10));
  let admin = await get('SELECT id FROM users WHERE LOWER(personal_email) = LOWER(?) LIMIT 1', [adminEmail]);
  if (!admin) {
    const adminInsert = await run(
      `INSERT INTO users (college_id, full_name, college_email, personal_email, password_hash, branch_id, current_semester, role)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'admin')`,
      [collegeId, 'Shyam (CAS Admin)', adminEmail, adminEmail, adminHash, cseId, 1]
    );
    admin = { id: Number(adminInsert.lastInsertRowid) };
    console.log(`[+] Seeded official admin account: ${adminEmail}`);
  } else {
    await run(
      `UPDATE users SET password_hash = ?, role = 'admin', college_email = ? WHERE id = ?`,
      [adminHash, adminEmail, admin.id]
    );
    console.log(`[+] Synced official admin account: ${adminEmail}`);
  }
  console.log('--- Official CAS 2025-26 First Year Syllabus & Evaluation Scheme successfully loaded! ---');
}

if (require.main === module) {
  seed()
    .then(() => process.exit(0))
    .catch(err => {
      console.error('Seed error:', err);
      process.exit(1);
    });
}

module.exports = { seed };
