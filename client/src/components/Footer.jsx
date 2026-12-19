import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ExternalLink, ShieldCheck } from 'lucide-react';
import FuturisticGridBg from './ui/FuturisticGridBg';

export default function Footer() {
  return (
    <footer className="relative bg-[#041426] text-slate-300 border-t border-sky-500/20 pt-14 pb-8 mt-16 overflow-hidden">
      {/* Glowing top accent hairline */}
      <div
        aria-hidden="true"
        className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-sky-400/70 to-transparent"
      />

      <FuturisticGridBg className="text-sky-300 opacity-60" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-white/10">
          {/* Column 1: Institutional Identity */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-white p-0.5 flex items-center justify-center shadow-lg shadow-amber-500/15 ring-2 ring-gold-400/60 shrink-0">
                <img src="/cas-logo.png" alt="CAS Emblem" className="w-full h-full object-contain rounded-full" />
              </div>
              <div>
                <span className="text-xl font-black text-white tracking-tight font-heading">
                  Study<span className="text-gold-400">Hub</span>
                </span>
                <p className="text-xs text-sky-300/90 font-medium">Centre for Advanced Studies, AKTU</p>
              </div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed max-w-md">
              <strong className="text-white">Your Campus. Your Resources. Your Success.</strong>
              <br />
              The centralized digital academic platform built exclusively for students of Centre for Advanced Studies (CAS), Lucknow. Access verified Minor-1, Minor-2 exam papers, AKTU university PYQs, and syllabus-mapped unit notes.
            </p>

            <div className="space-y-1.5 text-xs text-slate-300">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
                <span>CAS Campus, Sector 11, Jankipuram Vistar, Lucknow, Uttar Pradesh – 226031</span>
              </p>
              <p className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Autonomous Constituent Institute of Dr. A.P.J. Abdul Kalam Technical University</span>
              </p>
            </div>
          </div>

          {/* Column 2: Academic Resources */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gold-400">
              Academic Resources
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/pyqs?type=minor_1" className="hover:text-sky-300 transition-colors">
                  Minor 1 Examination Papers
                </Link>
              </li>
              <li>
                <Link to="/pyqs?type=minor_2" className="hover:text-sky-300 transition-colors">
                  Minor 2 Examination Papers
                </Link>
              </li>
              <li>
                <Link to="/pyqs?type=semester_exam" className="hover:text-sky-300 transition-colors">
                  End Semester University PYQs
                </Link>
              </li>
              <li>
                <Link to="/notes" className="hover:text-sky-300 transition-colors">
                  Unit-wise Study Notes (1–5)
                </Link>
              </li>
              <li>
                <Link to="/subjects" className="hover:text-sky-300 transition-colors">
                  CAS Course & Syllabus Index
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Campus Programs */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gold-400">
              CAS Departments
            </h4>
            <ul className="space-y-2 text-sm">
              <li className="text-slate-300">Computer Science & Engineering</li>
              <li className="text-slate-300">CSE (Artificial Intelligence & ML)</li>
              <li className="text-slate-300">VLSI Design & Technology</li>
              <li className="text-slate-300">Mechanical & Mechatronics</li>
              <li className="text-slate-300">M.Tech Mechatronics & Cyber Security</li>
              <li className="pt-2">
                <a
                  href="https://aktu.ac.in"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-sky-300 hover:text-gold-300 transition-colors"
                >
                  AKTU Official Portal <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-3">
          <p>© {new Date().getFullYear()} StudyHub – Centre for Advanced Studies (CAS), AKTU Lucknow. All rights reserved.</p>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Target Audience: Exclusively Centre for Advanced Studies (CAS) Students</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
