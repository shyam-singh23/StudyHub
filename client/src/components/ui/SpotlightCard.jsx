import React, { useRef, useState } from 'react';

/**
 * React Bits-inspired SpotlightCard: renders a sleek glass/surface card with a
 * subtle cursor-tracking radial spotlight glow on hover while keeping layout clean.
 */
export default function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(14, 140, 228, 0.14)',
  ...props
}) {
  const cardRef = useRef(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState(0);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setOpacity(1)}
      onMouseLeave={() => setOpacity(0)}
      className={`relative overflow-hidden ${className}`}
      {...props}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px transition-opacity duration-300"
        style={{
          opacity,
          background: `radial-gradient(380px circle at ${pos.x}px ${pos.y}px, ${spotlightColor}, transparent 70%)`
        }}
      />
      {children}
    </div>
  );
}
