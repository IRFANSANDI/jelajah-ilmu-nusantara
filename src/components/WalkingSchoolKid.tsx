import { useEffect, useRef } from 'react';
import { HeroStyleId } from '../game3d/inventoryData';

interface WalkingSchoolKidProps {
  heroStyle: HeroStyleId;
  className?: string;
}

interface KidPalette {
  skin: string;
  skinShade: string;
  hair: string;
  hairHighlight: string;
  shirt: string;
  shirtShade: string;
  uniformRed: string;
  uniformRedDark: string;
  backpack: string;
  backpackTrim: string;
  isGirl: boolean;
  hasHat: boolean;
  hasRibbon: boolean;
}

function getStudentPalette(heroStyle: HeroStyleId): KidPalette {
  switch (heroStyle) {
    case 'sari':
      return {
        skin: '#F5CBA7',
        skinShade: '#E0AC82',
        hair: '#1E1B4B',
        hairHighlight: '#312E81',
        shirt: '#FFFFFF',
        shirtShade: '#E2E8F0',
        uniformRed: '#DC2626',
        uniformRedDark: '#991B1B',
        backpack: '#0284C7',
        backpackTrim: '#FACC15',
        isGirl: true,
        hasHat: false,
        hasRibbon: true,
      };
    case 'nadia':
      return {
        skin: '#F7D5BA',
        skinShade: '#E3B896',
        hair: '#1E1B4B',
        hairHighlight: '#3730A3',
        shirt: '#FFFFFF',
        shirtShade: '#E2E8F0',
        uniformRed: '#DC2626',
        uniformRedDark: '#991B1B',
        backpack: '#7C3AED',
        backpackTrim: '#FDE047',
        isGirl: true,
        hasHat: false,
        hasRibbon: true,
      };
    case 'rafi':
      return {
        skin: '#E8B48A',
        skinShade: '#CF966B',
        hair: '#0F172A',
        hairHighlight: '#334155',
        shirt: '#FFFFFF',
        shirtShade: '#E2E8F0',
        uniformRed: '#DC2626',
        uniformRedDark: '#991B1B',
        backpack: '#EA580C',
        backpackTrim: '#FEF08A',
        isGirl: false,
        hasHat: true,
        hasRibbon: false,
      };
    case 'bima':
    default:
      return {
        skin: '#F1C29B',
        skinShade: '#D9A377',
        hair: '#1E293B',
        hairHighlight: '#475569',
        shirt: '#FFFFFF',
        shirtShade: '#E2E8F0',
        uniformRed: '#DC2626',
        uniformRedDark: '#991B1B',
        backpack: '#0284C7',
        backpackTrim: '#FACC15',
        isGirl: false,
        hasHat: true,
        hasRibbon: false,
      };
  }
}

/**
 * Full-body animated Indonesian elementary school student (SD putih-merah uniform)
 * with biomechanical walking gait: hip swing, knee bend, ankle pitch, opposite arm/elbow swing,
 * torso bounce, backpack sway, and animated ground markers.
 */
