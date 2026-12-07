interface AtlasLogoProps {
  compact?: boolean;
  className?: string;
}

export function AtlasLogo({ compact = false, className = '' }: AtlasLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="26"
        height="26"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1.5"
          y="1.5"
          width="25"
          height="25"
          rx="4"
          stroke="currentColor"
          strokeOpacity="0.22"
          strokeWidth="1.25"
        />
        {/* Coordinate meridians & route vector */}
        <path
          d="M5 19.5C9.5 14 14 9 23 8.5"
          stroke="var(--accent-primary)"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <path
          d="M7 8.5L14 20.5L21.5 13.5"
          stroke="var(--accent-secondary)"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity="0.85"
        />
        <circle cx="7" cy="8.5" r="2" fill="var(--accent-secondary)" />
        <circle cx="22.5" cy="8.5" r="2.25" fill="var(--accent-primary)" />
        <circle cx="14" cy="20.5" r="1.8" fill="currentColor" />
      </svg>
      {!compact && (
        <span className="font-display text-base font-bold tracking-[0.12em] text-[var(--text-primary)]">
          ATLAS
        </span>
      )}
    </span>
  );
}
