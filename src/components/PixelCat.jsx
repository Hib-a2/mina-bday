import { useId } from "react";

export default function PixelCat({ className = "in-cat" }) {
  // Unique IDs so SVG gradients don't clash if the cat renders twice
  const uid = useId().replace(/:/g, "");
  const glowId = `cat-eye-glow-${uid}`;
  const auraId = `cat-aura-${uid}`;

  return (
    <svg
      className={className}
      viewBox="0 0 140 112"
      role="img"
      aria-label="A cute little black cat with crescent white eyes and whiskers"
    >
      <defs>
        {/* Soft lavender & rose-pink aura behind the cat */}
        <radialGradient id={auraId}>
          <stop offset="0%" stopColor="#c4b5fd" stopOpacity="0.22" />
          <stop offset="60%" stopColor="#f472b6" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#c4b5fd" stopOpacity="0" />
        </radialGradient>

        {/* Soft luminous halo behind each eye */}
        <radialGradient id={glowId}>
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.65" />
          <stop offset="55%" stopColor="#e9e8ff" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Background glow */}
      <ellipse cx="70" cy="64" rx="56" ry="38" fill={`url(#${auraId})`} />

      {/* Entire cat gently breathes up and down */}
      <g className="in-cat-breathe">
        
        {/* Cat head + tall pointy ears */}
        <path
          className="in-cat-head"
          d="
            M 34 94
            C 24 83, 22 63, 28 45
            C 27 30, 31 15, 37 11
            C 42 8, 47 22, 53 38
            C 64 35, 76 35, 87 38
            C 93 22, 98 8, 103 11
            C 109 15, 113 30, 112 45
            C 118 63, 116 83, 106 94
            C 94 104, 46 104, 34 94
            Z
          "
          fill="#080910"
          stroke="rgba(255, 255, 255, 0.63)"
          strokeWidth="1"
          strokeLinejoin="round"
        />

        {/* Soft white glow behind both eyes */}
        <ellipse cx="48" cy="67" rx="18" ry="14" fill={`url(#${glowId})`} />
        <ellipse cx="92" cy="67" rx="18" ry="14" fill={`url(#${glowId})`} />

        {/* Eyes — control shape/tilt/size via CSS classes below */}
        {/* Eyes — glowing white outer eye with a cute inner dot */}
        <g className="in-cat-eyes">
          {/* Left eye */}
          <g className="in-cat-eye in-cat-eye--left">
            <circle className="in-eye-outer" cx="48" cy="66" r="10.5" fill="#ffffff" />
            <circle className="in-eye-pupil" cx="49.5" cy="67" r="7.4" fill="#080910" />
            <circle className="in-eye-sparkle" cx="44.5" cy="63" r="2.2" fill="#ffffff" />
          </g>
{/* Whiskers (grouped with a soft twitch animation) */}
        <g
          className="in-cat-whiskers"
          stroke="#f5f5f5cc"
          strokeWidth="1.2"
          strokeLinecap="round"
          
        >
          {/* Left whiskers */}
          <line x1="27" y1="78" x2="10" y2="83" />
          <line x1="29" y1="85" x2="13" y2="96" />
          <line x1="34" y1="90" x2="23" y2="104" />

          {/* Right whiskers */}
          <line x1="113" y1="78" x2="130" y2="83" />
          <line x1="111" y1="85" x2="127" y2="96" />
          <line x1="106" y1="90" x2="117" y2="104" />
        </g>

        {/* Thin rose rim highlight on whiskers so they stay visible on dark bg */}
        <g
          className="in-cat-whiskers"
          stroke="rgba(249, 216, 225, 0.22)"
          strokeWidth="1"
          strokeLinecap="round"
          pointerEvents="none"
         
        >
          <line x1="27" y1="78" x2="10" y2="83" />
          <line x1="29" y1="85" x2="13" y2="96" />
          <line x1="113" y1="78" x2="130" y2="83" />
          <line x1="111" y1="85" x2="127" y2="96" />
        </g>

          {/* Right eye */}
          <g className="in-cat-eye in-cat-eye--right">
            <circle className="in-eye-outer" cx="92" cy="66" r="10.5" fill="#ffffff" />
            <circle className="in-eye-pupil" cx="90.5" cy="67" r="7.4" fill="#080910" />
            <circle className="in-eye-sparkle" cx="85.5" cy="62" r="2.4" fill="#ffffff" />
          </g>
        </g>
      </g>
    </svg>
  );
}