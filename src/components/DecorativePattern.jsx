import React, { useId } from 'react';

/**
 * Historical Khiva / Uzbek "Islimiy & Shamsa" ornamental medallion pattern.
 * Uses the Light mode text color (#2B3320) with a soft radial fade mask.
 */
export const GirihPattern = ({ className = '', id = 'khiva-ornament' }) => {
  const maskId = `${id}-mask`;
  const gradId = `${id}-grad`;
  const petals8 = [0, 45, 90, 135, 180, 225, 270, 315];
  const petals16 = Array.from({ length: 16 }, (_, i) => i * 22.5);

  return (
    <svg
      className={`pointer-events-none select-none ${className}`}
      style={{ color: '#2B3320' }}
      viewBox="0 0 400 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={gradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="white" stopOpacity="1" />
          <stop offset="65%" stopColor="white" stopOpacity="0.6" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id={maskId}>
          <rect width="400" height="400" fill={`url(#${gradId})`} />
        </mask>
      </defs>

      <g mask={`url(#${maskId})`} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        {/* Outer scalloped Khiva dome / mehrob border ring */}
        <circle cx="200" cy="200" r="184" strokeWidth="1.2" strokeDasharray="4 6" />
        <circle cx="200" cy="200" r="172" strokeWidth="1.4" />
        <circle cx="200" cy="200" r="128" strokeWidth="1.1" />
        <circle cx="200" cy="200" r="82" strokeWidth="1.2" />
        <circle cx="200" cy="200" r="38" strokeWidth="1.3" />
        <circle cx="200" cy="200" r="12" strokeWidth="1.4" />

        {/* 16 delicate inner lotus / shamsa rays */}
        {petals16.map((angle) => (
          <g key={`p16-${angle}`} transform={`rotate(${angle} 200 200)`}>
            <path
              d="M200 162 C206 175 206 184 200 188 C194 184 194 175 200 162 Z"
              strokeWidth="1"
            />
            <path
              d="M200 28 C207 42 206 58 200 72 C194 58 193 42 200 28 Z"
              strokeWidth="1.1"
            />
          </g>
        ))}

        {/* 8 main historical Islimi & Bodom (paisley/arch) ornamental motifs */}
        {petals8.map((angle) => (
          <g key={`p8-${angle}`} transform={`rotate(${angle} 200 200)`}>
            {/* Pointed Khiva mehrob arch petal */}
            <path
              d="M200 72 C222 92 226 118 200 128 C174 118 178 92 200 72 Z"
              strokeWidth="1.5"
            />
            {/* Inner bodom leaf inside arch */}
            <path
              d="M200 84 C210 97 210 111 200 119 C190 111 190 97 200 84 Z"
              strokeWidth="1.1"
            />
            {/* Arabesque curved vine scrolls flanking each arch */}
            <path
              d="M200 72 C188 60 170 64 166 78 C163 89 173 97 181 92"
              strokeWidth="1.2"
            />
            <path
              d="M200 72 C212 60 230 64 234 78 C237 89 227 97 219 92"
              strokeWidth="1.2"
            />
            {/* Outer decorative finial */}
            <path
              d="M200 16 C214 32 214 48 200 62 C186 48 186 32 200 16 Z"
              strokeWidth="1.3"
            />
            {/* Inner rosette petal */}
            <path
              d="M200 128 C210 142 210 156 200 162 C190 156 190 142 200 128 Z"
              strokeWidth="1.2"
            />
          </g>
        ))}
      </g>
    </svg>
  );
};

/**
 * Sleek Khiva-inspired geometric 8-pointed star & tapering line ornament
 * for flanking section titles with refined editorial balance.
 */
export const TitleOrnament = ({ side = 'left', className = '' }) => {
  const uid = useId();
  const gradId = `title-ornament-fade-${side}-${uid}`;

  return (
    <svg
      className={`pointer-events-none select-none shrink-0 ${side === 'right' ? '-scale-x-100' : ''} ${className}`}
      viewBox="0 0 140 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={gradId}
          x1="2"
          y1="14"
          x2="96"
          y2="14"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
          <stop offset="65%" stopColor="currentColor" stopOpacity="0.45" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.95" />
        </linearGradient>
      </defs>

      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        {/* Tapering horizontal filigree line */}
        <path d="M2 14 H94" stroke={`url(#${gradId})`} strokeWidth="1.25" />

        {/* Small accent diamond along the line */}
        <polygon
          points="99,14 103,10.5 107,14 103,17.5"
          fill="currentColor"
          fillOpacity="0.22"
          strokeWidth="1.2"
        />

        {/* Delicate architectural chevron embracing the star */}
        <path
          d="M113 7.5 L109.5 14 L113 20.5"
          strokeWidth="1.15"
          strokeOpacity="0.6"
        />

        {/* Crisp Khiva 8-pointed star (Rub el Hizb) closest to the title */}
        <g transform="translate(125, 14)">
          <rect
            x="-6.2"
            y="-6.2"
            width="12.4"
            height="12.4"
            rx="0.8"
            fill="currentColor"
            fillOpacity="0.12"
            strokeWidth="1.3"
          />
          <rect
            x="-6.2"
            y="-6.2"
            width="12.4"
            height="12.4"
            rx="0.8"
            transform="rotate(45)"
            fill="currentColor"
            fillOpacity="0.12"
            strokeWidth="1.3"
          />
          <polygon
            points="0,-2.6 2.6,0 0,2.6 -2.6,0"
            fill="currentColor"
            stroke="none"
          />
        </g>
      </g>
    </svg>
  );
};

