import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
import CasBadge from '../components/CasBadge';
import ResourceCard from '../components/ResourceCard';
import SubjectCard from '../components/SubjectCard';
import SpotlightCard from '../components/ui/SpotlightCard';
import ShinyText from '../components/ui/ShinyText';
import FuturisticGridBg from '../components/ui/FuturisticGridBg';
import {
  GraduationCap,
  FileText,
  Layers,
  BookOpen,
  Search,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  MapPin,
  ShieldCheck,
  Flame,
  Award,
  ChevronDown
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

export default function LandingPage() {
  const { user, college } = useAuth();
  const navigate = useNavigate();
  const [branches, setBranches] = useState([]);
  const [featuredSubjects, setFeaturedSubjects] = useState([]);
  const [recentResources, setRecentResources] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  const containerRef = useRef(null);
  const heroRef = useRef(null);
  const heroContentRef = useRef(null);
  const metricsRef = useRef(null);
  const scopeRef = useRef(null);
  const semesterRef = useRef(null);
  const subjectsRef = useRef(null);
  const resourcesRef = useRef(null);
  const departmentsRef = useRef(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [bRes, sRes, rRes] = await Promise.all([
          api.getBranches(),
          api.getSubjects(),
          api.getResources()
        ]);
        setBranches(bRes.branches || []);
        setFeaturedSubjects((sRes.subjects || []).slice(0, 6));
        setRecentResources((rRes.resources || []).slice(0, 6));
      } catch (err) {
        console.error('Failed to load landing data:', err);
      } finally {
        setLoading(false);
        // Refresh ScrollTrigger so all trigger offsets match the newly loaded cards
        setTimeout(() => {
          ScrollTrigger.refresh();
        }, 100);
      }
    }
    loadData();
  }, []);

  // GSAP Animations setup (Slow, smooth, cinematic feel)
  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Hero Entrance Animation - Extra slow, graceful reveal
      const heroEls = heroContentRef.current?.querySelectorAll('.gsap-hero-item');
      if (heroEls && heroEls.length > 0) {
        gsap.fromTo(
          heroEls,
          { opacity: 0, y: 35, scale: 0.98 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 2.2,
            stagger: 0.3,
            ease: 'power2.out',
            delay: 0.3
          }
        );
      }

      // Parallax scroll on hero background - soft lag
      if (heroRef.current) {
        gsap.to(heroRef.current, {
          backgroundPosition: 'center 65%',
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 2
          }
        });
      }

      // 2. Metrics Section ScrollTrigger - Slow floating glide
      const metricCards = metricsRef.current?.querySelectorAll('.gsap-metric-card');
      if (metricCards && metricCards.length > 0) {
        gsap.fromTo(
          metricCards,
          { opacity: 0, y: 30, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 1.6,
            stagger: 0.25,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: metricsRef.current,
              start: 'top 85%',
              toggleActions: 'play none none none'
            }
          }
        );
      }

      // 3. Campus Scope Notice Banner
      if (scopeRef.current) {
        gsap.fromTo(
          scopeRef.current,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 1.6,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: scopeRef.current,
              start: 'top 88%',
              toggleActions: 'play none none none'
            }
          }
        );
      }

      // 4. Semesters Quick Access - Gentle sequential cascade
      const semItems = semesterRef.current?.querySelectorAll('.gsap-sem-btn');
      if (semItems && semItems.length > 0) {
        gsap.fromTo(
          semItems,
          { opacity: 0, scale: 0.92, y: 20 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 1.4,
            stagger: 0.1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: semesterRef.current,
              start: 'top 85%',
              toggleActions: 'play none none none'
            }
          }
        );
      }

      // 5. Featured Subjects Grid - Slower graceful stagger
      if (featuredSubjects.length > 0) {
        const subCards = subjectsRef.current?.querySelectorAll('.gsap-subject-card');
        if (subCards && subCards.length > 0) {
          gsap.fromTo(
            subCards,
            { opacity: 0, y: 30 },
            {
              opacity: 1,
              y: 0,
              duration: 1.6,
              stagger: 0.25,
              ease: 'power2.out',
              clearProps: 'opacity,transform',
              scrollTrigger: {
                trigger: subjectsRef.current,
                start: 'top 85%',
                toggleActions: 'play none none none'
              }
            }
          );
        }
      }

      // 6. Recent Resources Grid - Slower graceful stagger
      if (recentResources.length > 0) {
        const resCards = resourcesRef.current?.querySelectorAll('.gsap-resource-card');
        if (resCards && resCards.length > 0) {
          gsap.fromTo(
            resCards,
            { opacity: 0, y: 30 },
            {
              opacity: 1,
              y: 0,
              duration: 1.6,
              stagger: 0.25,
              ease: 'power2.out',
              clearProps: 'opacity,transform',
              scrollTrigger: {
                trigger: resourcesRef.current,
                start: 'top 85%',
                toggleActions: 'play none none none'
              }
            }
          );
        }
      }

      // 7. Departments Banner
      const deptPills = departmentsRef.current?.querySelectorAll('.gsap-dept-pill');
      if (deptPills && deptPills.length > 0) {
        gsap.fromTo(
          deptPills,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 1.5,
            stagger: 0.18,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: departmentsRef.current,
              start: 'top 85%',
              toggleActions: 'play none none none'
            }
          }
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, [featuredSubjects, recentResources, branches]);

  return (
    <div ref={containerRef} className="bg-slate-50 text-slate-800 space-y-12 pb-16 overflow-hidden">
      {/* ================= HERO SECTION ================= */}
      <section
        ref={heroRef}
        className="relative min-h-screen min-h-[100dvh] w-full flex flex-col justify-center items-center px-4 sm:px-6 lg:px-8 pt-24 sm:pt-32 pb-16 sm:pb-20 bg-cover bg-center bg-no-repeat overflow-hidden border-b border-slate-200"
        style={{
          backgroundImage: `url('/cas-campus.jpg')`,
          backgroundPosition: 'center 40%'
        }}
      >
        {/* Soft wash keeping campus background vibrant + futuristic HUD reticles */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/40 via-slate-950/20 to-[#041426]/65"></div>
        <FuturisticGridBg variant="hud-corners" />

        <div ref={heroContentRef} className="relative z-10 max-w-4xl w-full mx-auto text-center space-y-4 sm:space-y-6 text-white my-auto">
          {/* Institutional Badge */}
          <div className="gsap-hero-item inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-950/75 backdrop-blur-xl border border-sky-300/35 shadow-lg shadow-sky-500/10">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <ShinyText className="text-[11px] sm:text-xs font-bold tracking-wide uppercase" speed={6}>
              Centre for Advanced Studies (CAS), AKTU Lucknow
            </ShinyText>
          </div>

          {/* Main Title & Tagline */}
          <div className="space-y-1.5 sm:space-y-2">
            <h1 className="gsap-hero-item text-3xl sm:text-6xl font-black tracking-tight font-heading text-white drop-shadow-lg">
              Study<span className="text-amber-400">Hub</span>
            </h1>
            <p className="gsap-hero-item text-lg sm:text-2xl font-bold text-amber-200 tracking-tight drop-shadow-md">
              Your Campus. Your Resources. Your Success.
            </p>
            <p className="gsap-hero-item text-xs sm:text-base text-slate-100 max-w-2xl mx-auto leading-relaxed drop-shadow-md font-medium">
              Exclusively tailored for students of Centre for Advanced Studies, AKTU. Access verified Minor-1, Minor-2 exam papers, AKTU semester PYQs, and syllabus-mapped unit notes.
            </p>
          </div>

          {/* Search Bar on the Image */}
          <div className="gsap-hero-item max-w-2xl mx-auto pt-1 sm:pt-2">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (searchTerm.trim()) {
                  navigate(`/pyqs?search=${encodeURIComponent(searchTerm.trim())}`);
                }
              }}
              className="relative flex items-center shadow-2xl shadow-slate-950/40 rounded-2xl overflow-hidden bg-white/95 backdrop-blur-xl text-slate-900 p-1 sm:p-1.5 border border-white/90 ring-1 ring-sky-300/30 transition-all hover:ring-amber-400/60"
            >
              <Search className="w-4 h-4 sm:w-5 sm:h-5 text-cas-600 ml-2.5 sm:ml-3 shrink-0" />
              <input
                type="text"
                placeholder="Search subject (e.g. CAS 103, Data Structures, CCS 203, Minor 1)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm outline-hidden text-slate-900 placeholder:text-slate-400 bg-transparent"
              />
              <button
                type="submit"
                className="px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl font-bold text-xs bg-gradient-to-r from-cas-950 via-cas-900 to-slate-900 text-amber-400 hover:from-cas-900 hover:to-slate-800 transition-all shrink-0 flex items-center gap-1.5 shadow-md"
              >
                <span>Find Material</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>

        {/* Floating Indicator at bottom of screen */}
        <div className="relative z-10 pt-2 pb-1 flex flex-col items-center gap-1 text-white/85 text-[10px] sm:text-xs font-semibold tracking-widest uppercase pointer-events-none animate-bounce">
          <span>Scroll to explore</span>
          <ChevronDown className="w-4 h-4 text-amber-400" />
        </div>
      </section>

      {/* Futuristic Spotlight Metrics Cards */}
      <section ref={metricsRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <SpotlightCard
            spotlightColor="rgba(245, 158, 11, 0.16)"
            className="gsap-metric-card bg-white border border-slate-200/90 rounded-2xl p-4 text-center shadow-xs hover:shadow-lg hover:border-amber-300 transition-all"
          >
            <div className="w-10 h-1 mx-auto mb-2.5 rounded-full bg-gradient-to-r from-amber-400 to-amber-600" />
            <span className="block text-xl sm:text-2xl font-black text-amber-600 font-heading">Minor 1 & 2</span>
            <span className="text-[11px] text-slate-500 font-semibold">Class Test Papers</span>
          </SpotlightCard>
          <SpotlightCard
            spotlightColor="rgba(244, 63, 94, 0.14)"
            className="gsap-metric-card bg-white border border-slate-200/90 rounded-2xl p-4 text-center shadow-xs hover:shadow-lg hover:border-rose-300 transition-all"
          >
            <div className="w-10 h-1 mx-auto mb-2.5 rounded-full bg-gradient-to-r from-rose-400 to-rose-600" />
            <span className="block text-xl sm:text-2xl font-black text-rose-600 font-heading">End-Sem</span>
            <span className="text-[11px] text-slate-500 font-semibold">AKTU PYQs</span>
          </SpotlightCard>
          <SpotlightCard
            spotlightColor="rgba(14, 140, 228, 0.16)"
            className="gsap-metric-card bg-white border border-slate-200/90 rounded-2xl p-4 text-center shadow-xs hover:shadow-lg hover:border-sky-300 transition-all"
          >
            <div className="w-10 h-1 mx-auto mb-2.5 rounded-full bg-gradient-to-r from-sky-400 to-blue-600" />
            <span className="block text-xl sm:text-2xl font-black text-cas-700 font-heading">Units 1 – 5</span>
            <span className="text-[11px] text-slate-500 font-semibold">Handwritten Notes</span>
          </SpotlightCard>
          <SpotlightCard
            spotlightColor="rgba(16, 185, 129, 0.15)"
            className="gsap-metric-card bg-white border border-slate-200/90 rounded-2xl p-4 text-center shadow-xs hover:shadow-lg hover:border-emerald-300 transition-all"
          >
            <div className="w-10 h-1 mx-auto mb-2.5 rounded-full bg-gradient-to-r from-emerald-400 to-teal-600" />
            <span className="block text-xl sm:text-2xl font-black text-emerald-600 font-heading">2025–26</span>
            <span className="text-[11px] text-slate-500 font-semibold">Official Syllabus</span>
          </SpotlightCard>
        </div>
      </section>

      {/* Target Audience Notice Banner - Sleek Dark Futuristic HUD */}
      <section ref={scopeRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden bg-gradient-to-r from-[#041426] via-cas-950 to-slate-900 border border-sky-400/25 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl shadow-cas-950/15">
          <FuturisticGridBg className="text-sky-300 opacity-50" />
          <div className="relative z-10 flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-amber-400 to-gold-300 text-cas-950 flex items-center justify-center font-black shrink-0 shadow-lg shadow-amber-400/20">
              CAS
            </div>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <span>Exclusive Campus Academic Scope</span>
                <span className="text-[10px] uppercase font-extrabold px-2 py-0.5 rounded-full bg-emerald-400/15 text-emerald-300 border border-emerald-400/30">
                  Targeted
                </span>
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                StudyHub is currently dedicated exclusively to students of <strong className="text-gold-300">Centre for Advanced Studies (CAS), AKTU Lucknow</strong>.
              </p>
            </div>
          </div>
          <Link
            to="/signup"
            className="relative z-10 shrink-0 px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 hover:from-amber-300 hover:to-yellow-200 transition-all shadow-lg shadow-amber-500/20 flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Create Free Student Profile</span>
          </Link>
        </div>
      </section>

      {/* Semester Quick Access Grid */}
      <section ref={semesterRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-cas-600">
              // Academic Navigator
            </span>
            <h2 className="text-2xl font-bold text-slate-900 font-heading">
              Browse by Semester
            </h2>
            <p className="text-xs text-slate-500">
              Select your current semester to filter subjects, examination papers, and unit notes.
            </p>
          </div>
          <Link to="/subjects" className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-cas-900 hover:border-sky-400 hover:shadow-xs transition-all flex items-center gap-1.5 shrink-0">
            <span>View All Subjects</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
            <Link
              key={sem}
              to={`/subjects?semester=${sem}`}
              className="gsap-sem-btn block group"
            >
              <SpotlightCard
                spotlightColor="rgba(14, 140, 228, 0.16)"
                className="bg-white border border-slate-200/90 hover:border-sky-400/80 hover:shadow-lg hover:shadow-sky-500/10 hover:-translate-y-0.5 transition-all duration-300 rounded-2xl p-3.5 text-center"
              >
                <div className="w-9 h-9 mx-auto rounded-xl bg-slate-100 group-hover:bg-gradient-to-tr group-hover:from-cas-950 group-hover:to-cas-700 group-hover:text-amber-400 text-slate-900 font-black text-sm flex items-center justify-center transition-all shadow-2xs">
                  0{sem}
                </div>
                <p className="text-xs font-bold text-slate-800 group-hover:text-cas-900 mt-2.5">
                  Sem {sem}
                </p>
                <p className="text-[10px] text-slate-400 font-medium">
                  {sem === 1 || sem === 2 ? 'Official 25-26' : 'Curriculum'}
                </p>
              </SpotlightCard>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Core Subjects */}
      <section ref={subjectsRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-cas-600">
              // Curriculum Index
            </span>
            <h2 className="text-2xl font-bold text-slate-900 font-heading flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-cas-700" />
              <span>CAS Curriculum Subjects</span>
            </h2>
            <p className="text-xs text-slate-500">
              Official courses mapped with syllabus outlines, Minors, and end-semester university papers.
            </p>
          </div>
          <Link to="/subjects" className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-cas-900 hover:border-sky-400 hover:shadow-xs transition-all flex items-center gap-1.5 shrink-0">
            <span>Explore All ({featuredSubjects.length}+)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {featuredSubjects.map((subject) => (
            <div key={subject.id} className="gsap-subject-card h-full">
              <SubjectCard subject={subject} />
            </div>
          ))}
        </div>
      </section>

      {/* Recent Examination Papers & Unit Notes */}
      <section ref={resourcesRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-600">
              // Live Repository
            </span>
            <h2 className="text-2xl font-bold text-slate-900 font-heading flex items-center gap-2">
              <Flame className="w-6 h-6 text-amber-500" />
              <span>Recent Minor Papers & High-Yield Notes</span>
            </h2>
            <p className="text-xs text-slate-500">
              Latest CAS department Minor-1, Minor-2 tests and AKTU question papers.
            </p>
          </div>
          <Link to="/pyqs" className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-cas-900 hover:border-sky-400 hover:shadow-xs transition-all flex items-center gap-1.5 shrink-0">
            <span>Open PYQ Repository</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {recentResources.map((resource) => (
            <div key={resource.id} className="gsap-resource-card h-full">
              <ResourceCard resource={resource} />
            </div>
          ))}
        </div>
      </section>

      {/* Academic Programs Overview */}
      <section ref={departmentsRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden bg-white border border-slate-200/90 rounded-3xl p-8 sm:p-10 shadow-sm space-y-6">
          <FuturisticGridBg className="text-cas-600 opacity-40" />
          <div className="relative z-10 max-w-3xl space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cas-50 border border-cas-200 text-cas-900 text-xs font-bold">
              <Award className="w-4 h-4 text-amber-600" /> Academic Departments at CAS Lucknow
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-slate-900 leading-tight">
              Curriculum Built for Advanced Engineering & Research
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Centre for Advanced Studies offers focused undergraduate and postgraduate programs emphasizing cutting-edge computation, hardware architecture, automation, and research directly on the university main campus.
            </p>
          </div>

          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 pt-2 text-xs">
            {branches.map((b) => (
              <Link
                key={b.id}
                to={`/subjects?branch_id=${b.id}`}
                className="gsap-dept-pill block group"
              >
                <SpotlightCard
                  spotlightColor="rgba(14, 140, 228, 0.14)"
                  className="p-4 rounded-2xl bg-slate-50/90 border border-slate-200/90 flex items-center justify-between hover:bg-white hover:border-sky-400/70 hover:shadow-md transition-all"
                >
                  <div>
                    <p className="font-bold text-slate-900 group-hover:text-cas-800 transition-colors">{b.name}</p>
                    <p className="text-slate-500 text-[11px]">{b.degree} • {b.total_semesters} Semesters</p>
                  </div>
                  <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-lg bg-white text-cas-900 border border-slate-200 shadow-2xs group-hover:bg-cas-950 group-hover:text-gold-400 group-hover:border-cas-950 transition-colors shrink-0">
                    {b.code}
                  </span>
                </SpotlightCard>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
