import React from 'react';

/**
 * Flagship Natural-Titanium Smartphone Mockup
 * Displays a crisp full-bleed portrait Instagram screenshot inside a slim
 * brushed-titanium & OLED glass frame with Dynamic Island and side hardware buttons.
 */
export const PhoneMockup = ({
  screenSrc = '/media/instagram-phone.webp',
  screenAlt = 'Travel to Khorezm Instagram page',
}) => {
  return (
    <div className="relative w-full select-none transition-transform duration-500 ease-out group-hover:-translate-y-1.5">
      {/* Grounded Studio Contact Shadow */}
      <div
        className="pointer-events-none absolute -inset-x-4 -bottom-5 h-10 rounded-full blur-2xl opacity-35 dark:opacity-60 transition-opacity duration-500 group-hover:opacity-45"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(15, 11, 6, 0.72) 0%, rgba(15, 11, 6, 0.25) 55%, transparent 100%)',
        }}
        aria-hidden="true"
      />

      {/* Left Side Hardware Buttons: Action + Volume Up/Down */}
      <div
        className="pointer-events-none absolute -left-[2.5px] top-[15.5%] w-[3px] h-[5%] rounded-l-[2px]"
        style={{
          background: 'linear-gradient(180deg, #D9D1C7 0%, #9E958A 50%, #C7BEB3 100%)',
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -left-[2.5px] top-[23.5%] w-[3px] h-[8.5%] rounded-l-[2px]"
        style={{
          background: 'linear-gradient(180deg, #D9D1C7 0%, #9E958A 50%, #C7BEB3 100%)',
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -left-[2.5px] top-[34%] w-[3px] h-[8.5%] rounded-l-[2px]"
        style={{
          background: 'linear-gradient(180deg, #D9D1C7 0%, #9E958A 50%, #C7BEB3 100%)',
        }}
        aria-hidden="true"
      />

      {/* Right Side Hardware Button: Power */}
      <div
        className="pointer-events-none absolute -right-[2.5px] top-[26.5%] w-[3px] h-[12%] rounded-r-[2px]"
        style={{
          background: 'linear-gradient(180deg, #D9D1C7 0%, #9E958A 50%, #C7BEB3 100%)',
        }}
        aria-hidden="true"
      />

      {/* Brushed Natural-Titanium Outer Chassis */}
      <div
        className="relative z-10 w-full aspect-[590/1280] rounded-[42px] sm:rounded-[46px] p-[3px] sm:p-[3.5px]"
        style={{
          background:
            'linear-gradient(145deg, #E5DDD3 0%, #BEB4A7 22%, #92887C 50%, #CFC7BC 78%, #A59B8F 100%)',
          boxShadow:
            '0 28px 55px -18px rgba(15, 11, 5, 0.36), 0 10px 24px -8px rgba(15, 11, 5, 0.22), inset 0 1px 1px rgba(255,255,255,0.85), inset 0 -1px 1px rgba(0,0,0,0.2)',
        }}
      >
        {/* Ultra-Slim Jet-Black Glass Bezel */}
        <div
          className="relative w-full h-full rounded-[39px] sm:rounded-[43px] bg-[#0B0C0F] p-[7.5px] sm:p-[9px]"
          style={{
            boxShadow:
              'inset 0 0 0 0.75px rgba(255,255,255,0.12), inset 0 1px 2px rgba(255,255,255,0.06)',
          }}
        >
          {/* Full-Bleed Rounded OLED Screen */}
          <div className="relative w-full h-full rounded-[32px] sm:rounded-[35px] overflow-hidden bg-white ring-1 ring-black/25">
            {/* Dynamic Island Pill */}
            <div
              className="pointer-events-none absolute top-[1.7%] left-1/2 -translate-x-1/2 z-20 w-[28.5%] h-[3.05%] rounded-full bg-[#090A0D] flex items-center justify-end pr-[7%] shadow-xs"
              aria-hidden="true"
            >
              <span className="h-[54%] aspect-square rounded-full bg-[#131C2E] ring-1 ring-white/10 flex items-center justify-center">
                <span className="w-[38%] h-[38%] rounded-full bg-[#4F7FD4]/70" />
              </span>
            </div>

            {/* @travelkhorezm Instagram Screen */}
            <img
              src={screenSrc}
              alt={screenAlt}
              loading="lazy"
              className="w-full h-full object-cover object-top block transition-transform duration-700 ease-out group-hover:scale-[1.015]"
            />

            {/* Subtle Anti-Reflective Glass Sheen */}
            <div
              className="pointer-events-none absolute inset-0 z-10"
              style={{
                background:
                  'linear-gradient(118deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.03) 34%, rgba(255,255,255,0) 34.6%)',
              }}
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