/**
 * Khiva Majolica / Uzbek geometric 8-pointed star & octagonal tile lattice ornament.
 * Distinct from the circular GirihPattern medallion for visual variety across sections.
 */
export const KhivaTilePattern = ({
  className = '',
  id = 'khiva-tile',
  fullBleed = false,
}) => {
  const patternId = `${id}-pat`;
  const gradId = `${id}-grad`;
  const maskId = `${id}-mask`;

  if (fullBleed) {
    return (
      <svg
        className={`pointer-events-none select-none ${className}`}
        width="100%"
        height="100%"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          maskImage:
            'linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)',
        }}
        aria-hidden="true"
      >
        <defs>
          <pattern
            id={patternId}
            width="72"
            height="72"
            patternUnits="userSpaceOnUse"
          >
            <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
              <rect x="18" y="18" width="36" height="36" strokeWidth="1.15" />
              <rect
                x="18"
                y="18"
                width="36"
                height="36"
                transform="rotate(45 36 36)"
                strokeWidth="1.15"
              />
              <polygon
                points="36,24 44.5,27.5 48,36 44.5,44.5 36,48 27.5,44.5 24,36 27.5,27.5"
                strokeWidth="0.9"
              />
              <polygon
                points="36,30 42,36 36,42 30,36"
                fill="currentColor"
                fillOpacity="0.18"
                strokeWidth="0.9"
              />
              <path
                d="M0 0 L10 10 M72 0 L62 10 M0 72 L10 62 M72 72 L62 62"
                strokeWidth="0.9"
              />
              <circle cx="0" cy="0" r="4" strokeWidth="0.9" />
              <circle cx="72" cy="0" r="4" strokeWidth="0.9" />
              <circle cx="0" cy="72" r="4" strokeWidth="0.9" />
              <circle cx="72" cy="72" r="4" strokeWidth="0.9" />
              <circle cx="36" cy="0" r="2.2" fill="currentColor" fillOpacity="0.35" stroke="none" />
              <circle cx="36" cy="72" r="2.2" fill="currentColor" fillOpacity="0.35" stroke="none" />
              <circle cx="0" cy="36" r="2.2" fill="currentColor" fillOpacity="0.35" stroke="none" />
              <circle cx="72" cy="36" r="2.2" fill="currentColor" fillOpacity="0.35" stroke="none" />
            </g>
          </pattern>
        </defs>

        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    );
  }

  return (
    <svg
      className={`pointer-events-none select-none ${className}`}
      viewBox="0 0 360 360"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id={patternId}
          width="72"
          height="72"
          patternUnits="userSpaceOnUse"
        >
          <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
            {/* Interlocking rotated squares forming authentic Uzbek 8-pointed star (Rub el Hizb) */}
            <rect x="18" y="18" width="36" height="36" strokeWidth="1.15" />
            <rect
              x="18"
              y="18"
              width="36"
              height="36"
              transform="rotate(45 36 36)"
              strokeWidth="1.15"
            />
            {/* Inner delicate octagon & diamond center */}
            <polygon
              points="36,24 44.5,27.5 48,36 44.5,44.5 36,48 27.5,44.5 24,36 27.5,27.5"
              strokeWidth="0.9"
            />
            <polygon
              points="36,30 42,36 36,42 30,36"
              fill="currentColor"
              fillOpacity="0.18"
              strokeWidth="0.9"
            />
            {/* Corner connecting cross-diamonds that tile seamlessly */}
            <path d="M0 0 L10 10 M72 0 L62 10 M0 72 L10 62 M72 72 L62 62" strokeWidth="0.9" />
            <circle cx="0" cy="0" r="4" strokeWidth="0.9" />
            <circle cx="72" cy="0" r="4" strokeWidth="0.9" />
            <circle cx="0" cy="72" r="4" strokeWidth="0.9" />
            <circle cx="72" cy="72" r="4" strokeWidth="0.9" />
            <circle cx="36" cy="0" r="2.2" fill="currentColor" fillOpacity="0.35" stroke="none" />
            <circle cx="36" cy="72" r="2.2" fill="currentColor" fillOpacity="0.35" stroke="none" />
            <circle cx="0" cy="36" r="2.2" fill="currentColor" fillOpacity="0.35" stroke="none" />
            <circle cx="72" cy="36" r="2.2" fill="currentColor" fillOpacity="0.35" stroke="none" />
          </g>
        </pattern>

        <radialGradient id={gradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="white" stopOpacity="1" />
          <stop offset="55%" stopColor="white" stopOpacity="0.55" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </radialGradient>

        <mask id={maskId}>
          <rect width="360" height="360" fill={`url(#${gradId})`} />
        </mask>
      </defs>

      <rect
        width="360"
        height="360"
        fill={`url(#${patternId})`}
        mask={`url(#${maskId})`}
      />
    </svg>
  );
};
