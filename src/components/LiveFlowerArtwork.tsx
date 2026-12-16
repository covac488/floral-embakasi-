import React, { useState } from 'react';
import { Flower2 } from 'lucide-react';
import type { AnimationProfile } from '../data/flowers';
import { BotanicalSpecimenSvg } from './BotanicalSpecimenSvg';

export type BreezeSpeed = 'calm' | 'breeze' | 'bloom';
export type VisualMode = 'photo' | 'svg';

interface LiveFlowerArtworkProps {
  flowerId: string;
  src?: string;
  alt: string;
  title: string;
  animationProfile: AnimationProfile;
  petalColor: string;
  liveMotion: boolean;
  breezeSpeed?: BreezeSpeed;
  visualMode?: VisualMode;
  className?: string;
}

const PROFILE_CLASS_MAP: Record<AnimationProfile, string> = {
  'rose-unfurl': 'anim-rose-unfurl',
  'sunflower-heliotropic': 'anim-sunflower-heliotropic',
  'lily-breeze': 'anim-lily-breeze',
  'orchid-cascade': 'anim-orchid-cascade',
  'protea-crown': 'anim-protea-crown',
  'signature-mix': 'anim-signature-mix',
};

const SPEED_DURATION_MAP: Record<BreezeSpeed, string> = {
  calm: '9s',
  breeze: '6.2s',
  bloom: '3.8s',
};

export const LiveFlowerArtwork: React.FC<LiveFlowerArtworkProps> = ({
  flowerId,
  src,
  alt,
  title,
  animationProfile,
  petalColor,
  liveMotion,
  breezeSpeed = 'breeze',
  visualMode = 'photo',
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  const animClass = liveMotion ? PROFILE_CLASS_MAP[animationProfile] : '';
  const durationStyle = {
    '--bloom-duration': SPEED_DURATION_MAP[breezeSpeed],
    '--petal-duration': breezeSpeed === 'bloom' ? '3.4s' : breezeSpeed === 'calm' ? '7.5s' : '5.2s',
  } as React.CSSProperties;

  const showSvgStage = visualMode === 'svg' || !src || imgError;

  return (
    <div
      style={durationStyle}
      className={`relative overflow-hidden bg-[#EFECE6] ${!liveMotion ? 'motion-paused' : ''} ${className}`}
    >
      {/* Subtle shimmer sweep on card hover */}
      <div
        aria-hidden="true"
        className="shimmer-bar pointer-events-none absolute inset-y-0 left-0 z-10 w-1/3 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent"
      />

      {!showSvgStage && src ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className={`h-full w-full object-cover transition-transform duration-300 ${animClass}`}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#F4EFE6] via-[#EFECE6] to-[#E6DFD2] p-4">
          <BotanicalSpecimenSvg
            flowerId={flowerId}
            liveMotion={liveMotion}
            breezeSpeed={breezeSpeed}
            className="h-44 w-44 max-h-full max-w-full overflow-visible"
          />
          {imgError && !src && (
            <span className="mt-1 inline-flex items-center gap-1 text-xs text-zinc-600">
              <Flower2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{title}</span>
            </span>
          )}
        </div>
      )}

      {/* Subtle species-specific botanical live motion overlay on studio photos */}
      {liveMotion && !showSvgStage && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <svg
            viewBox="0 0 120 120"
            className="anim-petal-drift absolute right-5 top-4 h-12 w-12 opacity-75"
          >
            {animationProfile === 'sunflower-heliotropic' ? (
              <>
                <circle cx="24" cy="24" r="3.5" fill={petalColor} opacity="0.7" />
                <circle cx="52" cy="14" r="2.2" fill={petalColor} opacity="0.55" />
                <circle cx="38" cy="40" r="2.8" fill="#FDE047" opacity="0.6" />
              </>
            ) : animationProfile === 'orchid-cascade' ? (
              <path
                d="M28 18 C38 8, 52 16, 42 28 C34 38, 18 30, 28 18 Z"
                fill={petalColor}
                opacity="0.72"
              />
            ) : animationProfile === 'lily-breeze' ? (
              <path
                d="M22 30 C24 12, 42 10, 44 26 C36 32, 28 34, 22 30 Z"
                fill="#FFFFFF"
                opacity="0.72"
              />
            ) : (
              <path
                d="M24 20 C34 10, 48 18, 40 30 C32 40, 18 32, 24 20 Z"
                fill={petalColor}
                opacity="0.55"
              />
            )}
          </svg>

          <svg
            viewBox="0 0 48 48"
            className="anim-stem-wave absolute bottom-3 right-3 h-8 w-8 drop-shadow-sm"
          >
            <path
              d="M24 44 C24 32, 26 22, 30 12"
              stroke="#FFFFFF"
              strokeWidth="1.6"
              strokeLinecap="round"
              fill="none"
              opacity="0.85"
            />
            <path
              d="M25 28 C18 26, 15 20, 20 17 C23 19, 25 23, 25 28 Z"
              fill="#FFFFFF"
              opacity="0.78"
            />
            <circle cx="30" cy="11" r="4.5" fill={petalColor} opacity="0.9" />
          </svg>
        </div>
      )}
    </div>
  );
};
