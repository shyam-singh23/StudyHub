import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
import CasBadge from '../components/CasBadge';
import { 
  ShieldAlert, 
  BookOpen, 
  Layers, 
  FileText, 
  Plus, 
  Trash2, 
  Edit3, 
  CheckCircle2, 
  AlertCircle,
  Users,
  Download,
  Building2,
  Calendar,
  Sparkles,
  RefreshCw,
  Upload,
  Database
} from 'lucide-react';

export default function AdminDashboardPage() {
  const { user, isAdmin } = useAuth();

  const [stats, setStats] = useState(null);
  const [branches, setBranches] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [resources, setResources] = useState([]);
  const [usersList, setUsersList] = useState([]);
  
  const [activeSection, setActiveSection] = useState('overview'); // 'overview', 'subjects', 'resources', 'branches', 'users', 'database'
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [selectedTable, setSelectedTable] = useState('resources');
  const [tableData, setTableData] = useState({ columns: [], rows: [] });
  const [loadingTable, setLoadingTable] = useState(false);

  // Form states
  const [newBranch, setNewBranch] = useState({ name: '', code: '', degree: 'B.Tech', totalSemesters: 8 });
  const [newSubject, setNewSubject] = useState({ branchId: '', semester: 3, code: '', name: '', credits: 4, description: '', syllabusOverview: '' });
  const [newResource, setNewResource] = useState({
    title: '',
    type: 'minor_1',
    subjectId: '',
    unitId: '',
    semester: 3,
    academicYear: '2024-25',
    description: ''
  });
  const [pdfFile, setPdfFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const loadAll = async () => {
    try {
      setLoading(true);
      const [stRes, bRes, sRes, rRes, uRes] = await Promise.all([
        api.getAdminStats(),
        api.getBranches(),
        api.getSubjects(),
        api.getResources(),
        api.getAdminUsers()
      ]);
      setStats(stRes.stats);
      setBranches(bRes.branches || []);
      setSubjects(sRes.subjects || []);
      setResources(rRes.resources || []);
      setUsersList(uRes.users || []);

      if (bRes.branches && bRes.branches.length > 0 && !newSubject.branchId) {
        setNewSubject(prev => ({ ...prev, branchId: String(bRes.branches[0].id) }));
      }
      if (sRes.subjects && sRes.subjects.length > 0 && !newResource.subjectId) {
        setNewResource(prev => ({ 
          ...prev, 
          subjectId: String(sRes.subjects[0].id),
          semester: sRes.subjects[0].semester
        }));
      }
    } catch (err) {
      console.error('Failed to load admin data:', err);
      setMsg({ type: 'error', text: err.message || 'Failed to load admin records.' });
    } finally {
      setLoading(false);
    }
  };

  const loadTable = async (tableName) => {
    try {
      setLoadingTable(true);
      const res = await api.getAdminTable(tableName);
      setTableData({ columns: res.columns || [], rows: res.rows || [] });
    } catch (err) {
      setMsg({ type: 'error', text: err.message || `Failed to load table ${tableName}.` });
    } finally {
      setLoadingTable(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto my-20 p-8 bg-white border border-red-200 rounded-2xl text-center space-y-4">
        <ShieldAlert className="w-12 h-12 text-red-600 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900">Administrator Access Required</h2>
        <p className="text-xs text-slate-500">
          This portal manages CAS academic curriculum, branches, subjects, and examination papers. Please sign in with an administrator account.
        </p>
      </div>
    );
  }

  // Branch Handlers
  const handleCreateBranch = async (e) => {
    e.preventDefault();
    try {
      await api.createBranch(newBranch);
      setMsg({ type: 'success', text: `Branch ${newBranch.code} created successfully.` });
      setNewBranch({ name: '', code: '', degree: 'B.Tech', totalSemesters: 8 });
      loadAll();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const handleDeleteBranch = async (id, name) => {
    if (!window.confirm(`Delete branch "${name}"? This will delete all mapped subjects and materials.`)) return;
    try {
      await api.deleteBranch(id);
      setMsg({ type: 'success', text: 'Branch deleted.' });
      loadAll();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  // Subject Handlers
  const handleCreateSubject = async (e) => {
    e.preventDefault();
    try {
      await api.createSubject(newSubject);
      setMsg({ type: 'success', text: `Subject ${newSubject.code} and 5 units initialized.` });
      setNewSubject(prev => ({ ...prev, code: '', name: '', description: '', syllabusOverview: '' }));
      loadAll();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const handleDeleteSubject = async (id, code) => {
    if (!window.confirm(`Delete subject ${code} and all associated units/papers?`)) return;
    try {
      await api.deleteSubject(id);
      setMsg({ type: 'success', text: `Subject ${code} deleted.` });
      loadAll();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  // Resource Handlers
  const handleCreateResource = async (e) => {
    e.preventDefault();
    if (!pdfFile) {
      setMsg({ type: 'error', text: 'Please select a PDF file to upload.' });
      return;
    }

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append('title', newResource.title);
      formData.append('type', newResource.type);
      formData.append('subjectId', newResource.subjectId);
      if (newResource.unitId) formData.append('unitId', newResource.unitId);
      formData.append('semester', String(newResource.semester));
      formData.append('academicYear', newResource.academicYear);
      formData.append('description', newResource.description);
      formData.append('file', pdfFile);

      await api.createResource(formData);
      setMsg({ type: 'success', text: `PDF uploaded and published: "${newResource.title}".` });
      setNewResource(prev => ({ ...prev, title: '', description: '' }));
      setPdfFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      loadAll();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteResource = async (id, title) => {
    if (!window.confirm(`Delete resource "${title}"?`)) return;
    try {
      await api.deleteResource(id);
      setMsg({ type: 'success', text: 'Resource removed.' });
      loadAll();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Admin Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-black uppercase tracking-wider text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded border border-amber-300">
              CAS Curriculum Administration Portal
            </span>
            <span className="text-xs text-slate-400">•</span>
            <span className="text-xs text-slate-500">Live Academic Architecture</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight font-heading">
            Curriculum & Resource Management
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage branches, subjects, codes, syllabus details, Minor 1 & 2 exam papers, and unit notes without manual DB interventions.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={loadAll}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 shadow-xs"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Data
          </button>
          <CasBadge size="sm" />
        </div>
      </div>

      {/* Notification Toast */}
      {msg.text && (
        <div className={`p-3.5 rounded-xl text-xs font-medium flex items-center justify-between gap-2 ${
          msg.type === 'error' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
        }`}>
          <div className="flex items-center gap-2">
            {msg.type === 'error' ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
            <span>{msg.text}</span>
          </div>
          <button onClick={() => setMsg({ type: '', text: '' })} className="font-bold underline text-xs">
            Dismiss
          </button>
        </div>
      )}

      {/* Nav Pills */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto text-xs">
        <button
          onClick={() => setActiveSection('overview')}
          className={`px-4 py-2 rounded-xl font-bold transition-all shrink-0 ${
            activeSection === 'overview' ? 'bg-cas-950 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Analytics & Metrics
        </button>
        <button
          onClick={() => setActiveSection('resources')}
          className={`px-4 py-2 rounded-xl font-bold transition-all shrink-0 ${
            activeSection === 'resources' ? 'bg-cas-950 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Manage Papers & Notes ({resources.length})
        </button>
        <button
          onClick={() => setActiveSection('subjects')}
          className={`px-4 py-2 rounded-xl font-bold transition-all shrink-0 ${
            activeSection === 'subjects' ? 'bg-cas-950 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Subjects & Syllabus ({subjects.length})
        </button>
        <button
          onClick={() => setActiveSection('branches')}
          className={`px-4 py-2 rounded-xl font-bold transition-all shrink-0 ${
            activeSection === 'branches' ? 'bg-cas-950 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          CAS Departments / Branches ({branches.length})
        </button>
        <button
          onClick={() => setActiveSection('users')}
          className={`px-4 py-2 rounded-xl font-bold transition-all shrink-0 ${
            activeSection === 'users' ? 'bg-cas-950 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Enrolled Students ({usersList.length})
        </button>
        <button
          onClick={() => {
            setActiveSection('database');
            loadTable(selectedTable);
          }}
          className={`px-4 py-2 rounded-xl font-bold transition-all shrink-0 flex items-center gap-1.5 ${
            activeSection === 'database' ? 'bg-cas-950 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          MySQL Tables
        </button>
      </div>

      {/* Section 1: Overview & Statistics */}
      {activeSection === 'overview' && stats && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-xs font-bold uppercase text-slate-500">Enrolled Students</span>
              <p className="text-3xl font-black text-slate-900 mt-1">{stats.totalStudents}</p>
              <p className="text-[11px] text-slate-400">CAS registered students</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-xs font-bold uppercase text-cas-700">CAS Branches</span>
              <p className="text-3xl font-black text-cas-900 mt-1">{stats.totalBranches}</p>
              <p className="text-[11px] text-slate-400">Active engineering & M.Tech</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-xs font-bold uppercase text-amber-600">Curriculum Subjects</span>
              <p className="text-3xl font-black text-amber-600 mt-1">{stats.totalSubjects}</p>
              <p className="text-[11px] text-slate-400">Across semesters 1–8</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-xs font-bold uppercase text-emerald-600">Total Materials</span>
              <p className="text-3xl font-black text-emerald-600 mt-1">{stats.totalResources}</p>
              <p className="text-[11px] text-slate-400">PYQs, Minors & Unit Notes</p>
            </div>
          </div>

          {/* Breakdown by resource category */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-slate-900 font-heading">
              Repository Breakdown by Academic Resource Type
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200">
                <span className="block text-xs font-bold uppercase text-amber-900">Minor 1 Tests</span>
                <span className="text-2xl font-black text-amber-950 mt-1 block">{stats.resourcesByType.minor_1}</span>
                <span className="text-[10px] text-amber-800">Class test papers</span>
              </div>
              <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200">
                <span className="block text-xs font-bold uppercase text-indigo-900">Minor 2 Tests</span>
                <span className="text-2xl font-black text-indigo-950 mt-1 block">{stats.resourcesByType.minor_2}</span>
                <span className="text-[10px] text-indigo-800">Class test papers</span>
              </div>
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200">
                <span className="block text-xs font-bold uppercase text-rose-900">End-Sem Exams</span>
                <span className="text-2xl font-black text-rose-950 mt-1 block">{stats.resourcesByType.semester_exam}</span>
                <span className="text-[10px] text-rose-800">AKTU University PYQs</span>
              </div>
              <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200">
                <span className="block text-xs font-bold uppercase text-blue-900">Unit Notes</span>
                <span className="text-2xl font-black text-blue-950 mt-1 block">{stats.resourcesByType.unit_note}</span>
                <span className="text-[10px] text-blue-800">Units 1–5 handwritten</span>
              </div>
              <div className="p-3.5 rounded-xl bg-teal-50 border border-teal-200">
                <span className="block text-xs font-bold uppercase text-teal-900">Syllabus Outlines</span>
                <span className="text-2xl font-black text-teal-950 mt-1 block">{stats.resourcesByType.syllabus}</span>
                <span className="text-[10px] text-teal-800">Official CAS guides</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Section 2: Manage Academic Resources */}
      {activeSection === 'resources' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Add Resource Form */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
              <Plus className="w-4 h-4 text-emerald-600" />
              <span>Publish New Exam Paper or Study Note</span>
            </h3>

            <form onSubmit={handleCreateResource} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Title */}
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                    Resource Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CAS Minor 1 Exam Paper 2024 - Data Structures"
                    value={newResource.title}
                    onChange={(e) => setNewResource({ ...newResource, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-cas-100 outline-hidden"
                  />
                </div>

                {/* Resource Type */}
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                    Resource Category *
                  </label>
                  <select
                    value={newResource.type}
                    onChange={(e) => setNewResource({ ...newResource, type: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white focus:ring-2 focus:ring-cas-100 outline-hidden"
                  >
                    <option value="minor_1">Minor 1 Exam Paper</option>
                    <option value="minor_2">Minor 2 Exam Paper</option>
                    <option value="semester_exam">End Semester University PYQ</option>
                    <option value="unit_note">Unit-Wise Study Note</option>
                    <option value="subject_note">Complete Subject Note</option>
                    <option value="syllabus">CAS Syllabus Document</option>
                    <option value="reference_book">Reference Book / PDF</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Subject Selection */}
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                    Mapped Subject *
                  </label>
                  <select
                    value={newResource.subjectId}
                    onChange={(e) => {
                      const s = subjects.find(sub => sub.id === Number(e.target.value));
                      setNewResource({ 
                        ...newResource, 
                        subjectId: e.target.value,
                        semester: s ? s.semester : newResource.semester
                      });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white focus:ring-2 focus:ring-cas-100 outline-hidden"
                  >
                    {subjects.map(s => (
                      <option key={s.id} value={s.id}>
                        [{s.branch_code}] {s.code} - {s.name} (Sem {s.semester})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Academic Year */}
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                    Academic Year
                  </label>
                  <input
                    type="text"
                    placeholder="2024-25"
                    value={newResource.academicYear}
                    onChange={(e) => setNewResource({ ...newResource, academicYear: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs outline-hidden"
                  />
                </div>
              </div>

              {/* PDF File Upload */}
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  Upload PDF Document * (Max 25 MB)
                </label>
                <label className="flex flex-col sm:flex-row items-center justify-between gap-3 w-full px-4 py-3 rounded-xl border-2 border-dashed border-slate-300 hover:border-cas-500 bg-slate-50/70 hover:bg-cas-50/30 cursor-pointer transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-cas-100 text-cas-800">
                      <Upload className="w-4 h-4" />
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-bold text-slate-800">
                        {pdfFile ? pdfFile.name : 'Choose a PDF file from your computer'}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {pdfFile
                          ? `PDF selected • ${(pdfFile.size / (1024 * 1024) >= 1 ? `${(pdfFile.size / (1024 * 1024)).toFixed(2)} MB` : `${Math.max(1, Math.round(pdfFile.size / 1024))} KB`)}`
                          : 'Supports Minor 1, Minor 2, End-Sem PYQs, Notes & Syllabus (.pdf)'}
                      </p>
                    </div>
                  </div>
                  <span className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-white border border-slate-300 text-slate-700 shrink-0">
                    {pdfFile ? 'Change PDF' : 'Browse PDF'}
                  </span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/pdf,.pdf"
                    required
                    onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                    className="sr-only"
                  />
                </label>
              </div>

              {/* Description */}
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  Notes / Paper Description
                </label>
                <textarea
                  rows={2}
                  placeholder="Topics covered, exam instructions, marking scheme, etc."
                  value={newResource.description}
                  onChange={(e) => setNewResource({ ...newResource, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs outline-hidden"
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={uploading}
                className="px-5 py-2.5 rounded-xl font-bold text-xs bg-cas-950 text-white hover:bg-cas-900 disabled:opacity-60 transition-colors shadow-xs"
              >
                {uploading ? 'Uploading PDF...' : 'Upload PDF & Publish to CAS Hub'}
              </button>
            </form>
          </div>

          {/* Existing Resources Table */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="p-4 bg-slate-50 border-b border-slate-200 font-bold text-xs text-slate-700">
              Published Resources ({resources.length})
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-3">Title</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">Subject</th>
                    <th className="p-3">Year</th>
                    <th className="p-3">Downloads</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {resources.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/80">
                      <td className="p-3 font-semibold text-slate-900 max-w-[240px] truncate" title={r.title}>
                        {r.title}
                      </td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-100 text-slate-800">
                          {r.type}
                        </span>
                      </td>
                      <td className="p-3 font-medium text-cas-800">
                        {r.branch_code ? `[${r.branch_code}] ` : ''}{r.subject_code} (Sem {r.semester})
                      </td>
                      <td className="p-3">{r.academic_year || 'N/A'}</td>
                      <td className="p-3">{r.downloads_count || 0}</td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => handleDeleteResource(r.id, r.title)}
                          className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Section 3: Manage Subjects & Syllabus */}
      {activeSection === 'subjects' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Add Subject Form */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
              <Plus className="w-4 h-4 text-emerald-600" />
              <span>Add Real CAS Subject & Syllabus</span>
            </h3>

            <form onSubmit={handleCreateSubject} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                {/* Branch */}
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                    Branch / Department *
                  </label>
                  <select
                    value={newSubject.branchId}
                    onChange={(e) => setNewSubject({ ...newSubject, branchId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                  >
                    {branches.map(b => (
                      <option key={b.id} value={b.id}>{b.name} ({b.code})</option>
                    ))}
                  </select>
                </div>

                {/* Semester */}
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                    Semester *
                  </label>
                  <select
                    value={newSubject.semester}
                    onChange={(e) => setNewSubject({ ...newSubject, semester: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                      <option key={sem} value={sem}>Semester {sem}</option>
                    ))}
                  </select>
                </div>

                {/* Credits */}
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                    Credits
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="6"
                    value={newSubject.credits}
                    onChange={(e) => setNewSubject({ ...newSubject, credits: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Subject Code */}
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                    Subject Code (Official AKTU) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. KCS-701 or KCS-801"
                    value={newSubject.code}
                    onChange={(e) => setNewSubject({ ...newSubject, code: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>

                {/* Subject Name */}
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                    Subject Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Distributed Systems"
                    value={newSubject.name}
                    onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  Subject Description
                </label>
                <textarea
                  rows={2}
                  placeholder="Overview of topics and course objectives"
                  value={newSubject.description}
                  onChange={(e) => setNewSubject({ ...newSubject, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                ></textarea>
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl font-bold text-xs bg-cas-950 text-white hover:bg-cas-900 transition-colors shadow-xs"
              >
                Create Subject & Auto-Generate 5 Units
              </button>
            </form>
          </div>

          {/* Subjects Table */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="p-4 bg-slate-50 border-b border-slate-200 font-bold text-xs text-slate-700">
              Active CAS Subjects ({subjects.length})
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-3">Code</th>
                    <th className="p-3">Subject Name</th>
                    <th className="p-3">Branch</th>
                    <th className="p-3">Semester</th>
                    <th className="p-3">Resources</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {subjects.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/80">
                      <td className="p-3 font-bold text-cas-950">{s.code}</td>
                      <td className="p-3 font-semibold text-slate-800">{s.name}</td>
                      <td className="p-3">{s.branch_code}</td>
                      <td className="p-3 font-medium">Sem {s.semester}</td>
                      <td className="p-3">{s.total_resources || 0} files</td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => handleDeleteSubject(s.id, s.code)}
                          className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                          title="Delete Subject"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Section 4: Manage Branches */}
      {activeSection === 'branches' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Add Branch Form */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
              <Plus className="w-4 h-4 text-emerald-600" />
              <span>Add CAS Department / Branch</span>
            </h3>

            <form onSubmit={handleCreateBranch} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  Department Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Robotics & Automation"
                  value={newBranch.name}
                  onChange={(e) => setNewBranch({ ...newBranch, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  Branch Code *
                </label>
                <input
                  type="text"
                  required
                  placeholder="ROBOTICS"
                  value={newBranch.code}
                  onChange={(e) => setNewBranch({ ...newBranch, code: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs uppercase"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl font-bold text-xs bg-cas-950 text-white hover:bg-cas-900 transition-colors shadow-xs"
                >
                  Add Branch
                </button>
              </div>
            </form>
          </div>

          {/* Branches Table */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="p-4 bg-slate-50 border-b border-slate-200 font-bold text-xs text-slate-700">
              CAS Branches ({branches.length})
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-3">Code</th>
                    <th className="p-3">Department Name</th>
                    <th className="p-3">Degree</th>
                    <th className="p-3">Total Semesters</th>
                    <th className="p-3">Subjects</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {branches.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50/80">
                      <td className="p-3 font-bold text-cas-950">{b.code}</td>
                      <td className="p-3 font-semibold text-slate-900">{b.name}</td>
                      <td className="p-3">{b.degree}</td>
                      <td className="p-3">{b.total_semesters} Semesters</td>
                      <td className="p-3">{b.subject_count || 0}</td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => handleDeleteBranch(b.id, b.name)}
                          className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                          title="Delete Branch"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Section 5: Enrolled Students */}
      {activeSection === 'users' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs animate-in fade-in duration-300">
          <div className="p-4 bg-slate-50 border-b border-slate-200 font-bold text-xs text-slate-700">
            Registered CAS Students ({usersList.length})
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                <tr>
                  <th className="p-3">Full Name</th>
                  <th className="p-3">Personal Email</th>
                  <th className="p-3">College Email</th>
                  <th className="p-3">Branch</th>
                  <th className="p-3">Current Semester</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Registered At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {usersList.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/80">
                    <td className="p-3 font-bold text-slate-900">{u.full_name}</td>
                    <td className="p-3">{u.personal_email}</td>
                    <td className="p-3 text-gold-700 font-medium">{u.college_email || '—'}</td>
                    <td className="p-3 font-semibold text-cas-800">{u.branch_code || 'CAS'}</td>
                    <td className="p-3">Semester {u.current_semester}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        u.role === 'admin' ? 'bg-amber-100 text-amber-900' : 'bg-slate-100 text-slate-800'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3 text-slate-400">{new Date(u.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Section 6: Live MySQL Database Table Viewer */}
      {activeSection === 'database' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs space-y-0">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {['resources', 'subjects', 'units', 'branches', 'users', 'colleges', 'bookmarks'].map((tbl) => (
                <button
                  key={tbl}
                  type="button"
                  onClick={() => {
                    setSelectedTable(tbl);
                    loadTable(tbl);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-colors ${
                    selectedTable === tbl
                      ? 'bg-cas-950 text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {tbl}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => loadTable(selectedTable)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingTable ? 'animate-spin' : ''}`} />
              Refresh ({tableData.rows.length} rows)
            </button>
          </div>

          <div className="overflow-x-auto max-h-[540px]">
            {loadingTable ? (
              <div className="p-10 text-center text-xs text-slate-500">Loading MySQL table rows...</div>
            ) : tableData.rows.length === 0 ? (
              <div className="p-10 text-center text-xs text-slate-500">No rows in table "{selectedTable}".</div>
            ) : (
              <table className="w-full text-left text-xs text-slate-700 border-collapse">
                <thead className="bg-slate-100 text-slate-800 font-bold border-b border-slate-200 sticky top-0">
                  <tr>
                    {tableData.columns.map((col) => (
                      <th key={col} className="p-3 whitespace-nowrap border-r border-slate-200/60 last:border-r-0">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {tableData.rows.map((row, idx) => (
                    <tr key={row.id ?? idx} className="hover:bg-slate-50">
                      {tableData.columns.map((col) => (
                        <td
                          key={col}
                          className="p-3 whitespace-nowrap max-w-[260px] truncate border-r border-slate-100 last:border-r-0"
                          title={row[col] !== null && row[col] !== undefined ? String(row[col]) : ''}
                        >
                          {row[col] === null || row[col] === undefined ? '—' : String(row[col])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
