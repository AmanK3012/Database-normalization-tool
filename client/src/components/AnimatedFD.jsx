import React from 'react';

/**
 * AnimatedFD — renders a functional dependency like:
 *   StudentID ──────→ StudentName
 * with a self-drawing SVG arrow line.
 */
const AnimatedFD = ({ fd, animationDelay = 0 }) => {
  if (!fd || !fd.includes('->')) return <span>{fd}</span>;

  const [lhs, rhs] = fd.split('->').map(s => s.trim());

  return (
    <div
      className="animated-fd-row"
      style={{ animationDelay: `${animationDelay}s` }}
    >
      {/* Determinant chip */}
      <div className="fd-node fd-lhs">{lhs}</div>

      {/* SVG arrow */}
      <svg
        className="fd-arrow-svg"
        width="80"
        height="20"
        viewBox="0 0 80 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Main line */}
        <line
          x1="0"
          y1="10"
          x2="68"
          y2="10"
          stroke="#6366f1"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="68"
          strokeDashoffset="68"
          className="fd-line"
          style={{ animationDelay: `${animationDelay + 0.1}s` }}
        />
        {/* Arrowhead */}
        <polygon
          points="68,5 80,10 68,15"
          fill="#6366f1"
          className="fd-arrowhead"
          style={{ animationDelay: `${animationDelay + 0.4}s` }}
        />
      </svg>

      {/* Dependent chip */}
      <div className="fd-node fd-rhs">{rhs}</div>
    </div>
  );
};

export default AnimatedFD;
