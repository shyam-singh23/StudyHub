import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
import CasBadge from '../components/CasBadge';
import ResourceCard from '../components/ResourceCard';
import SubjectCard from '../components/SubjectCard';
import SpotlightCard from '../components/ui/SpotlightCard';
import FuturisticGridBg from '../components/ui/FuturisticGridBg';
import {
  Compass,
  BookOpen,
  FileText,
  Bookmark,
  Layers,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  Calendar,
  Building2,
  Mail,
  User,
  ArrowRight
} from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const showWelcome = searchParams.get('welcome') === 'true';

  const [semesterSubjects, setSemesterSubjects] = useState([]);
  const [semesterResources, setSemesterResources] = useState([]);
  const [bookmarkedResources, setBookmarkedResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'subjects', 'pyqs', 'saved'

  useEffect(() => {
    async function loadDashboardData() {
      if (!user) return;
      try {
        const filterParams = {
          college_id: user.college_id,
          course: user.course,
          branch_id: user.branch_id,
          semester: user.current_semester
        };
        const [subjRes, resRes, bookRes] = await Promise.all([
          api.getSubjects(filterParams),
          api.getResources(filterParams),
          api.getBookmarkedResources().catch(() => ({ resources: [] }))
        ]);

        setSemesterSubjects(subjRes.subjects || []);
        setSemesterResources(resRes.resources || []);
        setBookmarkedResources(bookRes.resources || []);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboardData();
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-md mx-auto my-20 p-8 bg-white border border-slate-200 rounded-2xl text-center space-y-4">
        <Compass className="w-12 h-12 text-cas-900 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900">Student Sign In Required</h2>
        <p className="text-sm text-slate-500">Please sign in to access your personalized CAS student dashboard.</p>
        <Link
          to="/login"
          className="inline-block px-5 py-2.5 rounded-xl font-bold text-sm bg-cas-950 text-white"
        >
          Sign In Now
        </Link>
      </div>
    );
  }

  // Filter Minor 1 & Minor 2 papers, End-Sem, Notes, Syllabus
  const minor1Papers = semesterResources.filter(r => r.type === 'minor_1');
  const minor2Papers = semesterResources.filter(r => r.type === 'minor_2');
  const semPyqs = semesterResources.filter(r => r.type === 'semester_exam');
  const unitNotes = semesterResources.filter(r => r.type === 'unit_note' || r.type === 'subject_note');
  const syllabusMaterials = semesterResources.filter(r => r.type === 'syllabus' || r.type === 'reference_book');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner on New Registration */}
      {showWelcome && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3 text-emerald-900">
          <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
          <div>
            <h4 className="text-sm font-bold">Welcome to StudyHub, {user.full_name}!</h4>
            <p className="text-xs text-emerald-700">
              Your profile is verified for <strong>Centre for Advanced Studies (CAS), AKTU Lucknow</strong>. Here are your semester resources.
            </p>
          </div>
        </div>
      )}

      {/* Student Profile Card with CAS Branding */}
      <div className="bg-gradient-to-r from-[#041426] via-cas-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-sky-400/20 relative overflow-hidden">
        <FuturisticGridBg className="text-sky-300 opacity-50" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            {user.profile_picture ? (
              <img
                src={user.profile_picture}
                alt={user.full_name}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-2xl object-cover shadow-lg ring-2 ring-gold-400/70 shrink-0"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-gold-400 to-amber-600 text-cas-950 font-black text-2xl flex items-center justify-center shadow-lg shrink-0">
                {user.full_name.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs uppercase font-extrabold tracking-wider px-2 py-0.5 rounded bg-gold-400/20 text-gold-300 border border-gold-400/30">
                  {user.role === 'admin' ? 'Administrator' : 'CAS Student'}
                </span>
                <span className="text-xs text-slate-200 font-semibold">
                  {user.course || 'B.Tech'} • {user.branch_code || 'CAS'}
                </span>
                {user.admission_year && (
                  <span className="text-[11px] text-sky-300 bg-sky-500/15 border border-sky-400/25 px-2 py-0.5 rounded">
                    Batch {user.admission_year}
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-heading">
                {user.full_name}
              </h1>
              <p className="text-xs text-slate-300 flex items-center gap-2 flex-wrap">
                <span className="flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  {user.personal_email}
                </span>
                {user.college_email && (
                  <>
                    <span className="text-slate-500">•</span>
                    <span className="text-gold-300">{user.college_email}</span>
                  </>
                )}
              </p>
            </div>
          </div>

          {/* Academic Placement Box */}
          <div className="flex items-center gap-3 bg-cas-900/80 border border-cas-800 p-4 rounded-2xl shrink-0">
            <div className="text-right">
              <p className="text-[10px] uppercase font-bold text-slate-400">Fixed College</p>
              <p className="text-sm font-bold text-white">Centre for Advanced Studies</p>
              <p className="text-xs text-gold-400 font-semibold">AKTU, Lucknow</p>
            </div>
            <div className="w-px h-10 bg-cas-800"></div>
            <div className="text-center px-2">
              <p className="text-[10px] uppercase font-bold text-slate-400">Current</p>
              <p className="text-2xl font-black text-gold-400">Sem {user.current_semester}</p>
            </div>
          </div>
        </div>

        {/* Tagline */}
        <div className="mt-6 pt-4 border-t border-cas-800/80 flex items-center justify-between text-xs text-slate-400">
          <span className="italic text-gold-200">"Your Campus. Your Resources. Your Success."</span>
          <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
            <ShieldCheck className="w-4 h-4" /> CAS Academic Structure Synchronized
          </span>
        </div>
      </div>

      {/* Dashboard Segmented Navigation Tabs */}
      <div className="inline-flex flex-wrap items-center gap-1.5 bg-slate-100/90 p-1.5 rounded-2xl border border-slate-200/80">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'overview'
            ? 'bg-cas-950 text-white shadow-sm'
            : 'text-slate-600 hover:text-cas-950 hover:bg-white/70'
            }`}
        >
          My Semester Overview (Sem {user.current_semester})
        </button>
        <button
          onClick={() => setActiveTab('subjects')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'subjects'
            ? 'bg-cas-950 text-white shadow-sm'
            : 'text-slate-600 hover:text-cas-950 hover:bg-white/70'
            }`}
        >
          Enrolled Subjects ({semesterSubjects.length})
        </button>
        <button
          onClick={() => setActiveTab('pyqs')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'pyqs'
            ? 'bg-cas-950 text-white shadow-sm'
            : 'text-slate-600 hover:text-cas-950 hover:bg-white/70'
            }`}
        >
          Notes, PYQs & Syllabus ({semesterResources.length})
        </button>
        <button
          onClick={() => setActiveTab('saved')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'saved'
            ? 'bg-cas-950 text-white shadow-sm'
            : 'text-slate-600 hover:text-cas-950 hover:bg-white/70'
            }`}
        >
          Saved Bookmarks ({bookmarkedResources.length})
        </button>
      </div>

      {/* Tab Content: Overview */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <SpotlightCard spotlightColor="rgba(14, 140, 228, 0.14)" className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs">
              <div className="w-8 h-1 rounded-full bg-cas-700 mb-2.5" />
              <span className="text-xs font-bold uppercase text-slate-500">Subjects</span>
              <p className="text-2xl font-black text-slate-900 mt-1">{semesterSubjects.length}</p>
              <p className="text-[11px] text-slate-400">In Semester {user.current_semester}</p>
            </SpotlightCard>
            <SpotlightCard spotlightColor="rgba(245, 158, 11, 0.15)" className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs">
              <div className="w-8 h-1 rounded-full bg-amber-500 mb-2.5" />
              <span className="text-xs font-bold uppercase text-amber-600">Minor 1 & 2 Papers</span>
              <p className="text-2xl font-black text-amber-600 mt-1">{minor1Papers.length + minor2Papers.length}</p>
              <p className="text-[11px] text-slate-400">Class test question sets</p>
            </SpotlightCard>
            <SpotlightCard spotlightColor="rgba(244, 63, 94, 0.14)" className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs">
              <div className="w-8 h-1 rounded-full bg-rose-500 mb-2.5" />
              <span className="text-xs font-bold uppercase text-rose-600">End-Sem PYQs</span>
              <p className="text-2xl font-black text-rose-600 mt-1">{semPyqs.length}</p>
              <p className="text-[11px] text-slate-400">University final exams</p>
            </SpotlightCard>
            <SpotlightCard spotlightColor="rgba(14, 140, 228, 0.14)" className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs">
              <div className="w-8 h-1 rounded-full bg-blue-500 mb-2.5" />
              <span className="text-xs font-bold uppercase text-blue-600">Unit Notes</span>
              <p className="text-2xl font-black text-blue-600 mt-1">{unitNotes.length}</p>
              <p className="text-[11px] text-slate-400">High-scoring summaries</p>
            </SpotlightCard>
          </div>

          {/* Current Semester Subjects */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 font-heading">
                Semester {user.current_semester} Subjects ({user.branch_code || 'CAS'})
              </h3>
              <Link to={`/subjects?semester=${user.current_semester}`} className="text-xs font-bold text-cas-700 hover:text-cas-900 flex items-center gap-1">
                <span>View Full Syllabus</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {semesterSubjects.length === 0 ? (
              <div className="p-8 bg-white border border-slate-200 rounded-2xl text-center text-slate-500 text-sm">
                No subjects currently registered for Semester {user.current_semester}. Check all subjects in the curriculum.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {semesterSubjects.map((s) => (
                  <div key={s.id} className="gsap-dash-item">
                    <SubjectCard subject={s} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recommended Minor & Sem Examination Papers */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 font-heading">
                Minor 1, Minor 2 & Semester Papers for Semester {user.current_semester}
              </h3>
              <Link to={`/pyqs?semester=${user.current_semester}`} className="text-xs font-bold text-cas-700 hover:text-cas-900 flex items-center gap-1">
                <span>See All PYQs</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {semesterResources.length === 0 ? (
              <div className="p-8 bg-white border border-slate-200 rounded-2xl text-center text-slate-500 text-sm">
                No examination papers uploaded for Semester {user.current_semester} yet. Admin can upload via the dashboard.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {semesterResources.slice(0, 6).map((r) => (
                  <div key={r.id} className="gsap-dash-item">
                    <ResourceCard resource={r} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab Content: Subjects */}
      {activeTab === 'subjects' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {semesterSubjects.map((s) => (
              <SubjectCard key={s.id} subject={s} />
            ))}
          </div>
        </div>
      )}

      {/* Tab Content: PYQs */}
      {activeTab === 'pyqs' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {semesterResources.map((r) => (
              <ResourceCard key={r.id} resource={r} />
            ))}
          </div>
        </div>
      )}

      {/* Tab Content: Saved Bookmarks */}
      {activeTab === 'saved' && (
        <div className="space-y-4">
          {bookmarkedResources.length === 0 ? (
            <div className="p-12 bg-white border border-slate-200 rounded-2xl text-center space-y-3">
              <Bookmark className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">No saved resources yet.</p>
              <p className="text-xs text-slate-500">
                Click the bookmark icon on any exam paper, PYQ, or study note to save it here for quick access during exam prep.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {bookmarkedResources.map((r) => (
                <ResourceCard
                  key={r.id}
                  resource={r}
                  onBookmarkToggled={(id, saved) => {
                    if (!saved) {
                      setBookmarkedResources(prev => prev.filter(item => item.id !== id));
                    }
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
