import React from 'react';

/**
 * Architectural fine-line drawing ("chizma") of ancient Khiva's Ichan Qala skyline:
 * Fortress walls, Ota Darvoza gate, Kalta Minor, Madrasa arcade,
 * tall soaring Islom Xo'ja Minaret, Pahlavon Mahmud Dome, and distant Juma Minaret.
 * Designed to anchor flush on the exact bottom edge of the Hero viewport.
 */
export const KhivaSkylineDrawing = ({ className = '' }) => {
  return (
    <div
      className={`pointer-events-none select-none ${className}`}
      style={{
        maskImage:
          'linear-gradient(to bottom, black 0%, black 50%, rgba(0, 0, 0, 0.55) 76%, transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(to bottom, black 0%, black 50%, rgba(0, 0, 0, 0.55) 76%, transparent 100%)',
      }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 310"
        fill="none"
        preserveAspectRatio="xMidYMax meet"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto block"
      >
        <defs>
          {/* Left & center-left prominent, smoothly softening behind the elder on the right */}
          <linearGradient id="khiva-skyline-fade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="white" stopOpacity="0" />
            <stop offset="4%" stopColor="white" stopOpacity="0.88" />
            <stop offset="8%" stopColor="white" stopOpacity="0.95" />
            <stop offset="52%" stopColor="white" stopOpacity="0.92" />
            <stop offset="70%" stopColor="white" stopOpacity="0.52" />
            <stop offset="86%" stopColor="white" stopOpacity="0.2" />
            <stop offset="96%" stopColor="white" stopOpacity="0.04" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </linearGradient>

          {/* Subtle translucent architectural wash inside monuments */}
          <linearGradient id="khiva-fill-wash" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.09" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0.02" />
          </linearGradient>

          <mask id="khiva-skyline-mask">
            <rect width="1440" height="310" fill="url(#khiva-skyline-fade)" />
          </mask>
        </defs>

        <g
          mask="url(#khiva-skyline-mask)"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* ================= 1. FAR-LEFT ICHAN QALA FORTRESS WALL & BASTION ================= */}
          <path
            d="M0 308 V246 H26 L34 214 H76 L84 246 H118 V308"
            fill="url(#khiva-fill-wash)"
            strokeWidth="1.3"
          />
          {/* Fortress crenellations */}
          <path
            d="M4 246 V239 Q8 234 12 239 V246 M15 246 V239 Q19 234 23 239 V246 M38 214 V207 Q43 202 48 207 V214 M50 214 V207 Q55 202 60 207 V214 M62 214 V207 Q67 202 72 207 V214 M88 246 V239 Q93 234 98 239 V246 M102 246 V239 Q107 234 112 239 V246"
            strokeWidth="1"
          />
          <path
            d="M37 232 H73 M35 252 H75 M34 274 H76 M6 268 H26 M88 268 H114"
            strokeWidth="0.7"
            strokeDasharray="6 5"
            opacity="0.55"
          />

          {/* ================= 2. OTA DARVOZA GATEHOUSE ================= */}
          {/* Left guldasta corner tower */}
          <path
            d="M118 308 L125 154 H153 L156 308"
            fill="url(#khiva-fill-wash)"
            strokeWidth="1.35"
          />
          <path
            d="M125 154 Q139 135 153 154 M139 139 V128"
            strokeWidth="1.25"
          />
          <path
            d="M125 170 H153 M124 192 H154 M123 230 H155 M122 268 H155"
            strokeWidth="0.85"
            opacity="0.75"
          />
          <path
            d="M133 166 V158 Q139 154 145 158 V166"
            strokeWidth="0.95"
          />

          {/* Grand Central Peshtoq Portal */}
          <path
            d="M156 308 V160 H244 V308"
            fill="url(#khiva-fill-wash)"
            strokeWidth="1.4"
          />
          <rect x="164" y="168" width="72" height="140" strokeWidth="0.9" opacity="0.7" />
          {/* Grand pointed Uzbek gateway arch */}
          <path
            d="M172 308 V232 Q172 198 200 184 Q228 198 228 232 V308"
            strokeWidth="1.4"
          />
          <path
            d="M181 308 V242 Q181 214 200 203 Q219 214 219 242 V308"
            strokeWidth="1.05"
            opacity="0.82"
          />
          <path
            d="M189 308 V266 Q189 252 200 247 Q211 252 211 266 V308"
            strokeWidth="0.95"
            opacity="0.72"
          />
          <line x1="164" y1="178" x2="236" y2="178" strokeWidth="0.75" opacity="0.6" />

          {/* Right guldasta corner tower */}
          <path
            d="M244 308 L247 154 H275 L282 308"
            fill="url(#khiva-fill-wash)"
            strokeWidth="1.35"
          />
          <path
            d="M247 154 Q261 135 275 154 M261 139 V128"
            strokeWidth="1.25"
          />
          <path
            d="M247 170 H275 M246 192 H276 M245 230 H277 M245 268 H278"
            strokeWidth="0.85"
            opacity="0.75"
          />
          <path
            d="M255 166 V158 Q261 154 267 158 V166"
            strokeWidth="0.95"
          />

          {/* Connecting arched wall */}
          <path
            d="M282 308 V236 H312 V308"
            fill="url(#khiva-fill-wash)"
            strokeWidth="1.15"
          />
          <path
            d="M289 308 V260 Q297 248 305 260 V308"
            strokeWidth="0.9"
            opacity="0.72"
          />

          {/* ================= 3. KALTA MINOR MINARET (TALLER ICONIC BANDED DRUM) ================= */}
          <path
            d="M310 308 L322 92 H388 L400 308"
            fill="url(#khiva-fill-wash)"
            strokeWidth="1.5"
          />
          {/* Crown cornice */}
          <path d="M318 92 H392 M319 98 H391 M320 105 H390" strokeWidth="1.2" />
          {/* Top blind arcade niches */}
          <path
            d="M326 125 V113 Q332 107 338 113 V125 M341 125 V113 Q347 107 353 113 V125 M357 125 V113 Q363 107 369 113 V125 M372 125 V113 Q378 107 384 113 V125"
            strokeWidth="1"
          />
          {/* Horizontal glazed tile bands */}
          <path
            d="M319 127 H391 M318 134 H392 M317 154 H393 M316 161 H394 M315 186 H395 M314 193 H396 M313 220 H397 M312 227 H398 M311 256 H399 M310 263 H400"
            strokeWidth="0.95"
            opacity="0.86"
          />
          {/* Geometric chevron / diamond bands */}
          <path
            d="M319 144 L328 137 L337 144 L346 137 L355 144 L364 137 L373 144 L382 137 L391 144"
            strokeWidth="0.9"
            opacity="0.72"
          />
          <path
            d="M316 173 L325 166 L334 173 L343 166 L352 173 L361 166 L370 173 L379 166 L388 173 L394 168"
            strokeWidth="0.9"
            opacity="0.68"
          />
          <path
            d="M314 206 L323 199 L332 206 L341 199 L350 206 L359 199 L368 206 L377 199 L386 206 L396 199"
            strokeWidth="0.9"
            opacity="0.62"
          />
          <path
            d="M336 127 L330 308 M355 127 V308 M374 127 L380 308"
            strokeWidth="0.65"
            opacity="0.35"
          />

          {/* ================= 4. MUHAMMAD AMINXON MADRASA ARCADE ================= */}
          <path
            d="M400 308 V204 H456 V164 H518 V204 H572 V308"
            fill="url(#khiva-fill-wash)"
            strokeWidth="1.3"
          />
          {/* Central Madrasa Peshtoq */}
          <rect x="462" y="171" width="50" height="137" strokeWidth="0.9" opacity="0.68" />
          <path
            d="M469 308 V226 Q469 198 487 187 Q505 198 505 226 V308"
            strokeWidth="1.25"
          />
          <path
            d="M477 308 V244 Q477 226 487 219 Q497 226 497 244 V308"
            strokeWidth="0.95"
            opacity="0.72"
          />
          {/* Two-story hujra arches left */}
          <line x1="400" y1="254" x2="456" y2="254" strokeWidth="0.95" opacity="0.75" />
          <path
            d="M407 251 V226 Q414 215 421 226 V251 M425 251 V226 Q432 215 439 226 V251 M442 251 V226 Q448 215 454 226 V251"
            strokeWidth="1"
          />
          <path
            d="M407 308 V276 Q414 264 421 276 V308 M425 308 V276 Q432 264 439 276 V308 M442 308 V276 Q448 264 454 276 V308"
            strokeWidth="1"
          />
          {/* Two-story hujra arches right */}
          <line x1="518" y1="254" x2="572" y2="254" strokeWidth="0.95" opacity="0.75" />
          <path
            d="M523 251 V226 Q529 215 535 226 V251 M539 251 V226 Q545 215 551 226 V251 M555 251 V226 Q561 215 567 226 V251"
            strokeWidth="1"
          />
          <path
            d="M523 308 V276 Q529 264 535 276 V308 M539 308 V276 Q545 264 551 276 V308 M555 308 V276 Q561 264 567 276 V308"
            strokeWidth="1"
          />

          {/* ================= 5. ISLOM XO'JA MINARET (TALL SOARING CENTERPIECE) ================= */}
          <path
            d="M584 308 L599 66 H625 L640 308"
            fill="url(#khiva-fill-wash)"
            strokeWidth="1.5"
          />
          {/* Flared muqarnas cornice */}
          <path
            d="M593 66 L599 74 H625 L631 66 H593 Z"
            fill="url(#khiva-fill-wash)"
            strokeWidth="1.2"
          />
          {/* Lantern sherefe pavilion */}
          <path
            d="M599 66 V42 H625 V66"
            fill="url(#khiva-fill-wash)"
            strokeWidth="1.25"
          />
          <path
            d="M603 66 V52 Q607 47 611 52 V66 M613 66 V52 Q617 47 621 52 V66"
            strokeWidth="0.95"
          />
          {/* Pointed lantern dome + tall finial spire reaching high into sky */}
          <path
            d="M598 42 Q612 20 626 42"
            fill="url(#khiva-fill-wash)"
            strokeWidth="1.3"
          />
          <line x1="612" y1="26" x2="612" y2="8" strokeWidth="1.3" />
          <circle cx="612" cy="18" r="2.6" strokeWidth="1.05" />
          {/* Iconic alternating brick & glazed tile bands */}
          <path
            d="M598 86 H626 M597 106 H627 M596 128 H628 M595 150 H629 M593 174 H631 M592 200 H632 M590 226 H634 M588 254 H636 M586 282 H638"
            strokeWidth="0.95"
            opacity="0.85"
          />
          <path
            d="M598 94 H626 M596 136 H628 M593 182 H631 M590 234 H634 M587 262 H637"
            strokeWidth="0.7"
            strokeDasharray="3 3"
            opacity="0.6"
          />

          {/* ================= 6. PAHLAVON MAHMUD MAUSOLEUM & GRAND DOME ================= */}
          {/* Left courtyard wing */}
          <path
            d="M640 308 V232 H690 V308"
            fill="url(#khiva-fill-wash)"
            strokeWidth="1.2"
          />
          <path
            d="M648 308 V262 Q657 248 666 262 V308 M670 308 V262 Q678 248 686 262 V308"
            strokeWidth="0.95"
            opacity="0.75"
          />

          {/* Main Mausoleum Drum & Chamber */}
          <path
            d="M690 308 V176 H802 V308"
            fill="url(#khiva-fill-wash)"
            strokeWidth="1.4"
          />
          {/* Majestic tall pointed Khiva dome */}
          <path
            d="M696 176 C694 136 714 106 746 86 C778 106 798 136 796 176"
            fill="url(#khiva-fill-wash)"
            strokeWidth="1.5"
          />
          {/* Ornate finial spire */}
          <line x1="746" y1="86" x2="746" y2="60" strokeWidth="1.35" />
          <circle cx="746" cy="72" r="3" strokeWidth="1.1" />
          <circle cx="746" cy="80" r="2" strokeWidth="1" />
          {/* Dome meridian rib lines */}
          <path
            d="M746 86 V176 M746 86 C726 114 716 144 718 176 M746 86 C766 114 776 144 774 176"
            strokeWidth="0.85"
            opacity="0.58"
          />
          {/* Drum ornamental collar & grand arch */}
          <path d="M690 186 H802 M690 200 H802" strokeWidth="0.95" opacity="0.78" />
          <path
            d="M708 308 V238 Q708 214 746 204 Q784 214 784 238 V308"
            strokeWidth="1.25"
          />
          <path
            d="M722 308 V254 Q722 234 746 226 Q770 234 770 254 V308"
            strokeWidth="0.95"
            opacity="0.72"
          />

          {/* Companion Dome Wing */}
          <path
            d="M802 308 V220 H864 V308"
            fill="url(#khiva-fill-wash)"
            strokeWidth="1.2"
          />
          <path
            d="M808 220 C810 192 823 178 833 170 C843 178 856 192 858 220"
            fill="url(#khiva-fill-wash)"
            strokeWidth="1.25"
          />
          <line x1="833" y1="170" x2="833" y2="158" strokeWidth="1.15" />
          <path
            d="M816 308 V262 Q833 246 850 262 V308"
            strokeWidth="0.95"
            opacity="0.72"
          />

          {/* ================= 7. DISTANT CONTINUING SKYLINE (SOFTLY TAPERING RIGHT) ================= */}
          <path
            d="M864 308 V242 H982 V308"
            fill="url(#khiva-fill-wash)"
            strokeWidth="1.15"
          />
          <path
            d="M876 308 V270 Q886 258 896 270 V308 M906 308 V270 Q916 258 926 270 V308 M936 308 V270 Q946 258 956 270 V308 M962 308 V270 Q971 258 980 270 V308"
            strokeWidth="0.85"
            opacity="0.7"
          />

          {/* Distant Juma Minaret */}
          <path
            d="M990 308 L999 138 H1017 L1026 308"
            fill="url(#khiva-fill-wash)"
            strokeWidth="1.2"
          />
          <path
            d="M997 138 Q1008 122 1019 138 M1008 126 V116"
            strokeWidth="1.1"
          />
          <path
            d="M998 162 H1018 M996 194 H1020 M994 230 H1022 M992 268 H1024"
            strokeWidth="0.8"
            opacity="0.7"
          />

          {/* Distant domes & eastern fortress wall */}
          <path
            d="M1026 308 V238 H1118 V308"
            fill="url(#khiva-fill-wash)"
            strokeWidth="1.1"
          />
          <path
            d="M1044 238 C1048 216 1060 204 1072 198 C1084 204 1096 216 1100 238"
            fill="url(#khiva-fill-wash)"
            strokeWidth="1.1"
          />
          <path
            d="M1118 308 V252 H1196 L1202 228 H1238 L1244 252 H1354 L1360 236 H1392 L1398 252 H1440 V308"
            fill="url(#khiva-fill-wash)"
            strokeWidth="1.1"
          />

          {/* ================= 8. SUBTLE CELESTIAL ACCENTS ================= */}
          <g strokeWidth="0.95" opacity="0.58">
            <path d="M278 82 V96 M271 89 H285" />
            <path d="M482 72 V84 M476 78 H488" />
            <path d="M694 46 V58 M688 52 H700" />
            <circle cx="412" cy="58" r="1.5" fill="currentColor" stroke="none" />
            <circle cx="556" cy="44" r="1.4" fill="currentColor" stroke="none" />
          </g>
        </g>
      </svg>
    </div>
  );
};
