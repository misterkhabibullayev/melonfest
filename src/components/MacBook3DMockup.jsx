import React, { useMemo } from 'react';
import { Wifi, BatteryFull } from 'lucide-react';

const W0 = 764; // Top (hinge) deck width
const W1 = 924; // Bottom (front) deck width
const Y0 = 486; // Top (hinge) Y
const Y1 = 686; // Bottom (front) Y
const CX = 500;

/**
 * Projects normalized deck coordinates (u in [0..1], v in [0..1])
 * onto the 1-point perspective aluminum keyboard deck.
 */
const projectDeck = (u, v) => {
  // Subtle perspective foreshortening so back rows appear naturally narrower in depth
  const vs = v / (1 + 0.16 * (1 - v));
  const y = Y0 + vs * (Y1 - Y0);
  const halfW = (W0 + (W1 - W0) * vs) / 2;
  const x = CX + (u - 0.5) * 2 * halfW;
  return [x, y];
};

const polyPoints = (u1, v1, u2, v2) => {
  const [x1, y1] = projectDeck(u1, v1);
  const [x2, y2] = projectDeck(u2, v1);
  const [x3, y3] = projectDeck(u2, v2);
  const [x4, y4] = projectDeck(u1, v2);
  return `${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)} ${x3.toFixed(1)},${y3.toFixed(1)} ${x4.toFixed(1)},${y4.toFixed(1)}`;
};

// Authentic 6-row MacBook Pro ANSI keyboard layout (relative key widths per row)
const KEYBOARD_ROWS = [
  { height: 0.72, keys: [1.45, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.05] },
  { height: 1.0, keys: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5] },
  { height: 1.0, keys: [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1] },
  { height: 1.0, keys: [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.75] },
  { height: 1.0, keys: [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25] },
  { height: 1.0, keys: [1, 1, 1, 1.25, 5.0, 1.25, 1, 1, 1, 1] },
];

