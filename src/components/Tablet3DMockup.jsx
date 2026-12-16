import React from 'react';
import { Wifi, BatteryFull, Lock } from 'lucide-react';

/**
 * Sleek Minimalist Leaning-Back Flagship Tablet Mockup
 * Inspired by ultra-thin brushed-aluminum landscape tablets with symmetrical slim bezels,
 * subtle top-edge hardware buttons (silver volume rocker + signature accent power button),
 * gentle perspective lean, and grounded studio contact shadow.
 */
export const Tablet3DMockup = ({
  screenSrc = '/media/instagram-screen.jpg',
  screenAlt = 'Qovun Sayli Instagram page',
  urlLabel = 'instagram.com/qovunsayli',
}) => {
  return (
    <div className="relative w-full pt-2 pb-6 sm:pb-8 px-1 sm:px-3 select-none">
      {/* Grounded Studio Shadows Directly Beneath Resting Bottom Edge */}
      <div
        className="pointer-events-none absolute inset-x-[7%] bottom-2 sm:bottom-3 h-7 sm:h-9 rounded-full blur-[16px] sm:blur-[20px] opacity-45 dark:opacity-65 transition-all duration-500 ease-out group-hover:opacity-35 group-hover:scale-x-[1.03]"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(15, 11, 6, 0.72) 0%, rgba(15, 11, 6, 0.28) 55%, transparent 100%)',
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-[10%] bottom-[18px] sm:bottom-[26px] h-[7px] sm:h-[9px] rounded-full blur-[4px] opacity-60 dark:opacity-80 transition-all duration-500 ease-out group-hover:opacity-40"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(10, 8, 5, 0.75) 14%, rgba(10, 8, 5, 0.85) 50%, rgba(10, 8, 5, 0.75) 86%, transparent 100%)',
        }}
        aria-hidden="true"
      />

      {/* Subtle 3D Perspective Stage */}
      <div
        className="relative w-full"
        style={{
          perspective: '1500px',
          perspectiveOrigin: '50% 45%',
        }}
      >
        {/* Symmetrical Gently Leaning Tablet Body */}
        <div
          className="relative w-full aspect-[1.60/1] transition-transform duration-500 ease-out [transform:rotateX(-6.5deg)] group-hover:[transform:rotateX(-2.5deg)_translateY(-4px)]"
          style={{
            transformOrigin: '50% 85%',
          }}
        >
          {/* Top-Left Brushed Silver Volume Rocker */}
          <div
            className="pointer-events-none absolute -top-[2.5px] sm:-top-[3px] left-[10.5%] z-0 w-10 sm:w-14 h-[3px] sm:h-[3.5px] rounded-t-[3px]"
            style={{
              background:
                'linear-gradient(90deg, #9CA3AF 0%, #EEF1F5 28%, #D4DAE2 72%, #8F97A3 100%)',
              boxShadow: '0 -1px 2px rgba(0,0,0,0.12)',
            }}
            aria-hidden="true"
          />

          {/* Top-Right Signature Warm Accent Power Button */}
          <div
            className="pointer-events-none absolute -top-[2.5px] sm:-top-[3px] right-[11%] z-0 w-5 sm:w-7 h-[3px] sm:h-[3.5px] rounded-t-[3px]"
            style={{
              background:
                'linear-gradient(90deg, #C84D31 0%, #EE7354 35%, #E35D3E 75%, #B54127 100%)',
              boxShadow: '0 -1px 2px rgba(0,0,0,0.15)',
            }}
            aria-hidden="true"
          />

          {/* Subtle Top-Edge Metallic Depth Rim (catches overhead studio light) */}
          <div
            className="pointer-events-none absolute inset-x-[1.5px] -top-[1.5px] bottom-[2px] rounded-[21px] sm:rounded-[27px]"
            style={{
              background:
                'linear-gradient(180deg, #F4F6F9 0%, #C7CDD6 14%, #9AA2AE 100%)',
            }}
            aria-hidden="true"
          />

          {/* Machined Brushed-Silver Aluminum Outer Frame */}
          <div
            className="relative z-10 w-full h-full rounded-[20px] sm:rounded-[26px] p-[2.5px] sm:p-[3.5px]"
            style={{
              background:
                'linear-gradient(180deg, #F6F8FB 0%, #D9DFE7 22%, #C1C8D2 58%, #DDE2E9 88%, #AAB2BE 100%)',
              boxShadow:
                '0 18px 36px -16px rgba(15, 11, 5, 0.34), 0 4px 12px -4px rgba(15, 11, 5, 0.22), inset 0 1px 1px rgba(255,255,255,0.92), inset 0 -1px 1px rgba(0,0,0,0.18)',
            }}
          >
            {/* Ultra-Slim Uniform Jet-Black Glass Bezel */}
            <div
              className="relative w-full h-full rounded-[17.5px] sm:rounded-[22.5px] bg-[#0B0C0F] p-[7.5px] sm:p-[10.5px] flex flex-col"
              style={{
                boxShadow:
                  'inset 0 0 0 0.75px rgba(255,255,255,0.11), inset 0 1px 2px rgba(255,255,255,0.06)',
              }}
            >
              {/* Tiny Centered Landscape Front Camera Lens */}
              <div
                className="pointer-events-none absolute top-[2.5px] sm:top-[3.5px] left-1/2 -translate-x-1/2 z-30 flex items-center justify-center"
                aria-hidden="true"
              >
                <span className="w-[4.5px] h-[4.5px] sm:w-[5.5px] sm:h-[5.5px] rounded-full bg-[#151D2E] ring-1 ring-white/15 flex items-center justify-center">
                  <span className="w-[1.5px] h-[1.5px] sm:w-[2px] sm:h-[2px] rounded-full bg-[#5D8DE0]/75" />
                </span>
              </div>

              {/* Concentric Rounded Liquid Display */}
              <div className="relative flex-1 w-full rounded-[11px] sm:rounded-[14px] overflow-hidden bg-white flex flex-col ring-1 ring-black/35">
                {/* Whisper-Thin Tablet Status & URL Bar */}
                <div
                  className="h-[18px] sm:h-[22px] w-full bg-[#FAFAFB] border-b border-black/[0.06] px-2.5 sm:px-3.5 flex items-center justify-between text-[7px] sm:text-[8.5px] font-semibold text-[#1F2937] shrink-0"
                  aria-hidden="true"
                >
                  <span className="font-bold tracking-tight text-[#374151]">9:41</span>

                  <div className="flex items-center gap-1 px-2.5 py-[1px] rounded-full bg-black/[0.045] text-[#4B5563] text-[6.5px] sm:text-[8px] font-medium">
                    <Lock className="w-2 h-2 text-[#6B7280]" />
                    <span>{urlLabel}</span>
                  </div>

                  <div className="flex items-center gap-1.5 text-[#374151]">
                    <Wifi className="w-2.5 h-2.5" />
                    <BatteryFull className="w-3 h-3" />
                  </div>
                </div>

                {/* Live @qovunsayli Instagram Screen */}
                <div className="relative flex-1 w-full overflow-hidden bg-white">
                  <img
                    src={screenSrc}
                    alt={screenAlt}
                    loading="lazy"
                    className="w-full h-full object-cover object-[50%_top] transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                  />

                  {/* Minimalist Bottom Gesture Indicator */}
                  <div
                    className="pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 z-20 w-[22%] h-[3px] rounded-full bg-black/20"
                    aria-hidden="true"
                  />
                </div>

                {/* Subtle Anti-Reflective Glass Sheen */}
                <div
                  className="pointer-events-none absolute inset-0 z-20"
                  style={{
                    background:
                      'linear-gradient(116deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.05) 34%, rgba(255,255,255,0) 34.6%)',
                  }}
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
