import React from 'react';
import { ShieldCheck, MapPin } from 'lucide-react';

export default function CasBadge({ size = 'md', showDetails = true, className = '' }) {
  if (size === 'sm') {
    return (
      <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-cas-950 text-gold-300 border border-gold-400/35 shadow-sm ${className}`}>
        <img src="/cas-logo.png" alt="CAS Logo" className="w-4 h-4 rounded-full bg-white object-contain p-0.5 shrink-0" />
        Centre for Advanced Studies (CAS), AKTU
      </span>
    );
  }

  return (
    <div className={`inline-flex items-center gap-3 p-2.5 px-3.5 rounded-xl bg-gradient-to-r from-cas-950 via-cas-900 to-cas-950 border border-cas-800/80 shadow-md text-white ${className}`}>
      <div className="w-9 h-9 rounded-full bg-white p-0.5 flex items-center justify-center shadow-inner shrink-0 ring-2 ring-gold-400/60">
        <img src="/cas-logo.png" alt="CAS Logo" className="w-full h-full object-contain rounded-full" />
      </div>
      <div>
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-bold tracking-tight text-white">Centre for Advanced Studies</span>
          <ShieldCheck className="w-4 h-4 text-gold-400 shrink-0" />
        </div>
        {showDetails && (
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <span>AKTU Constituent Institute</span>
            <span className="text-slate-500">•</span>
            <span className="inline-flex items-center gap-1 text-slate-400">
              <MapPin className="w-3 h-3 text-gold-500" /> Lucknow
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
