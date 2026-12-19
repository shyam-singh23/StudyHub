import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import SubjectCard from '../components/SubjectCard';
import CasBadge from '../components/CasBadge';
import { 
  BookOpen, 
  Search, 
  Filter, 
  RotateCcw,
  GraduationCap
} from 'lucide-react';

export default function SubjectsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSemester = searchParams.get('semester') || '';
  const initialBranch = searchParams.get('branch_id') || '';

  const [subjects, setSubjects] = useState([]);
  const [branches, setBranches] = useState([]);
  const [selectedSemester, setSelectedSemester] = useState(initialSemester);
  const [selectedBranch, setSelectedBranch] = useState(initialBranch);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [bRes, sRes] = await Promise.all([
          api.getBranches(),
          api.getSubjects({
            semester: selectedSemester || undefined,
            branch_id: selectedBranch || undefined,
            search: searchTerm || undefined
          })
        ]);
        setBranches(bRes.branches || []);
        setSubjects(sRes.subjects || []);
      } catch (err) {
        console.error('Failed to load subjects:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [selectedSemester, selectedBranch, searchTerm]);

  const resetFilters = () => {
    setSelectedSemester('');
    setSelectedBranch('');
    setSearchTerm('');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-cas-600">
              // Course Catalog
            </span>
            <span className="text-xs text-slate-300">•</span>
            <span className="text-xs font-bold uppercase tracking-wider text-gold-700 bg-gold-50 px-2 py-0.5 rounded border border-gold-200">
              CAS Academic Structure
            </span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight font-heading">
            Subjects & Course Catalog
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Explore semester-wise CAS courses with mapped Minor 1, Minor 2 papers, end-sem PYQs, and unit notes.
          </p>
        </div>
        <CasBadge size="sm" />
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          {/* Search Term */}
          <div className="sm:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search by subject code (e.g. KCS-301) or title..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-xs focus:border-cas-600 focus:ring-2 focus:ring-cas-100 outline-hidden"
            />
          </div>

          {/* Branch Dropdown */}
          <div className="sm:col-span-4">
            <select
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:border-cas-600 focus:ring-2 focus:ring-cas-100 outline-hidden bg-white"
            >
              <option value="">All CAS Departments / Branches</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.code})
                </option>
              ))}
            </select>
          </div>

          {/* Semester Dropdown */}
          <div className="sm:col-span-2">
            <select
              value={selectedSemester}
              onChange={(e) => setSelectedSemester(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:border-cas-600 focus:ring-2 focus:ring-cas-100 outline-hidden bg-white"
            >
              <option value="">All Semesters</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                <option key={sem} value={sem}>
                  Semester {sem}
                </option>
              ))}
            </select>
          </div>

          {/* Reset Button */}
          <div className="sm:col-span-1 flex items-center">
            <button
              onClick={resetFilters}
              title="Reset Filters"
              className="w-full flex items-center justify-center p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-slate-800 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quick Semester Badges */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-slate-100 text-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-2 shrink-0">
            Quick Sem:
          </span>
          <button
            onClick={() => setSelectedSemester('')}
            className={`px-3 py-1 rounded-lg font-bold text-xs shrink-0 transition-all ${selectedSemester === ''
              ? 'bg-cas-950 text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
          >
            All
          </button>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
            <button
              key={sem}
              onClick={() => setSelectedSemester(String(sem))}
              className={`px-3 py-1 rounded-lg font-bold text-xs shrink-0 transition-all ${selectedSemester === String(sem)
                ? 'bg-cas-950 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
            >
              Sem {sem}
            </button>
          ))}
        </div>
      </div>

      {/* Subject Grid */}
      {loading ? (
        <div className="py-20 text-center text-slate-500 text-sm">
          Loading subjects and syllabus index...
        </div>
      ) : subjects.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No subjects match the selected filters.</h3>
          <p className="text-xs text-slate-500">
            Try choosing a different branch or semester, or reset your search query.
          </p>
          <button
            onClick={resetFilters}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-cas-950 text-white hover:bg-cas-900"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div>
          <div className="text-xs font-semibold text-slate-500 mb-3">
            Showing <strong>{subjects.length}</strong> CAS subjects
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {subjects.map((subject) => (
              <SubjectCard key={subject.id} subject={subject} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
