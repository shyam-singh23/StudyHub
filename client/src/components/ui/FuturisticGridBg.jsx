import React from 'react';

/**
 * Clean architectural SVG backdrop (dot grid + subtle orbital arc + corner HUD reticles)
 * designed to add futuristic depth without overpowering foreground typography.
 */
export default function FuturisticGridBg({ variant = 'hero', className = '' }) {
  if (variant === 'hud-corners') {
    return (
      <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
        {/* Subtle fine SVG coordinate grid */}
        <svg className="w-full h-full opacity-[0.12]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="cas-hud-grid" width="48" height="48" patternUnits="userSpaceOnUse">
              <path d="M 48 0 L 0 0 0 48" fill="none" stroke="rgba(186, 224, 253, 0.35)" strokeWidth="0.6" />
              <circle cx="0" cy="0" r="1.1" fill="rgba(251, 191, 36, 0.6)" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#cas-hud-grid)" />
        </svg>

        {/* Precision HUD corner brackets */}
        <svg className="absolute top-24 left-6 w-8 h-8 text-sky-300/45 hidden sm:block" viewBox="0 0 32 32" fill="none">
          <path d="M1 12V1H12" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <svg className="absolute top-24 right-6 w-8 h-8 text-amber-300/45 hidden sm:block" viewBox="0 0 32 32" fill="none">
          <path d="M20 1H31V12" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <svg className="absolute bottom-8 left-6 w-8 h-8 text-amber-300/40 hidden sm:block" viewBox="0 0 32 32" fill="none">
          <path d="M1 20V31H12" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <svg className="absolute bottom-8 right-6 w-8 h-8 text-sky-300/40 hidden sm:block" viewBox="0 0 32 32" fill="none">
          <path d="M31 20V31H20" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </div>
    );
  }

  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <svg className="w-full h-full opacity-[0.09]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="cas-dot-matrix" width="24" height="24" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#cas-dot-matrix)" />
      </svg>
      <svg
        className="absolute -right-24 -top-24 w-96 h-96 text-sky-400/15"
        viewBox="0 0 400 400"
        fill="none"
      >
        <circle cx="200" cy="200" r="160" stroke="currentColor" strokeWidth="1" strokeDasharray="6 8" />
        <circle cx="200" cy="200" r="115" stroke="currentColor" strokeWidth="0.8" />
      </svg>
    </div>
  );
}