export const MacBook3DMockup = ({
  screenSrc = '/media/instagram-screen.jpg',
  screenAlt = 'Qovun Sayli Instagram page',
  urlLabel = 'instagram.com/qovunsayli',
}) => {
  const { keys, speakerDots, wellPoints, trackpadPoints, deckPoints } = useMemo(() => {
    const kU1 = 0.145;
    const kU2 = 0.855;
    const kV1 = 0.085;
    const kV2 = 0.545;

    const totalRowWeight = KEYBOARD_ROWS.reduce((acc, r) => acc + r.height, 0);
    const vGap = 0.011;
    const usableV = kV2 - kV1 - vGap * (KEYBOARD_ROWS.length - 1);

    const computedKeys = [];
    let curV = kV1;

    KEYBOARD_ROWS.forEach((row, rIdx) => {
      const rowH = (row.height / totalRowWeight) * usableV;
      const totalUWeight = row.keys.reduce((acc, w) => acc + w, 0);
      const uGap = 0.0055;
      const usableU = kU2 - kU1 - uGap * (row.keys.length - 1);

      let curU = kU1;
      row.keys.forEach((kw, kIdx) => {
        const keyW = (kw / totalUWeight) * usableU;
        const isLastRowArrows = rIdx === KEYBOARD_ROWS.length - 1 && kIdx >= row.keys.length - 3;

        if (isLastRowArrows && kIdx === row.keys.length - 2) {
          // Split middle arrow column into Up + Down half-height keys
          const midV = curV + rowH * 0.5;
          computedKeys.push({
            id: `r${rIdx}-k${kIdx}-up`,
            points: polyPoints(curU, curV, curU + keyW, midV - 0.003),
            topEdge: [projectDeck(curU, curV), projectDeck(curU + keyW, curV)],
          });
          computedKeys.push({
            id: `r${rIdx}-k${kIdx}-dn`,
            points: polyPoints(curU, midV + 0.003, curU + keyW, curV + rowH),
            topEdge: [projectDeck(curU, midV + 0.003), projectDeck(curU + keyW, midV + 0.003)],
          });
        } else if (isLastRowArrows) {
          // Left and Right half-height arrow keys aligned to bottom half
          const midV = curV + rowH * 0.5;
          computedKeys.push({
            id: `r${rIdx}-k${kIdx}`,
            points: polyPoints(curU, midV + 0.003, curU + keyW, curV + rowH),
            topEdge: [projectDeck(curU, midV + 0.003), projectDeck(curU + keyW, midV + 0.003)],
          });
        } else {
          const isTouchId = rIdx === 0 && kIdx === row.keys.length - 1;
          computedKeys.push({
            id: `r${rIdx}-k${kIdx}`,
            points: polyPoints(curU, curV, curU + keyW, curV + rowH),
            topEdge: [projectDeck(curU, curV), projectDeck(curU + keyW, curV)],
            isTouchId,
          });
        }
        curU += keyW + uGap;
      });
      curV += rowH + vGap;
    });

    // Subtle left & right perforated speaker grilles
    const dots = [];
    const grilleCols = 6;
    const grilleRows = 16;
    for (let r = 0; r < grilleRows; r++) {
      const v = 0.095 + (r / (grilleRows - 1)) * 0.435;
      for (let c = 0; c < grilleCols; c++) {
        const uLeft = 0.048 + (c / (grilleCols - 1)) * 0.064;
        const uRight = 0.888 + (c / (grilleCols - 1)) * 0.064;
        const [lx, ly] = projectDeck(uLeft, v);
        const [rx, ry] = projectDeck(uRight, v);
        dots.push({ id: `l-${r}-${c}`, x: lx, y: ly });
        dots.push({ id: `r-${r}-${c}`, x: rx, y: ry });
      }
    }

    return {
      keys: computedKeys,
      speakerDots: dots,
      wellPoints: polyPoints(0.136, 0.068, 0.864, 0.564),
      trackpadPoints: polyPoints(0.315, 0.60, 0.685, 0.945),
      deckPoints: polyPoints(0, 0, 1, 1),
    };
  }, []);

  return (
    <div className="relative w-full aspect-[1000/745] select-none">
      {/* Live Screen Aperture (aligned precisely to SVG inner screen: x=132..868, y=30..458) */}
      <div
        className="absolute z-10 overflow-hidden bg-[#0E1012] flex flex-col rounded-[4px]"
        style={{
          left: '13.2%',
          top: '4.03%',
          width: '73.6%',
          height: '57.45%',
        }}
      >
        {/* Slim macOS Menu / Safari Header Bar */}
        <div
          className="h-[6.2%] w-full bg-[#F5F6F8] border-b border-black/10 px-2.5 flex items-center justify-between text-[7px] sm:text-[8.5px] font-semibold text-[#1F2937] shrink-0"
          aria-hidden="true"
        >
          <div className="flex items-center gap-2">
            <span className="font-black">Safari</span>
            <span className="text-[#6B7280] hidden sm:inline">{urlLabel}</span>
          </div>
          <div className="flex items-center gap-1.5 text-[#374151]">
            <Wifi className="w-2.5 h-2.5" />
            <BatteryFull className="w-3 h-3" />
          </div>
        </div>

        {/* Instagram Desktop Screenshot */}
        <div className="relative flex-1 w-full overflow-hidden bg-white">
          <img
            src={screenSrc}
            alt={screenAlt}
            loading="lazy"
            className="w-full h-full object-cover object-[50%_top] transition-transform duration-700 ease-out group-hover:scale-[1.025]"
          />
        </div>

        {/* Iconic Diagonal Screen Glass Reflection Sheen */}
        <div
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            background:
              'linear-gradient(112deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.08) 38%, rgba(255,255,255,0) 38.4%)',
          }}
          aria-hidden="true"
        />

        {/* MacBook Pro Centered Top Notch */}
        <div
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 z-30 w-[10.8%] h-[4.6%] bg-[#0B0C0E] rounded-b-[5px] flex items-center justify-center"
          aria-hidden="true"
        >
          <span className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-[#1C2A44] ring-1 ring-white/10" />
        </div>
      </div>

      {/* Photorealistic 3D Open MacBook Pro Hardware SVG */}
      <svg
        viewBox="0 0 1000 745"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-0 w-full h-full block pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          {/* Grounded ambient studio floor shadow */}
          <radialGradient id="mb-floor-shadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0D0B07" stopOpacity="0.52" />
            <stop offset="55%" stopColor="#0D0B07" stopOpacity="0.28" />
            <stop offset="85%" stopColor="#0D0B07" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#0D0B07" stopOpacity="0" />
          </radialGradient>

          {/* Display outer aluminum rim */}
          <linearGradient id="mb-lid-rim" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F5F7FA" />
            <stop offset="35%" stopColor="#D3D7DD" />
            <stop offset="70%" stopColor="#B8BEC7" />
            <stop offset="100%" stopColor="#E4E7EC" />
          </linearGradient>

          {/* Aluminum keyboard deck surface */}
          <linearGradient id="mb-deck-surface" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor="#C8CDD4" />
            <stop offset="8%" stopColor="#E5E8EC" />
            <stop offset="52%" stopColor="#F1F3F5" />
            <stop offset="88%" stopColor="#E4E7EC" />
            <stop offset="100%" stopColor="#CFD4DC" />
          </linearGradient>

          {/* Side highlight vignette on aluminum deck */}
          <linearGradient id="mb-deck-sides" x1="0" y1="0.5" x2="1" y2="0.5">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
            <stop offset="6%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="94%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.4" />
          </linearGradient>

          {/* Front 3D chassis metallic lip */}
          <linearGradient id="mb-front-lip" x1="0" y1="0.5" x2="1" y2="0.5">
            <stop offset="0%" stopColor="#9FA6B0" />
            <stop offset="6%" stopColor="#DFE3E8" />
            <stop offset="22%" stopColor="#C4C9D1" />
            <stop offset="50%" stopColor="#D8DCE2" />
            <stop offset="78%" stopColor="#C4C9D1" />
            <stop offset="94%" stopColor="#DFE3E8" />
            <stop offset="100%" stopColor="#99A0AA" />
          </linearGradient>

          {/* Lower bevel under front lip */}
          <linearGradient id="mb-bottom-bevel" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor="#8A919C" />
            <stop offset="100%" stopColor="#585E67" />
          </linearGradient>

          {/* Recessed hinge bar */}
          <linearGradient id="mb-hinge" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor="#090A0C" />
            <stop offset="45%" stopColor="#2A2D32" />
            <stop offset="100%" stopColor="#121316" />
          </linearGradient>

          {/* Keycap matte dark gradient */}
          <linearGradient id="mb-key-fill" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor="#262A30" />
            <stop offset="100%" stopColor="#17191D" />
          </linearGradient>

          {/* Force Touch Trackpad recessed silver */}
          <linearGradient id="mb-trackpad" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor="#D7DBE1" />
            <stop offset="50%" stopColor="#E2E5EA" />
            <stop offset="100%" stopColor="#DBDDE3" />
          </linearGradient>

          {/* Thumb scoop cutout */}
          <linearGradient id="mb-thumb-scoop" x1="0" y1="0.5" x2="1" y2="0.5">
            <stop offset="0%" stopColor="#7C838D" />
            <stop offset="20%" stopColor="#B8BEC7" />
            <stop offset="50%" stopColor="#CED3DB" />
            <stop offset="80%" stopColor="#B8BEC7" />
            <stop offset="100%" stopColor="#7C838D" />
          </linearGradient>

          <filter id="mb-soft-blur" x="-15%" y="-40%" width="130%" height="180%">
            <feGaussianBlur stdDeviation="11" />
          </filter>
        </defs>

        {/* Grounded Studio Shadows */}
        <ellipse cx="500" cy="716" rx="462" ry="26" fill="url(#mb-floor-shadow)" />
        <rect
          x="52"
          y="700"
          width="896"
          height="14"
          rx="7"
          fill="#0B0906"
          opacity="0.45"
          filter="url(#mb-soft-blur)"
        />

        {/* Rubber Feet */}
        <rect x="86" y="705" width="44" height="5" rx="2.5" fill="#2A2D32" />
        <rect x="870" y="705" width="44" height="5" rx="2.5" fill="#2A2D32" />

        {/* ================= DISPLAY LID ASSEMBLY ================= */}
        {/* Outer Brushed Silver Rim */}
        <path
          d="M136 16 H864 Q882 16 882 34 V486 H118 V34 Q118 16 136 16 Z"
          fill="url(#mb-lid-rim)"
        />
        {/* Jet-Black Glass Bezel */}
        <path
          d="M137 19 H863 Q879 19 879 35 V484 H121 V35 Q121 19 137 19 Z"
          fill="#0C0D0F"
        />
        {/* Subtle Inner Bezel Sheen Line */}
        <path
          d="M138 20.5 H862 Q877.5 20.5 877.5 36 V482 H122.5 V36 Q122.5 20.5 138 20.5 Z"
          stroke="rgba(255,255,255,0.09)"
          strokeWidth="1"
          fill="none"
        />

        {/* Lower Chin Strip under Display */}
        <rect x="132" y="458" width="736" height="25" fill="#101215" />

        {/* ================= HINGE ================= */}
        <rect x="148" y="480" width="704" height="12" rx="3" fill="url(#mb-hinge)" />

        {/* ================= 3D PERSPECTIVE SILVER KEYBOARD DECK ================= */}
        {/* Main Aluminum Top Deck Surface */}
        <polygon points={deckPoints} fill="url(#mb-deck-surface)" />
        <polygon points={deckPoints} fill="url(#mb-deck-sides)" />

        {/* Subtle Top Edge Shadow from Display Hinge */}
        <polygon
          points={polyPoints(0, 0, 1, 0.045)}
          fill="#000000"
          opacity="0.12"
        />

        {/* Left & Right Perforated Speaker Grilles */}
        <g fill="#7C838E" opacity="0.48">
          {speakerDots.map((dot) => (
            <circle key={dot.id} cx={dot.x.toFixed(1)} cy={dot.y.toFixed(1)} r="1.25" />
          ))}
        </g>

        {/* Recessed Black Keyboard Well */}
        <polygon
          points={wellPoints}
          fill="#111316"
          stroke="#A6ACB5"
          strokeWidth="1.2"
        />

        {/* 6-Row Perspective Keyboard Keys */}
        <g>
          {keys.map((key) => (
            <g key={key.id}>
              <polygon
                points={key.points}
                fill="url(#mb-key-fill)"
                stroke="#0B0C0E"
                strokeWidth="0.8"
                strokeLinejoin="round"
              />
              {/* Subtle top-edge specular light reflection from the display */}
              <line
                x1={key.topEdge[0][0].toFixed(1)}
                y1={key.topEdge[0][1].toFixed(1)}
                x2={key.topEdge[1][0].toFixed(1)}
                y2={key.topEdge[1][1].toFixed(1)}
                stroke="rgba(255,255,255,0.13)"
                strokeWidth="0.7"
              />
              {key.isTouchId && (
                <circle
                  cx={((key.topEdge[0][0] + key.topEdge[1][0]) / 2).toFixed(1)}
                  cy={(key.topEdge[0][1] + 5.5).toFixed(1)}
                  r="3.2"
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth="0.8"
                  fill="none"
                />
              )}
            </g>
          ))}
        </g>

        {/* Force Touch Trackpad */}
        <polygon
          points={trackpadPoints}
          fill="url(#mb-trackpad)"
          stroke="#B9BFC8"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />

        {/* Crisp Front Top-Edge Specular Catchlight */}
        <line
          x1="38"
          y1="686"
          x2="962"
          y2="686"
          stroke="rgba(255,255,255,0.85)"
          strokeWidth="1.3"
        />

        {/* ================= 3D FRONT CHASSIS LIP ================= */}
        {/* Main Front Aluminum Face */}
        <path
          d="M38 686 H962 V697 Q962 704 953 704 H47 Q38 704 38 697 Z"
          fill="url(#mb-front-lip)"
        />

        {/* Lower Undercut Bevel */}
        <path
          d="M46 703 H954 Q949 708 938 708 H62 Q51 708 46 703 Z"
          fill="url(#mb-bottom-bevel)"
        />

        {/* Centered Thumb-Opening Scoop Notch */}
        <path
          d="M442 686 H558 V690 Q558 695 550 695 H450 Q442 695 442 690 Z"
          fill="url(#mb-thumb-scoop)"
          stroke="#959CA6"
          strokeWidth="0.7"
        />
      </svg>
    </div>
  );
};
