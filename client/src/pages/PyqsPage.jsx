import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import ResourceCard from '../components/ResourceCard';
import CasBadge from '../components/CasBadge';
import {
  FileText,
  Search,
  Filter,
  RotateCcw,
  Sparkles,
  Calendar,
  Layers
} from 'lucide-react';

export default function PyqsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialType = searchParams.get('type') || '';
  const initialSemester = searchParams.get('semester') || '';

  const [resources, setResources] = useState([]);
  const [branches, setBranches] = useState([]);
  const [selectedType, setSelectedType] = useState(initialType);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [selectedSemester, setSelectedSemester] = useState(initialSemester);
  const [selectedYear, setSelectedYear] = useState('');
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [bRes, rRes] = await Promise.all([
          api.getBranches(),
          api.getResources({
            type: selectedType || 'pyq', // 'pyq' covers minor_1, minor_2, and semester_exam
            branch_id: selectedBranch || undefined,
            semester: selectedSemester || undefined,
            academic_year: selectedYear || undefined,
            search: searchTerm || undefined
          })
        ]);
        setBranches(bRes.branches || []);
        setResources(rRes.resources || []);
      } catch (err) {
        console.error('Failed to load examination papers:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [selectedType, selectedBranch, selectedSemester, selectedYear, searchTerm]);

  const resetFilters = () => {
    setSelectedType('');
    setSelectedBranch('');
    setSelectedSemester('');
    setSelectedYear('');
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
              // Exam Repository
            </span>
            <span className="text-xs text-slate-300">•</span>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded border border-amber-200">
              Minor 1 • Minor 2 • End-Sem
            </span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight font-heading">
            Previous Year Question Papers (PYQs)
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Official Centre for Advanced Studies class test papers and AKTU semester university question papers.
          </p>
        </div>
        <CasBadge size="sm" />
      </div>

      {/* Type Toggle Pills: All PYQs, Minor 1, Minor 2, End-Sem */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setSelectedType('')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${selectedType === ''
            ? 'bg-cas-950 text-white shadow-xs'
            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
        >
          All Exam Papers (Minor 1, 2 & End-Sem)
        </button>
        <button
          onClick={() => setSelectedType('minor_1')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${selectedType === 'minor_1'
            ? 'bg-amber-600 text-white shadow-xs'
            : 'bg-amber-50 border border-amber-200 text-amber-900 hover:bg-amber-100'
            }`}
        >
          Minor 1 Examination Papers
        </button>
        <button
          onClick={() => setSelectedType('minor_2')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${selectedType === 'minor_2'
            ? 'bg-indigo-600 text-white shadow-xs'
            : 'bg-indigo-50 border border-indigo-200 text-indigo-900 hover:bg-indigo-100'
            }`}
        >
          Minor 2 Examination Papers
        </button>
        <button
          onClick={() => setSelectedType('semester_exam')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${selectedType === 'semester_exam'
            ? 'bg-rose-600 text-white shadow-xs'
            : 'bg-rose-50 border border-rose-200 text-rose-900 hover:bg-rose-100'
            }`}
        >
          End Semester University PYQs
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          {/* Search Term */}
          <div className="sm:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search paper by subject title or code (e.g. Data Structures, KCS-301)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-xs focus:border-cas-600 focus:ring-2 focus:ring-cas-100 outline-hidden"
            />
          </div>

          {/* Branch Dropdown */}
          <div className="sm:col-span-3">
            <select
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:border-cas-600 focus:ring-2 focus:ring-cas-100 outline-hidden bg-white"
            >
              <option value="">All CAS Branches</option>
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

          {/* Academic Year */}
          <div className="sm:col-span-1">
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full px-2 py-2 rounded-xl border border-slate-300 text-xs focus:border-cas-600 focus:ring-2 focus:ring-cas-100 outline-hidden bg-white"
            >
              <option value="">Year</option>
              <option value="2024-25">2024-25</option>
              <option value="2023-24">2023-24</option>
              <option value="2022-23">2022-23</option>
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
      </div>

      {/* Resources Grid */}
      {loading ? (
        <div className="py-20 text-center text-slate-500 text-sm">
          Loading CAS examination papers...
        </div>
      ) : resources.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <FileText className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No question papers match the selected criteria.</h3>
          <p className="text-xs text-slate-500">
            Admins can upload Minor 1, Minor 2, and semester question papers through the Admin Dashboard.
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
            Showing <strong>{resources.length}</strong> examination papers
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {resources.map((resource) => (
              <ResourceCard key={resource.id} resource={resource} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
