import React from 'react';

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
 * Symmetrical Khiva-inspired ornamental flourish for flanking section titles.
 * Tallest (matching heading height) and boldest beside the title, tapering finer outward.
 */
export const TitleOrnament = ({ side = 'left', className = '' }) => {
  const gradId = `title-ornament-fade-${side}`;

  return (
    <svg
      className={`pointer-events-none select-none shrink-0 ${side === 'right' ? '-scale-x-100' : ''} ${className}`}
      viewBox="0 0 160 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="2" y1="24" x2="58" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.75" />
        </linearGradient>
      </defs>

      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        {/* Fine fading outer line */}
        <path d="M2 24 H58" stroke={`url(#${gradId})`} strokeWidth="1" />

        {/* Tiny outer bud */}
        <circle cx="60" cy="24" r="1.5" fill="currentColor" fillOpacity="0.5" stroke="none" />

        {/* Small Khiva diamond */}
        <path
          d="M66 24 L72 20 L78 24 L72 28 Z"
          fill="currentColor"
          fillOpacity="0.14"
          strokeWidth="1.05"
        />

        {/* Medium stepping bodom motif */}
        <path
          d="M82 24 C88 17 100 17 106 24 C100 31 88 31 82 24 Z"
          fill="currentColor"
          fillOpacity="0.16"
          strokeWidth="1.3"
        />
        <circle cx="94" cy="24" r="1.4" fill="currentColor" fillOpacity="0.65" stroke="none" />

        {/* Tall sweeping Khiva Islimiy wings matching heading height on the title side */}
        <path
          d="M108 21 C116 10 132 4 150 4 C155 4 157 7 154 10 C151 12.5 147 10.5 148 8"
          strokeWidth="1.6"
        />
        <path
          d="M108 27 C116 38 132 44 150 44 C155 44 157 41 154 38 C151 35.5 147 37.5 148 40"
          strokeWidth="1.6"
        />

        {/* Large central Khiva mehrob / bodom crown closest to the title */}
        <path
          d="M112 24 C123 11 143 11 156 24 C143 37 123 37 112 24 Z"
          fill="currentColor"
          fillOpacity="0.18"
          strokeWidth="1.75"
        />
        <path d="M121 24 C128 16 140 16 147 24 C140 32 128 32 121 24 Z" strokeWidth="1.25" />
        <path
          d="M129 24 L134 19.5 L139 24 L134 28.5 Z"
          fill="currentColor"
          fillOpacity="0.5"
          strokeWidth="1"
        />
      </g>
    </svg>
  );
};
