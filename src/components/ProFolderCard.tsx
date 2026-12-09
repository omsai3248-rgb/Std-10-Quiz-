import React from 'react';

export interface ProFolderGraphicProps {
  /** Back plate / tab darker shade */
  tabColor: string;
  /** Front cover gradient start */
  frontStart: string;
  /** Front cover gradient end */
  frontEnd: string;
  /** Size in px */
  size?: 'sm' | 'md' | 'lg';
  /** Crisp Lucide icon rendered cleanly inside the folder emblem */
  icon: React.ReactNode;
}

/**
 * Tactile, layered 3D-style vector folder graphic with tab, inner sheet edge,
 * smooth gradient cover, subtle highlight bevel, and centered icon emblem.
 */
export const ProFolderGraphic: React.FC<ProFolderGraphicProps> = ({
  tabColor,
  frontStart,
  frontEnd,
  size = 'md',
  icon,
}) => {
  const uid = React.useId().replace(/:/g, '');
  const dims =
    size === 'lg'
      ? 'w-24 h-20 sm:w-28 sm:h-24'
      : size === 'sm'
        ? 'w-14 h-12'
        : 'w-18 h-15 sm:w-20 sm:h-17';

  const emblemBox =
    size === 'lg'
      ? 'h-10 w-10 sm:h-11 sm:w-11 rounded-xl mt-2.5'
      : size === 'sm'
        ? 'h-6 w-6 rounded-md mt-1.5'
        : 'h-8 w-8 sm:h-9 sm:w-9 rounded-lg mt-2';

  return (
    <div className={`relative ${dims} shrink-0 select-none flex items-center justify-center`}>
      <svg
        viewBox="0 0 112 94"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-[0_6px_12px_rgba(15,23,42,0.16)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`fg_${uid}`} x1="8" y1="22" x2="104" y2="90" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={frontStart} />
            <stop offset="100%" stopColor={frontEnd} />
          </linearGradient>
          <linearGradient id={`sheen_${uid}`} x1="56" y1="22" x2="56" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Back Folder Plate + Tab */}
        <path
          d="M8 16C8 10.4772 12.4772 6 18 6H41.6C44.8 6 47.8 7.5 49.7 10.1L54 16H94C99.5228 16 104 20.4772 104 26V76C104 81.5228 99.5228 86 94 86H18C12.4772 86 8 81.5228 8 76V16Z"
          fill={tabColor}
        />

        {/* Crisp Inner Paper Sheet Peeking Out */}
        <rect x="16" y="18" width="80" height="20" rx="5" fill="#FFFFFF" fillOpacity="0.92" />

        {/* Front Folder Cover */}
        <rect
          x="6"
          y="24"
          width="100"
          height="64"
          rx="12"
          fill={`url(#fg_${uid})`}
        />

        {/* Subtle Top Edge Sheen */}
        <rect
          x="6"
          y="24"
          width="100"
          height="32"
          rx="12"
          fill={`url(#sheen_${uid})`}
        />

        {/* Crisp Inner Border Line */}
        <rect
          x="6.75"
          y="24.75"
          width="98.5"
          height="62.5"
          rx="11.25"
          stroke="#FFFFFF"
          strokeOpacity="0.22"
          strokeWidth="1.5"
        />
      </svg>

      {/* Centered Frosted Emblem */}
      <div
        className={`absolute ${emblemBox} bg-white/22 backdrop-blur-[2px] border border-white/30 text-white flex items-center justify-center shadow-xs`}
      >
        {icon}
      </div>
    </div>
  );
};
