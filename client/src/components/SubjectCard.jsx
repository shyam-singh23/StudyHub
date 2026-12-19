import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Layers, FileText, ArrowRight } from 'lucide-react';
import SpotlightCard from './ui/SpotlightCard';

export default function SubjectCard({ subject }) {
  return (
    <SpotlightCard
      spotlightColor="rgba(14, 140, 228, 0.14)"
      className="h-full bg-white rounded-2xl border border-slate-200/90 hover:border-sky-400/70 hover:shadow-xl hover:shadow-sky-500/10 hover:-translate-y-0.5 transition-all duration-300 p-5 flex flex-col justify-between group"
    >
      {/* Subtle futuristic top highlight hairline on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-6 right-6 h-0.5 bg-gradient-to-r from-transparent via-sky-400 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
      />

      <div className="relative z-10">
        {/* Top Badges: Code, Semester & Credits */}
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-black tracking-wider bg-gradient-to-r from-cas-950 to-cas-800 text-gold-400 border border-cas-800 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
            {subject.code}
          </span>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200/70">
              Sem {subject.semester}
            </span>
            {subject.credits && (
              <span className="text-[11px] font-medium text-slate-500">
                {subject.credits} Credits
              </span>
            )}
          </div>
        </div>

        {/* Subject Name */}
        <h3 className="text-lg font-bold text-slate-900 group-hover:text-cas-800 transition-colors font-heading leading-tight mt-1">
          {subject.name}
        </h3>

        {/* Branch */}
        <p className="text-xs text-cas-700 font-semibold mt-1">
          {subject.branch_name} ({subject.branch_code})
        </p>

        {/* Description */}
        {subject.description && (
          <p className="text-xs text-slate-500 mt-2.5 line-clamp-2 leading-relaxed">
            {subject.description}
          </p>
        )}

        {/* Resource counts badges */}
        <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
          <div className="flex items-center gap-1.5 text-slate-600 bg-slate-50/90 border border-slate-100 px-2.5 py-1.5 rounded-lg">
            <FileText className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span className="truncate">
              <strong>{(subject.minor1_count || 0) + (subject.minor2_count || 0)}</strong> Minors
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-600 bg-slate-50/90 border border-slate-100 px-2.5 py-1.5 rounded-lg">
            <FileText className="w-3.5 h-3.5 text-rose-600 shrink-0" />
            <span className="truncate">
              <strong>{subject.sem_exam_count || 0}</strong> Sem PYQs
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-600 bg-slate-50/90 border border-slate-100 px-2.5 py-1.5 rounded-lg">
            <Layers className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span className="truncate">
              <strong>{subject.notes_count || 0}</strong> Notes
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-600 bg-slate-50/90 border border-slate-100 px-2.5 py-1.5 rounded-lg">
            <BookOpen className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span className="truncate">
              <strong>{subject.unit_count || 5}</strong> Units
            </span>
          </div>
        </div>
      </div>

      {/* Action link */}
      <div className="relative z-10 mt-5 pt-3">
        <Link
          to={`/subjects/${subject.id}`}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold text-cas-900 bg-cas-50 border border-cas-200/70 hover:bg-gradient-to-r hover:from-cas-950 hover:to-cas-800 hover:text-white hover:border-transparent transition-all duration-200 group/btn shadow-2xs"
        >
          <span>View Curriculum & Materials</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
        </Link>
      </div>
    </SpotlightCard>
  );
}
