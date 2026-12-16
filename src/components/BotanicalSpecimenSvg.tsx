import React from 'react';
import type { BreezeSpeed } from './LiveFlowerArtwork';

interface BotanicalSpecimenSvgProps {
  flowerId: string;
  liveMotion: boolean;
  breezeSpeed?: BreezeSpeed;
  className?: string;
}

const SPEED_DURATION: Record<BreezeSpeed, string> = {
  calm: '6.5s',
  breeze: '4.2s',
  bloom: '2.6s',
};

export const BotanicalSpecimenSvg: React.FC<BotanicalSpecimenSvgProps> = ({
  flowerId,
  liveMotion,
  breezeSpeed = 'breeze',
  className = 'w-44 h-44 mx-auto overflow-visible',
}) => {
  const style = {
    '--bloom-duration': SPEED_DURATION[breezeSpeed],
  } as React.CSSProperties;

  const pausedClass = !liveMotion ? 'motion-paused' : '';

  switch (flowerId) {
    case 'naomi-roses':
    case 'embakasi-signature':
      return (
        <svg viewBox="0 0 200 200" style={style} className={`${className} ${pausedClass}`}>
          <g className="anim-rose-svg">
            <path d="M100 185 C98 145, 92 120, 88 92" stroke="#1b6d56" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M100 185 C104 145, 112 118, 118 96" stroke="#135240" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M94 142 C74 134, 66 122, 76 114 C86 114, 93 128, 94 142Z" fill="#1b6d56" />
            <path d="M108 134 C128 124, 138 112, 126 104 C116 104, 110 120, 108 134Z" fill="#135240" />
            <g transform="translate(86, 78)">
              <circle cx="0" cy="0" r="28" fill="#881337" />
              <path d="M-22 -6 C-26 -24, 6 -32, 22 -14 C28 4, 12 24, -8 22 C-22 20, -24 6, -22 -6Z" fill="#be123c" />
              <path d="M-14 -4 C-16 -18, 4 -22, 14 -10 C18 2, 8 15, -5 14 C-14 12, -15 3, -14 -4Z" fill="#e11d48" />
              <path d="M-6 -2 C-6 -10, 4 -11, 8 -4 C10 2, 3 8, -3 7 Z" fill="#fda4af" opacity="0.7" />
            </g>
            <g transform="translate(122, 88) scale(0.78)">
              <circle cx="0" cy="0" r="25" fill="#9f1239" />
              <path d="M-18 -5 C-20 -20, 5 -26, 18 -11 C22 3, 10 20, -6 18Z" fill="#e11d48" />
              <circle cx="0" cy="-2" r="8" fill="#fb7185" />
            </g>
          </g>
          <circle cx="62" cy="56" r="2.5" fill="#E2BE6B" className="sparkle-1" />
          <circle cx="142" cy="64" r="3" fill="#fda4af" className="sparkle-2" />
          <circle cx="105" cy="38" r="2" fill="#E2BE6B" className="sparkle-3" />
        </svg>
      );

    case 'golden-sunflowers':
      return (
        <svg viewBox="0 0 200 200" style={style} className={`${className} ${pausedClass}`}>
          <path d="M100 188 L100 102" stroke="#1b6d56" strokeWidth="5" strokeLinecap="round" />
          <path d="M100 152 C76 144, 68 130, 82 122 C94 122, 98 138, 100 152Z" fill="#1b6d56" />
          <path d="M100 140 C124 132, 132 118, 118 110 C106 110, 102 126, 100 140Z" fill="#135240" />
          <g transform="translate(100, 84)">
            <g className="anim-sunflower-svg">
              {Array.from({ length: 16 }).map((_, i) => (
                <ellipse
                  key={i}
                  cx="0"
                  cy="-34"
                  rx="7"
                  ry="18"
                  fill={i % 2 === 0 ? '#f59e0b' : '#fbbf24'}
                  transform={`rotate(${i * 22.5})`}
                />
              ))}
              <circle cx="0" cy="0" r="21" fill="#451a03" />
              <circle cx="0" cy="0" r="15" fill="#78350f" stroke="#d97706" strokeWidth="2" strokeDasharray="2 3" />
            </g>
          </g>
          <circle cx="56" cy="54" r="2.8" fill="#fbbf24" className="sparkle-1" />
          <circle cx="146" cy="58" r="2.5" fill="#f59e0b" className="sparkle-2" />
        </svg>
      );

    case 'casablanca-lilies':
      return (
        <svg viewBox="0 0 200 200" style={style} className={`${className} ${pausedClass}`}>
          <path d="M100 188 C98 150, 102 120, 100 95" stroke="#1b6d56" strokeWidth="4.5" fill="none" strokeLinecap="round" />
          <path d="M100 156 C78 152, 72 140, 86 135" stroke="#1b6d56" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M100 144 C122 140, 128 128, 114 123" stroke="#135240" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <g transform="translate(100, 84)">
            <g className="anim-lily-svg">
              {[0, 60, 120, 180, 240, 300].map((deg) => (
                <path
                  key={deg}
                  d="M0 0 C-12 -18, -10 -42, 0 -50 C10 -42, 12 -18, 0 0Z"
                  fill="#ffffff"
                  stroke="#d6d3d1"
                  strokeWidth="1.2"
                  transform={`rotate(${deg})`}
                />
              ))}
              <circle cx="0" cy="0" r="8" fill="#fef08a" />
              <line x1="0" y1="0" x2="-12" y2="-16" stroke="#ca8a04" strokeWidth="1.5" />
              <line x1="0" y1="0" x2="12" y2="-16" stroke="#ca8a04" strokeWidth="1.5" />
              <line x1="0" y1="0" x2="0" y2="-20" stroke="#ca8a04" strokeWidth="1.5" />
              <circle cx="-12" cy="-16" r="2.2" fill="#b45309" />
              <circle cx="12" cy="-16" r="2.2" fill="#b45309" />
              <circle cx="0" cy="-20" r="2.2" fill="#b45309" />
            </g>
          </g>
          <circle cx="64" cy="46" r="2.5" fill="#E2BE6B" className="sparkle-2" />
          <circle cx="138" cy="52" r="2.5" fill="#ffffff" className="sparkle-1" />
        </svg>
      );

    case 'blush-orchids':
      return (
        <svg viewBox="0 0 200 200" style={style} className={`${className} ${pausedClass}`}>
          <path d="M74 152 L126 152 L120 186 L80 186 Z" fill="#163828" />
          <rect x="70" y="146" width="60" height="8" rx="4" fill="#C89B3C" />
          <g className="anim-orchid-svg">
            <path d="M100 146 C96 115, 108 75, 132 54" stroke="#1b6d56" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <g transform="translate(105, 96)">
              <ellipse cx="-14" cy="0" rx="14" ry="10" fill="#a21caf" />
              <ellipse cx="14" cy="0" rx="14" ry="10" fill="#a21caf" />
              <ellipse cx="0" cy="-12" rx="9" ry="12" fill="#c026d3" />
              <ellipse cx="-9" cy="12" rx="8" ry="10" fill="#86198f" />
              <ellipse cx="9" cy="12" rx="8" ry="10" fill="#86198f" />
              <circle cx="0" cy="2" r="5" fill="#fde047" />
            </g>
            <g transform="translate(124, 66) scale(0.85)">
              <ellipse cx="-14" cy="0" rx="14" ry="10" fill="#c026d3" />
              <ellipse cx="14" cy="0" rx="14" ry="10" fill="#c026d3" />
              <ellipse cx="0" cy="-12" rx="9" ry="12" fill="#e879f9" />
              <circle cx="0" cy="2" r="5" fill="#fef08a" />
            </g>
          </g>
          <circle cx="72" cy="70" r="2.5" fill="#e879f9" className="sparkle-1" />
          <circle cx="148" cy="44" r="2.5" fill="#E2BE6B" className="sparkle-3" />
        </svg>
      );

    case 'blush-peonies':
      return (
        <svg viewBox="0 0 200 200" style={style} className={`${className} ${pausedClass}`}>
          <path d="M100 186 L92 110 M100 186 L108 110" stroke="#1b6d56" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="76" cy="134" rx="14" ry="7" transform="rotate(-28 76 134)" fill="#2d6a4f" />
          <ellipse cx="124" cy="130" rx="14" ry="7" transform="rotate(28 124 130)" fill="#40916c" />
          <g transform="translate(100, 88)">
            <g className="anim-peony-svg">
              <circle cx="0" cy="0" r="36" fill="#f9a8d4" />
              <circle cx="-12" cy="-8" r="20" fill="#f472b6" opacity="0.85" />
              <circle cx="14" cy="-6" r="19" fill="#fbcfe8" opacity="0.9" />
              <circle cx="0" cy="10" r="20" fill="#f472b6" opacity="0.8" />
              <circle cx="0" cy="-2" r="13" fill="#fdf2f8" />
              <circle cx="0" cy="-2" r="5" fill="#fbbf24" />
            </g>
          </g>
          <circle cx="58" cy="60" r="2.8" fill="#f9a8d4" className="sparkle-1" />
          <circle cx="144" cy="66" r="2.5" fill="#E2BE6B" className="sparkle-2" />
        </svg>
      );

    case 'highland-protea':
    case 'tropical-strelitzia':
    default:
      return (
        <svg viewBox="0 0 200 200" style={style} className={`${className} ${pausedClass}`}>
          <g className="anim-tropical-svg">
            <path d="M96 188 L96 96" stroke="#135240" strokeWidth="5" strokeLinecap="round" />
            <path d="M96 145 C65 130, 56 105, 76 92 C88 106, 94 126, 96 145Z" fill="#1b6d56" />
            <g transform="translate(96, 86)">
              <path d="M-8 10 L42 -4 L6 18 Z" fill="#0d3b2e" />
              <path d="M2 6 L12 -32 L20 4 Z" fill={flowerId === 'highland-protea' ? '#db2777' : '#f97316'} />
              <path d="M12 4 L26 -28 L28 2 Z" fill={flowerId === 'highland-protea' ? '#f472b6' : '#fb923c'} />
              <path d="M20 2 L38 -20 L34 0 Z" fill={flowerId === 'highland-protea' ? '#be185d' : '#ea580c'} />
              <path d="M10 6 L24 -12 L26 4 Z" fill={flowerId === 'highland-protea' ? '#fbcfe8' : '#2563eb'} />
            </g>
          </g>
          <circle cx="62" cy="52" r="2.5" fill="#fb923c" className="sparkle-2" />
          <circle cx="146" cy="50" r="2.8" fill="#E2BE6B" className="sparkle-1" />
        </svg>
      );
  }
};
