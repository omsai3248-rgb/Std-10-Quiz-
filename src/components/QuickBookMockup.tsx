import React from 'react';

interface QuickBookMockupProps {
  coverUrl: string;
  title: string;
  accentHex?: string;
  size?: 'mini' | 'compact' | 'card';
  className?: string;
}

export const QuickBookMockup: React.FC<QuickBookMockupProps> = ({
  coverUrl,
  title,
  accentHex = '#1E3A8A',
  size = 'card',
  className = '',
}) => {
  const dimensions =
    size === 'mini'
      ? 'w-11 h-[62px] sm:w-12 sm:h-[68px]'
      : size === 'compact'
        ? 'w-16 h-[90px]'
        : 'w-32 h-[182px] sm:w-36 sm:h-[206px]';

  const pageThickness =
    size === 'mini'
      ? { right: '-3px', bottom: '-2px' }
      : size === 'compact'
        ? { right: '-4px', bottom: '-3px' }
        : { right: '-6px', bottom: '-4px' };

  return (
    <div
      className={`relative select-none shrink-0 ${dimensions} ${className}`}
      style={{
        perspective: '700px',
      }}
    >
      {/* Ambient drop shadow beneath book */}
      <div
        aria-hidden="true"
        className="absolute -bottom-1.5 inset-x-1 h-3 rounded-full bg-slate-900/30 dark:bg-black/60 blur-sm"
      />

      {/* Stacked white paper page edge (bottom + right thickness) */}
      <div
        aria-hidden="true"
        className="absolute rounded-r-[4px] rounded-bl-[3px] border border-slate-300/90 dark:border-slate-500/80"
        style={{
          top: '3px',
          left: '4px',
          right: pageThickness.right,
          bottom: pageThickness.bottom,
          background:
            'repeating-linear-gradient(90deg, #f8fafc 0px, #f8fafc 1.5px, #cbd5e1 1.5px, #cbd5e1 2.5px)',
          boxShadow: '2px 4px 10px rgba(15, 23, 42, 0.22)',
        }}
      />

      {/* Main 3D Cover */}
      <div
        className="relative w-full h-full rounded-r-md rounded-l-[2px] overflow-hidden border border-black/15 dark:border-white/15 bg-white shadow-md transition-transform duration-300 group-hover:scale-[1.03]"
        style={{
          transform: size === 'mini' ? 'rotateY(-8deg)' : 'rotateY(-10deg) rotateX(1.5deg)',
          transformOrigin: 'left center',
          boxShadow: `4px 6px 14px rgba(15, 23, 42, 0.28), inset 0 0 0 1px rgba(255,255,255,0.22)`,
        }}
      >
        <img
          src={coverUrl}
          alt={title}
          loading="lazy"
          className="w-full h-full object-cover object-top block"
        />

        {/* Realistic spine crease + sheen */}
        <div
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-[10%] pointer-events-none"
          style={{
            background: `linear-gradient(90deg, ${accentHex}D9 0%, rgba(0,0,0,0.28) 38%, rgba(255,255,255,0.34) 68%, rgba(255,255,255,0) 100%)`,
          }}
        />

        {/* Subtle glossy diagonal reflection */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(125deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.03) 42%, rgba(0,0,0,0.04) 100%)',
          }}
        />
      </div>
    </div>
  );
};