export function WalkingSchoolKid({
  heroStyle,
  className = '',
}: WalkingSchoolKidProps) {
  const palette = getStudentPalette(heroStyle);

  const bodyRef = useRef<SVGGElement | null>(null);
  const headRef = useRef<SVGGElement | null>(null);
  const packRef = useRef<SVGGElement | null>(null);
  const backLegRef = useRef<SVGGElement | null>(null);
  const backKneeRef = useRef<SVGGElement | null>(null);
  const frontLegRef = useRef<SVGGElement | null>(null);
  const frontKneeRef = useRef<SVGGElement | null>(null);
  const backArmRef = useRef<SVGGElement | null>(null);
  const backElbowRef = useRef<SVGGElement | null>(null);
  const frontArmRef = useRef<SVGGElement | null>(null);
  const frontElbowRef = useRef<SVGGElement | null>(null);
  const shadowRef = useRef<SVGEllipseElement | null>(null);
  const groundTrackRef = useRef<SVGGElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();
    let phase = 0;
    let groundOffset = 0;

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Cadence ~1.75 strides/sec for energetic cheerful elementary student walk
      phase += dt * 7.0;
      groundOffset = (groundOffset + dt * 92) % 64;

      // Primary leg swing (left/right opposite phase)
      const frontSwing = Math.sin(phase) * 26;
      const backSwing = Math.sin(phase + Math.PI) * 26;

      // Realistic knee flexion: leg bends backward during forward swing lift, straightens on heel strike
      const frontKneeBend = Math.max(0, -Math.cos(phase)) * 34 + 4;
      const backKneeBend = Math.max(0, -Math.cos(phase + Math.PI)) * 34 + 4;

      // Opposite arm swing (natural counter-balance)
      const frontArmSwing = Math.sin(phase + Math.PI) * 24;
      const backArmSwing = Math.sin(phase) * 24;
      const frontElbowBend = -12 - Math.max(0, Math.sin(phase + Math.PI)) * 18;
      const backElbowBend = -12 - Math.max(0, Math.sin(phase)) * 18;

      // Double-frequency vertical bounce & subtle forward lean
      const bounce = -Math.abs(Math.sin(phase)) * 4.2;
      const lean = 3 + Math.sin(phase * 2) * 1.4;
      const headBob = Math.sin(phase * 2 - 0.5) * 2.2;
      const packSway = Math.sin(phase * 2 - 0.8) * 2.8;
      const shadowScale = 0.94 + Math.abs(Math.cos(phase)) * 0.1;

      if (bodyRef.current) {
        bodyRef.current.setAttribute(
          'transform',
          `translate(0 ${bounce.toFixed(2)}) rotate(${lean.toFixed(2)} 110 112)`
        );
      }
      if (headRef.current) {
        headRef.current.setAttribute(
          'transform',
          `rotate(${headBob.toFixed(2)} 112 72)`
        );
      }
      if (packRef.current) {
        packRef.current.setAttribute(
          'transform',
          `rotate(${packSway.toFixed(2)} 96 108)`
        );
      }
      if (backLegRef.current) {
        backLegRef.current.setAttribute(
          'transform',
          `rotate(${backSwing.toFixed(2)} 110 132)`
        );
      }
      if (backKneeRef.current) {
        backKneeRef.current.setAttribute(
          'transform',
          `rotate(${backKneeBend.toFixed(2)} 110 156)`
        );
      }
      if (frontLegRef.current) {
        frontLegRef.current.setAttribute(
          'transform',
          `rotate(${frontSwing.toFixed(2)} 110 132)`
        );
      }
      if (frontKneeRef.current) {
        frontKneeRef.current.setAttribute(
          'transform',
          `rotate(${frontKneeBend.toFixed(2)} 110 156)`
        );
      }
      if (backArmRef.current) {
        backArmRef.current.setAttribute(
          'transform',
          `rotate(${backArmSwing.toFixed(2)} 112 96)`
        );
      }
      if (backElbowRef.current) {
        backElbowRef.current.setAttribute(
          'transform',
          `rotate(${backElbowBend.toFixed(2)} 112 114)`
        );
      }
      if (frontArmRef.current) {
        frontArmRef.current.setAttribute(
          'transform',
          `rotate(${frontArmSwing.toFixed(2)} 110 96)`
        );
      }
      if (frontElbowRef.current) {
        frontElbowRef.current.setAttribute(
          'transform',
          `rotate(${frontElbowBend.toFixed(2)} 110 114)`
        );
      }
      if (shadowRef.current) {
        shadowRef.current.setAttribute(
          'transform',
          `translate(110 184) scale(${shadowScale.toFixed(3)} 1) translate(-110 -184)`
        );
      }
      if (groundTrackRef.current) {
        groundTrackRef.current.setAttribute(
          'transform',
          `translate(${(-groundOffset).toFixed(2)} 0)`
        );
      }

      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <div
      className={`relative select-none flex items-center justify-center ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 240 200"
        className="w-full h-full overflow-visible"
        fill="none"
      >
        <defs>
          <clipPath id="gbl-path-clip">
            <rect x="8" y="170" width="224" height="24" rx="12" />
          </clipPath>
        </defs>

        {/* Scrolling Indonesian School Walkway */}
        <rect
          x="8"
          y="174"
          width="224"
          height="16"
          rx="8"
          fill="#E0F2FE"
          stroke="#BAE6FD"
          strokeWidth="2"
        />
        <g clipPath="url(#gbl-path-clip)">
          <g ref={groundTrackRef}>
            {[-1, 0, 1, 2, 3, 4].map((idx) => {
              const x = idx * 64 + 18;
              return (
                <g key={idx}>
                  <rect
                    x={x}
                    y="179"
                    width="24"
                    height="5"
                    rx="2.5"
                    fill="#7DD3FC"
                  />
                  <circle cx={x + 42} cy="181.5" r="2.5" fill="#38BDF8" />
                </g>
              );
            })}
          </g>
        </g>

        {/* Ground contact shadow */}
        <ellipse
          ref={shadowRef}
          cx="110"
          cy="184"
          rx="28"
          ry="5.5"
          fill="#0369A1"
          fillOpacity="0.22"
        />

        {/* Entire Character Body Group (with vertical stride bob & lean) */}
        <g ref={bodyRef}>
          {/* Back Arm */}
          <g ref={backArmRef}>
            {/* White short sleeve */}
            <rect
              x="104"
              y="92"
              width="14"
              height="18"
              rx="6"
              fill={palette.shirtShade}
              stroke="#1E3A8A"
              strokeWidth="2.4"
            />
            {/* Upper arm */}
            <rect
              x="106"
              y="104"
              width="10"
              height="13"
              rx="4.5"
              fill={palette.skinShade}
              stroke="#1E3A8A"
              strokeWidth="2.2"
            />
            <g ref={backElbowRef}>
              <rect
                x="106"
                y="113"
                width="9.5"
                height="16"
                rx="4.5"
                fill={palette.skinShade}
                stroke="#1E3A8A"
                strokeWidth="2.2"
              />
              <circle
                cx="111"
                cy="129"
                r="5"
                fill={palette.skinShade}
                stroke="#1E3A8A"
                strokeWidth="2.2"
              />
            </g>
          </g>

          {/* Back Leg */}
          <g ref={backLegRef}>
            {/* Red SD thigh/shorts leg */}
            <rect
              x="102"
              y="128"
              width="16"
              height="18"
              rx="6"
              fill={palette.uniformRedDark}
              stroke="#1E3A8A"
              strokeWidth="2.4"
            />
            {/* Lower thigh */}
            <rect
              x="104"
              y="142"
              width="12"
              height="15"
              rx="5"
              fill={palette.skinShade}
              stroke="#1E3A8A"
              strokeWidth="2.2"
            />
            <g ref={backKneeRef}>
              {/* Calf + white school sock */}
              <rect
                x="104.5"
                y="153"
                width="11"
                height="11"
                rx="4"
                fill={palette.skinShade}
                stroke="#1E3A8A"
                strokeWidth="2.2"
              />
              <rect
                x="104.5"
                y="161"
                width="11"
                height="11"
                rx="3"
                fill="#E2E8F0"
                stroke="#1E3A8A"
                strokeWidth="2.2"
              />
              {/* Black school shoe */}
              <path
                d="M103 170h18c3.2 0 5.5 2.1 5.5 4.8v1.7c0 1.4-1.1 2.5-2.5 2.5h-20c-1.7 0-3-1.3-3-3v-3.5c0-1.4 1.1-2.5 2-2.5Z"
                fill="#0F172A"
                stroke="#1E3A8A"
                strokeWidth="2.2"
              />
              <rect x="104" y="176" width="21" height="2.4" rx="1.2" fill="#CBD5E1" />
            </g>
          </g>

          {/* School Backpack */}
          <g ref={packRef}>
            <rect
              x="80"
              y="91"
              width="21"
              height="33"
              rx="7"
              fill={palette.backpack}
              stroke="#1E3A8A"
              strokeWidth="2.5"
            />
            <rect
              x="83"
              y="108"
              width="14"
              height="11"
              rx="4"
              fill={palette.backpackTrim}
              stroke="#1E3A8A"
              strokeWidth="2"
            />
            <path
              d="M95 92v31"
              stroke="#1E3A8A"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>

          {/* Torso: White SD Shirt + Red Shorts/Skirt Waist + Red Tie */}
          <rect
            x="96"
            y="88"
            width="28"
            height="37"
            rx="9"
            fill={palette.shirt}
            stroke="#1E3A8A"
            strokeWidth="2.6"
          />
          {/* SD Red Tie */}
          <path
            d="M114 91h7l-2 17-3.5 4-3.5-4 2-17Z"
            fill={palette.uniformRed}
            stroke="#1E3A8A"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Shirt Collar */}
          <path
            d="M104 88l8 7 8-7"
            fill="#F8FAFC"
            stroke="#1E3A8A"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Red SD Bottom (Pleated Skirt for Sari/Nadia, Shorts for Bima/Rafi) */}
          {palette.isGirl ? (
            <path
              d="M95 121h30l5 22H90l5-22Z"
              fill={palette.uniformRed}
              stroke="#1E3A8A"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
          ) : (
            <rect
              x="96"
              y="121"
              width="28"
              height="16"
              rx="5"
              fill={palette.uniformRed}
              stroke="#1E3A8A"
              strokeWidth="2.6"
            />
          )}
          {/* Belt Buckle */}
          <rect
            x="96"
            y="120"
            width="28"
            height="5"
            rx="2"
            fill="#1E293B"
            stroke="#1E3A8A"
            strokeWidth="1.8"
          />
          <rect x="112" y="120.5" width="6" height="4" rx="1" fill="#FACC15" />

          {/* Front Leg */}
          <g ref={frontLegRef}>
            {!palette.isGirl && (
              <rect
                x="102"
                y="128"
                width="16"
                height="18"
                rx="6"
                fill={palette.uniformRed}
                stroke="#1E3A8A"
                strokeWidth="2.5"
              />
            )}
            <rect
              x="104"
              y="141"
              width="12"
              height="16"
              rx="5"
              fill={palette.skin}
              stroke="#1E3A8A"
              strokeWidth="2.4"
            />
            <g ref={frontKneeRef}>
              <rect
                x="104.5"
                y="153"
                width="11"
                height="11"
                rx="4"
                fill={palette.skin}
                stroke="#1E3A8A"
                strokeWidth="2.4"
              />
              {/* Crisp White Sock */}
              <rect
                x="104.5"
                y="161"
                width="11"
                height="11"
                rx="3"
                fill="#FFFFFF"
                stroke="#1E3A8A"
                strokeWidth="2.4"
              />
              <line
                x1="105"
                y1="164"
                x2="115"
                y2="164"
                stroke="#DC2626"
                strokeWidth="1.8"
              />
              {/* Black School Shoe */}
              <path
                d="M103 170h19c3.4 0 5.8 2.1 5.8 4.8v1.7c0 1.4-1.1 2.5-2.5 2.5h-21.3c-1.7 0-3-1.3-3-3v-3.5c0-1.4 1.1-2.5 2-2.5Z"
                fill="#1E293B"
                stroke="#1E3A8A"
                strokeWidth="2.4"
              />
              <rect x="104" y="176" width="22" height="2.6" rx="1.3" fill="#FFFFFF" />
            </g>
          </g>

          {/* Head + Hair + Smile + SD Cap/Ribbon */}
          <g ref={headRef}>
            {/* Neck */}
            <rect
              x="106"
              y="79"
              width="10"
              height="11"
              rx="4"
              fill={palette.skinShade}
              stroke="#1E3A8A"
              strokeWidth="2.2"
            />

            {/* Long back ponytail for Sari/Nadia */}
            {palette.isGirl && (
              <path
                d="M90 55c-8 4-11 16-7 26 4 6 11 4 13-3"
                fill={palette.hair}
                stroke="#1E3A8A"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            )}

            {/* Head Circle */}
            <circle
              cx="112"
              cy="61"
              r="21"
              fill={palette.skin}
              stroke="#1E3A8A"
              strokeWidth="2.6"
            />

            {/* Ear */}
            <circle
              cx="94"
              cy="63"
              r="4.5"
              fill={palette.skin}
              stroke="#1E3A8A"
              strokeWidth="2.2"
            />

            {/* Hair */}
            <path
              d="M91 58c0-14 10-22 22-22 11 0 19 6 20 17-5-4-11-5-18-3-7 2-12 0-16 6-3 4-5 7-8 9v-7Z"
              fill={palette.hair}
              stroke="#1E3A8A"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />

            {/* Red SD School Cap (Topi SD Merah-Putih) for Boys */}
            {palette.hasHat && (
              <g>
                <path
                  d="M92 50c2-11 11-17 22-17s19 6 20 17H92Z"
                  fill={palette.uniformRed}
                  stroke="#1E3A8A"
                  strokeWidth="2.4"
                />
                <path
                  d="M107 49c1-8 6-14 13-15h4c6 2 9 7 10 15h-27Z"
                  fill="#FFFFFF"
                  stroke="#1E3A8A"
                  strokeWidth="2"
                />
                {/* Cap Visor */}
                <path
                  d="M123 49h19c2 0 3 2.5 1 3.8-4 2.2-11 2.2-20 1.2V49Z"
                  fill={palette.uniformRedDark}
                  stroke="#1E3A8A"
                  strokeWidth="2.2"
                />
              </g>
            )}

            {/* Hair Ribbon for Girls */}
            {palette.hasRibbon && (
              <g>
                <circle
                  cx="92"
                  cy="52"
                  r="4.5"
                  fill={palette.uniformRed}
                  stroke="#1E3A8A"
                  strokeWidth="2"
                />
                <circle cx="92" cy="52" r="1.8" fill="#FACC15" />
              </g>
            )}

            {/* Cheerful Eyes & Smile (facing right along the walk path) */}
            <circle cx="118" cy="61" r="2.7" fill="#0F172A" />
            <circle cx="127.5" cy="61" r="2.7" fill="#0F172A" />
            <circle cx="119" cy="60" r="0.9" fill="#FFFFFF" />
            <circle cx="128.5" cy="60" r="0.9" fill="#FFFFFF" />

            {/* Rosy cheek */}
            <ellipse cx="114" cy="66.5" rx="3.2" ry="1.8" fill="#FB7185" fillOpacity="0.45" />

            {/* Happy smile */}
            <path
              d="M118 69c2.5 3.2 7.2 3.2 9.5 0"
              stroke="#1E3A8A"
              strokeWidth="2.3"
              strokeLinecap="round"
            />
          </g>

          {/* Front Arm */}
          <g ref={frontArmRef}>
            {/* White short sleeve */}
            <rect
              x="103"
              y="92"
              width="14"
              height="18"
              rx="6"
              fill={palette.shirt}
              stroke="#1E3A8A"
              strokeWidth="2.5"
            />
            <rect
              x="105"
              y="104"
              width="10"
              height="13"
              rx="4.5"
              fill={palette.skin}
              stroke="#1E3A8A"
              strokeWidth="2.4"
            />
            <g ref={frontElbowRef}>
              <rect
                x="105"
                y="113"
                width="9.5"
                height="16"
                rx="4.5"
                fill={palette.skin}
                stroke="#1E3A8A"
                strokeWidth="2.4"
              />
              <circle
                cx="110"
                cy="129"
                r="5.2"
                fill={palette.skin}
                stroke="#1E3A8A"
                strokeWidth="2.4"
              />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}
