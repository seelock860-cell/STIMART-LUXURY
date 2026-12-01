interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
}

export function BrandLogo({ size = 'md', showWordmark = true }: BrandLogoProps) {
  const iconDimensions =
    size === 'sm'
      ? 'w-7 h-7 sm:w-8 sm:h-8'
      : size === 'lg'
        ? 'w-11 h-11'
        : 'w-9 h-9';
  const textSize =
    size === 'sm'
      ? 'text-[13px] sm:text-base tracking-[0.08em] sm:tracking-[0.14em]'
      : size === 'lg'
        ? 'text-xl tracking-[0.14em]'
        : 'text-lg tracking-[0.14em]';

  return (
    <span className="inline-flex items-center gap-2 sm:gap-3 whitespace-nowrap shrink-0 select-none">
      <span
        className={`${iconDimensions} inline-flex items-center justify-center rounded-md bg-[#0A0A0D] border border-[#D4AF37]/50 shadow-[0_0_20px_-6px_rgba(212,175,55,0.45)] shrink-0`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 40 40"
          className="w-5 h-5 sm:w-6 sm:h-6"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="stimartGold" x1="4" y1="8" x2="36" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F5E199" />
              <stop offset="50%" stopColor="#D4AF37" />
              <stop offset="100%" stopColor="#9D7B1E" />
            </linearGradient>
          </defs>
          {/* Regal Crown Crest */}
          <path
            d="M7 27L5.5 13.5L13.5 19.5L20 9.5L26.5 19.5L34.5 13.5L33 27H7Z"
            stroke="url(#stimartGold)"
            strokeWidth="2"
            strokeLinejoin="round"
            fill="url(#stimartGold)"
            fillOpacity="0.16"
          />
          <circle cx="20" cy="7.5" r="1.75" fill="url(#stimartGold)" />
          <circle cx="5.5" cy="11.5" r="1.4" fill="url(#stimartGold)" />
          <circle cx="34.5" cy="11.5" r="1.4" fill="url(#stimartGold)" />
          <path
            d="M8.5 31H31.5"
            stroke="url(#stimartGold)"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {showWordmark && (
        <span
          className={`${textSize} font-display font-semibold text-[#FAFAFA] whitespace-nowrap shrink-0`}
        >
          STIMART <span className="text-[#D4AF37]">LUXURY</span>
        </span>
      )}
    </span>
  );
}
