import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import gsap from 'gsap';
import { api } from '../api';
import ResourceCard from '../components/ResourceCard';
import CasBadge from '../components/CasBadge';
import {
  Layers,
  Search,
  RotateCcw,
  BookOpen,
  Sparkles
} from 'lucide-react';

export default function NotesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialUnit = searchParams.get('unit') || '';
  const initialSemester = searchParams.get('semester') || '';

  const [resources, setResources] = useState([]);
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [selectedSemester, setSelectedSemester] = useState(initialSemester);
  const [selectedUnit, setSelectedUnit] = useState(initialUnit);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  const gridRef = useRef(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [bRes, rRes] = await Promise.all([
          api.getBranches(),
          api.getResources({
            type: 'notes', // covers unit_note and subject_note
            branch_id: selectedBranch || undefined,
            semester: selectedSemester || undefined,
            search: searchTerm || undefined
          })
        ]);
        setBranches(bRes.branches || []);

        let filtered = rRes.resources || [];
        if (selectedUnit) {
          filtered = filtered.filter(r => r.unit_number === Number(selectedUnit));
        }
        setResources(filtered);
      } catch (err) {
        console.error('Failed to load notes:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [selectedBranch, selectedSemester, selectedUnit, searchTerm]);

  // GSAP animation for notes grid - slow, smooth, elegant fade
  useEffect(() => {
    if (!gridRef.current || resources.length === 0) return;
    const cards = gridRef.current.querySelectorAll('.gsap-note-card');
    if (cards.length > 0) {
      gsap.fromTo(
        cards,
        { opacity: 0 },
        { opacity: 1, duration: 1.1, stagger: 0.08, ease: 'power2.out', clearProps: 'all' }
      );
    }
  }, [resources]);

  const resetFilters = () => {
    setSelectedBranch('');
    setSelectedSemester('');
    setSelectedUnit('');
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
              // Study Notes
            </span>
            <span className="text-xs text-slate-300">•</span>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded border border-blue-200">
              Unit-Wise Summaries (Units 1–5)
            </span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight font-heading">
            Subject & Unit-Wise Study Notes
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            High-scoring revision notes, lecture handouts, and unit topic breakdowns strictly mapped to CAS curriculum.
          </p>
        </div>
        <CasBadge size="sm" />
      </div>

      {/* Unit Selector Pills (1 to 5) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        <span className="font-bold uppercase tracking-wider text-slate-400 mr-2 shrink-0">
          Filter Unit:
        </span>
        <button
          onClick={() => setSelectedUnit('')}
          className={`px-3.5 py-1.5 rounded-xl font-bold transition-all shrink-0 ${selectedUnit === ''
            ? 'bg-cas-950 text-white shadow-xs'
            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
        >
          All Units
        </button>
        {[1, 2, 3, 4, 5].map((u) => (
          <button
            key={u}
            onClick={() => setSelectedUnit(String(u))}
            className={`px-3.5 py-1.5 rounded-xl font-bold transition-all shrink-0 ${selectedUnit === String(u)
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-blue-50 border border-blue-200 text-blue-900 hover:bg-blue-100'
              }`}
          >
            Unit {u} Notes
          </button>
        ))}
      </div>

      {/* Search & Branch Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search notes by subject name, code, or topic (e.g. Arrays, Trees, Paging)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-xs focus:border-cas-600 focus:ring-2 focus:ring-cas-100 outline-hidden"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:border-cas-600 focus:ring-2 focus:ring-cas-100 outline-hidden bg-white"
            >
              <option value="">All CAS Departments</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.code})
                </option>
              ))}
            </select>
          </div>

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

      {/* Notes Grid */}
      {loading ? (
        <div className="py-20 text-center text-slate-500 text-sm">
          Loading unit-wise study notes...
        </div>
      ) : resources.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <Layers className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No notes found for this filter combination.</h3>
          <p className="text-xs text-slate-500">
            Admins and faculty can upload unit-specific PDF notes directly via the Admin Portal.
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
            Showing <strong>{resources.length}</strong> study notes
          </div>
          <div ref={gridRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {resources.map((resource) => (
              <div key={resource.id} className="gsap-note-card">
                <ResourceCard resource={resource} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
