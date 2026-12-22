import React, { useId } from 'react';

/**
 * Renders the language flag as an inline SVG icon to avoid caching delays and clipping.
 */
export const FlagIcon = ({ code, className = 'w-5 h-5 shrink-0' }) => {
  const clipId = useId();
  if (code === 'en') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        className={className}
        aria-hidden="true"
      >
        <path d="M0 0h64v64H0z" fill="none" />
        <path
          fill="#2e3192"
          d="M38 54h16c1.977 0 3.657-.446 5.052-1.223L38 40.219zm25.66-7.79c.228-1.017.344-2.094.344-3.211v-5h-14.11l13.762 8.211M.35 17.759A14.6 14.6 0 0 0 0 21v5h14.164zM26 10H10c-1.963 0-3.632.44-5.021 1.206L26 23.746zM5.043 52.826C6.419 53.57 8.066 54 10 54h16V40.324zM0 38v5c0 1.151.122 2.26.363 3.303L14.282 38zm59.115-26.745C57.709 10.457 56.006 10 54 10H38v13.851zM64 26v-5c0-1.094-.113-2.149-.332-3.147L50.012 26z"
        />
        <path
          fill="#e6e7e8"
          d="m50.012 26l13.656-8.147c-.626-2.864-2.15-5.235-4.553-6.598L38 23.851V10h-2v18h28v-2zM0 36v2h14.282L.363 46.303c.661 2.855 2.231 5.199 4.68 6.523L26 40.324V54h2V36zm64 0H36v18h2V40.219l21.052 12.559c2.421-1.348 3.964-3.706 4.604-6.566L49.894 38H64zM26 10v13.746L4.979 11.206C2.549 12.546.996 14.9.349 17.759L14.164 26H0v2h28V10z"
        />
        <path fill="#be1e2d" d="M36 28V10h-8v18H0v8h28v18h8V36h28v-8z" />
        <path
          fill="#be1e2d"
          d="M21.938 26L1.888 14.031c-.431.64-.777 1.344-1.063 2.094L17.372 26h4.563M63.09 48.09L46.277 38h-4.656l20.313 12.219a10 10 0 0 0 1.156-2.125m-2.371-35.703L37.969 26l4.619.003L62.219 14.25c-.438-.797-.9-1.311-1.5-1.859M1.813 49.875a9 9 0 0 0 1.609 1.844L26.063 38H21.5z"
        />
      </svg>
    );
  }

  if (code === 'ru') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        className={className}
        aria-hidden="true"
      >
        <path d="M0 0h64v64H0z" fill="none" />
        <path fill="#1b75bb" d="M0 25h64v14H0z" />
        <path
          fill="#e6e7e8"
          d="M54 10H10C3.373 10 0 14.925 0 21v4h64v-4c0-6.075-3.373-11-10-11"
        />
        <path
          fill="#ec1c24"
          d="M0 43c0 6.075 3.373 11 10 11h44c6.627 0 10-4.925 10-11v-4H0z"
        />
      </svg>
    );
  }

  if (code === 'es') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <rect x="0" y="10" width="64" height="44" rx="10" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect x="0" y="10" width="64" height="44" fill="#c60b1e" />
          <rect x="0" y="21" width="64" height="22" fill="#ffc400" />
          {/* Simplified Spanish Coat of Arms */}
          <rect x="14.5" y="26.5" width="9" height="10" rx="2.5" fill="#ad1519" stroke="#9a7b00" strokeWidth="1.2" />
          <rect x="19" y="27" width="4" height="4.5" fill="#e6e7e8" />
          <rect x="15" y="31.5" width="4" height="4.5" fill="#ffc400" />
          <path d="M15.5 25.5h7l-.8-2h-5.4z" fill="#c8b100" />
          <rect x="12" y="27" width="1.6" height="9" rx="0.6" fill="#d1d5db" />
          <rect x="24.4" y="27" width="1.6" height="9" rx="0.6" fill="#d1d5db" />
        </g>
      </svg>
    );
  }

  if (code === 'fr') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <rect x="0" y="10" width="64" height="44" rx="10" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect x="0" y="10" width="21.5" height="44" fill="#002654" />
          <rect x="21.5" y="10" width="21" height="44" fill="#f3f4f6" />
          <rect x="42.5" y="10" width="21.5" height="44" fill="#ce1126" />
        </g>
      </svg>
    );
  }

  if (code === 'zh' || code === 'cn') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <rect x="0" y="10" width="64" height="44" rx="10" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect x="0" y="10" width="64" height="44" fill="#de2910" />
          {/* Main Star */}
          <polygon
            fill="#ffde00"
            points="13.5,16 15.1,20.8 20.1,20.8 16.1,23.8 17.6,28.6 13.5,25.6 9.4,28.6 10.9,23.8 6.9,20.8 11.9,20.8"
          />
          {/* Four Smaller Arcing Stars */}
          <polygon
            fill="#ffde00"
            transform="translate(24, 15.5) scale(0.32) rotate(23)"
            points="0,-6 1.8,-1.8 6,-1.8 2.6,0.9 3.9,5.2 0,2.5 -3.9,5.2 -2.6,0.9 -6,-1.8 -1.8,-1.8"
          />
          <polygon
            fill="#ffde00"
            transform="translate(27.5, 20.5) scale(0.32) rotate(45)"
            points="0,-6 1.8,-1.8 6,-1.8 2.6,0.9 3.9,5.2 0,2.5 -3.9,5.2 -2.6,0.9 -6,-1.8 -1.8,-1.8"
          />
          <polygon
            fill="#ffde00"
            transform="translate(27.5, 26.8) scale(0.32) rotate(69)"
            points="0,-6 1.8,-1.8 6,-1.8 2.6,0.9 3.9,5.2 0,2.5 -3.9,5.2 -2.6,0.9 -6,-1.8 -1.8,-1.8"
          />
          <polygon
            fill="#ffde00"
            transform="translate(24, 31.8) scale(0.32) rotate(20)"
            points="0,-6 1.8,-1.8 6,-1.8 2.6,0.9 3.9,5.2 0,2.5 -3.9,5.2 -2.6,0.9 -6,-1.8 -1.8,-1.8"
          />
        </g>
      </svg>
    );
  }

  if (code === 'de') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <rect x="0" y="10" width="64" height="44" rx="10" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect x="0" y="10" width="64" height="14.7" fill="#18181b" />
          <rect x="0" y="24.7" width="64" height="14.7" fill="#dd0000" />
          <rect x="0" y="39.3" width="64" height="14.7" fill="#ffce00" />
        </g>
      </svg>
    );
  }

  if (code === 'tr') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <rect x="0" y="10" width="64" height="44" rx="10" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect x="0" y="10" width="64" height="44" fill="#e30a17" />
          <circle cx="26.5" cy="32" r="10.2" fill="#ffffff" />
          <circle cx="29.3" cy="32" r="8.2" fill="#e30a17" />
          <polygon
            fill="#ffffff"
            transform="translate(40.5, 32) rotate(-18) scale(0.95)"
            points="0,-5.5 1.4,-1.7 5.4,-1.7 2.2,0.7 3.4,4.5 0,2.2 -3.4,4.5 -2.2,0.7 -5.4,-1.7 -1.4,-1.7"
          />
        </g>
      </svg>
    );
  }

  if (code === 'ar') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <rect x="0" y="10" width="64" height="44" rx="10" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect x="0" y="10" width="64" height="44" fill="#006c35" />
          {/* Stylized Shahada calligraphy & sword emblem */}
          <path
            d="M15 27.5c2.2 0 3.2-2.2 5.2-2.2s2.4 2.2 4.6 2.2c2.1 0 3.1-2.5 5.4-2.5 2 0 2.8 2.5 5 2.5 2.3 0 3.4-2.2 5.5-2.2 2.1 0 3.2 2.2 5.3 2.2 1.4 0 2.2-.8 3-1.5"
            stroke="#ffffff"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M18 32.5h28"
            stroke="#ffffff"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeDasharray="4 3 6 2 5 3"
          />
          <path
            d="M18 38.5h26.5l3-1.6-3-1.4H42v1.4H18z"
            fill="#ffffff"
          />
        </g>
      </svg>
    );
  }

  if (code === 'ja' || code === 'jp') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        className={className}
        aria-hidden="true"
      >
        <rect
          x="0.5"
          y="10.5"
          width="63"
          height="43"
          rx="9.5"
          fill="#f8f9fa"
          stroke="#d1d5db"
          strokeWidth="1"
        />
        <circle cx="32" cy="32" r="11.5" fill="#bc002d" />
      </svg>
    );
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 36 36"
      className={className}
      aria-hidden="true"
    >
      <path d="M0 0h36v36H0z" fill="none" />
      <path fill="#0099b5" d="M0 9v4h36V9a4 4 0 0 0-4-4H4a4 4 0 0 0-4 4" />
      <path fill="#1eb53a" d="M36 27v-4H0v4a4 4 0 0 0 4 4h28a4 4 0 0 0 4-4" />
      <path fill="#ce1126" d="M0 13h36v1.5H0zm0 8.5h36V23H0z" />
      <path fill="#eee" d="M0 18v3.5h36v-7H0z" />
      <path
        fill="#fff"
        d="M4.2 9.16a3.12 3.12 0 0 1 2.6-3.076a3.12 3.12 0 1 0 0 6.152A3.12 3.12 0 0 1 4.2 9.16m4.683 2.303l-.14-.431l-.14.431h-.454l.367.267l-.14.431l.367-.267l.366.267l-.14-.431l.367-.267zm2.702 0l-.14-.431l-.14.431h-.453l.367.267l-.14.431l.366-.267l.367.267l-.14-.431l.367-.267zm-.14-2.927l-.14.431h-.453l.367.267l-.14.431l.366-.267l.367.267l-.14-.431l.367-.267h-.454zm2.843 2.927l-.14-.431l-.14.431h-.453l.366.267l-.14.431l.367-.267l.367.267l-.14-.431l.366-.267zm-.14-2.927l-.14.431h-.453l.366.267l-.14.431l.367-.267l.367.267l-.14-.431l.366-.267h-.453zm0-2.496l-.14.431h-.453l.366.267l-.14.431l.367-.267l.367.267l-.14-.431l.366-.267h-.453zm2.843 5.423l-.14-.431l-.14.431h-.454l.367.267l-.14.431l.367-.267l.366.267l-.14-.431l.367-.267zm-.14-2.927l-.14.431h-.454l.367.267l-.14.431l.367-.267l.366.267l-.14-.431l.367-.267h-.453zm0-2.496l-.14.431h-.454l.367.267l-.14.431l.367-.267l.366.267l-.14-.431l.367-.267h-.453zm2.842 5.423l-.14-.431l-.14.431h-.453l.367.267l-.14.431l.366-.267l.367.267l-.14-.431l.367-.267zm-.14-2.927l-.14.431h-.453l.367.267l-.14.431l.366-.267l.367.267l-.14-.431l.367-.267h-.454zm0-2.496l-.14.431h-.453l.367.267l-.14.431l.366-.267l.367.267l-.14-.431l.367-.267h-.454z"
      />
    </svg>
  );
};
