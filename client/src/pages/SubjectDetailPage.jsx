import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';
import ResourceCard from '../components/ResourceCard';
import CasBadge from '../components/CasBadge';
import FuturisticGridBg from '../components/ui/FuturisticGridBg';
import { useFlipFilter } from '../hooks/useFlipFilter';
import {
  BookOpen,
  ArrowLeft,
  Layers,
  FileText,
  Sparkles,
  Download,
  CheckCircle2,
  Clock,
  ShieldCheck,
  ExternalLink
} from 'lucide-react';

export default function SubjectDetailPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'minor_1', 'minor_2', 'semester_exam', 'notes', 'syllabus'

  const resourceGridRef = useRef(null);

  useEffect(() => {
    async function loadSubject() {
      try {
        const res = await api.getSubjectById(id);
        setData(res);
      } catch (err) {
        setError(err.message || 'Failed to load subject details.');
      } finally {
        setLoading(false);
      }
    }
    loadSubject();
  }, [id]);

  const allSubjectResources = data?.resources?.all || [];
  useFlipFilter(resourceGridRef, activeTab, allSubjectResources.length);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-slate-500 text-sm">
        Loading CAS subject curriculum & materials...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-md mx-auto my-20 p-8 bg-white border border-red-200 rounded-2xl text-center space-y-4">
        <p className="text-red-600 text-sm font-semibold">{error || 'Subject not found.'}</p>
        <Link to="/subjects" className="inline-block px-4 py-2 rounded-xl text-xs font-bold bg-cas-950 text-white">
          Return to Subjects Index
        </Link>
      </div>
    );
  }

  const { subject, units, resources } = data;

  const matchesTab = (res) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'notes') return res.type === 'unit_note' || res.type === 'subject_note';
    return res.type === activeTab;
  };

  const displayedResources = allSubjectResources.filter(matchesTab);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back Link */}
      <div>
        <Link
          to="/subjects"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-cas-900 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Subject Index
        </Link>
      </div>

      {/* Subject Header Banner */}
      <div className="bg-gradient-to-r from-[#041426] via-cas-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-sky-400/20 relative overflow-hidden">
        <FuturisticGridBg className="text-sky-300 opacity-50" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-md text-xs font-black tracking-wider bg-gold-400 text-cas-950">
                {subject.code}
              </span>
              <span className="text-xs font-bold text-slate-300 bg-cas-800 px-2.5 py-1 rounded-md">
                Semester {subject.semester}
              </span>
              <span className="text-xs font-semibold text-gold-300 bg-cas-900/90 border border-cas-700 px-2.5 py-1 rounded-md">
                {subject.branch_name} ({subject.branch_code})
              </span>
              {subject.credits && (
                <span className="text-xs text-slate-400 bg-cas-800/60 px-2 py-1 rounded-md">
                  {subject.credits} Credits
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight font-heading leading-tight">
              {subject.name}
            </h1>

            {subject.description && (
              <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
                {subject.description}
              </p>
            )}

            <div className="pt-2 flex items-center gap-4 text-xs text-slate-400">
              <span className="flex items-center gap-1 text-gold-400">
                <ShieldCheck className="w-4 h-4" /> Centre for Advanced Studies (CAS), AKTU
              </span>
              <span>•</span>
              <span>{units.length} Prescribed Units</span>
              <span>•</span>
              <span>{(resources.all || []).length} Mapped Materials</span>
            </div>
          </div>

          <div className="shrink-0 bg-cas-900/80 p-4 rounded-2xl border border-cas-800 text-center space-y-2">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Exams & Papers</span>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-cas-950/80 p-2 rounded-lg border border-cas-800">
                <span className="block text-xs font-bold text-amber-400">{resources.minor_1.length}</span>
                <span className="text-[10px] text-slate-400">Minor 1</span>
              </div>
              <div className="bg-cas-950/80 p-2 rounded-lg border border-cas-800">
                <span className="block text-xs font-bold text-indigo-400">{resources.minor_2.length}</span>
                <span className="text-[10px] text-slate-400">Minor 2</span>
              </div>
              <div className="bg-cas-950/80 p-2 rounded-lg border border-cas-800">
                <span className="block text-xs font-bold text-rose-400">{resources.semester_exam.length}</span>
                <span className="text-[10px] text-slate-400">End-Sem</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Curriculum Units Grid (Units 1 to 5) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 font-heading flex items-center gap-2">
            <Layers className="w-5 h-5 text-cas-700" />
            <span>Prescribed Syllabus Units (1 to 5)</span>
          </h2>
          <span className="text-xs text-slate-500 font-medium">Mapped to AKTU CAS Curriculum</span>
        </div>

        {units.length === 0 ? (
          <p className="text-xs text-slate-500 italic">No units configured yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {units.map((u) => (
              <div
                key={u.id}
                className="gsap-unit-card p-4 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-cas-300 hover:shadow-xs transition-all space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black px-2 py-0.5 rounded bg-cas-950 text-gold-400">
                    Unit {u.unit_number}
                  </span>
                  <span className="text-[11px] text-slate-500 font-medium">
                    {u.resource_count || 0} Notes / PYQ
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 leading-snug">{u.title}</h3>
                {u.topics && (
                  <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed">
                    {u.topics}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tabs for Resources: Minor 1, Minor 2, End-Sem, Notes, Syllabus */}
      <div className="space-y-4">
        <div className="overflow-x-auto pb-1">
          <div className="inline-flex items-center gap-1.5 bg-slate-100/90 p-1.5 rounded-2xl border border-slate-200/80">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === 'all'
                ? 'bg-cas-950 text-white shadow-xs'
                : 'text-slate-600 hover:text-cas-950 hover:bg-slate-100'
                }`}
            >
              All Resources ({resources.all.length})
            </button>
            <button
              onClick={() => setActiveTab('minor_1')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === 'minor_1'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'text-amber-800 bg-amber-50 hover:bg-amber-100'
                }`}
            >
              Minor 1 Papers ({resources.minor_1.length})
            </button>
            <button
              onClick={() => setActiveTab('minor_2')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === 'minor_2'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-indigo-800 bg-indigo-50 hover:bg-indigo-100'
                }`}
            >
              Minor 2 Papers ({resources.minor_2.length})
            </button>
            <button
              onClick={() => setActiveTab('semester_exam')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === 'semester_exam'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'text-rose-800 bg-rose-50 hover:bg-rose-100'
                }`}
            >
              End-Sem University PYQs ({resources.semester_exam.length})
            </button>
            <button
              onClick={() => setActiveTab('notes')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === 'notes'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-blue-800 bg-blue-50 hover:bg-blue-100'
                }`}
            >
              Notes ({(resources.unit_notes?.length || 0) + (resources.subject_notes?.length || 0)})
            </button>
            <button
              onClick={() => setActiveTab('syllabus')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === 'syllabus'
                ? 'bg-teal-600 text-white shadow-xs'
                : 'text-teal-800 bg-teal-50 hover:bg-teal-100'
                }`}
            >
              Syllabus Outline ({resources.syllabus.length})
            </button>
          </div>
        </div>

        {/* Resource Cards Flexbox Grid */}
        {displayedResources.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-2">
            <FileText className="w-8 h-8 text-slate-300 mx-auto" />
            <h4 className="text-sm font-bold text-slate-800">No resources available in this category yet.</h4>
            <p className="text-xs text-slate-500">
              The curriculum administrator can upload Minor 1, Minor 2, and semester question papers via the Admin Portal.
            </p>
          </div>
        )}

        <div ref={resourceGridRef} className="flip-container -mx-2.5">
          {allSubjectResources.map((res) => (
            <div
              key={res.id}
              data-flip-match={matchesTab(res) ? 'true' : 'false'}
              className="flip-item w-full md:w-1/2 lg:w-1/3 px-2.5 mb-5"
            >
              <ResourceCard resource={res} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
