import React from 'react';

/**
 * React Bits-inspired ShinyText: smooth metallic gradient shimmer across key text.
 */
export default function ShinyText({ children, className = '', speed = 5 }) {
  return (
    <span
      className={`shiny-text inline-block ${className}`}
      style={{ '--shiny-duration': `${speed}s` }}
    >
      {children}
    </span>
  );
}
