// Delicate editorial botanical line-art, used sparingly as section decoration.
// Pure SVG, no animation — decoration should whisper, not wave.

export function Sparkle({ className = '', size = 18 }: { className?: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      className={className}
      aria-hidden
    >
      <path d="M12 3c.6 4.5 2.5 6.4 7 7-4.5.6-6.4 2.5-7 7-.6-4.5-2.5-6.4-7-7 4.5-.6 6.4-2.5 7-7z" />
      <path d="M19 16c.3 1.8 1 2.5 2.8 2.8-1.8.3-2.5 1-2.8 2.8-.3-1.8-1-2.5-2.8-2.8 1.8-.3 2.5-1 2.8-2.8z" />
    </svg>
  );
}

export function Petal({ className = '', size = 20 }: { className?: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden
    >
      <path d="M12 2c5 4 7 8.5 4 12.5C13.6 18 12 21 12 21s-1.6-3-4-6.5C5 10.5 7 6 12 2z" />
    </svg>
  );
}

export function FlowerLineArt({ className = '', size = 56 }: { className?: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      className={className}
      aria-hidden
    >
      <path d="M32 24c3-8 9-12 16-10-2 7-7 11-14 11zM40 32c8-2 12-7 12-14-7 1-11 6-12 13zM32 40c-3 8-9 12-16 10 2-7 7-11 14-11zM24 32c-8-2-12-7-12-14 7 1 11 6 12 13z" />
      <circle cx="32" cy="32" r="4" />
      <path d="M32 50v8M32 6v6" strokeDasharray="2 2" />
    </svg>
  );
}

export function Blob({ className = '', fill = 'currentColor' }: { className?: string; fill?: string }) {
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 300 300"
      className={className}
      aria-hidden
      style={{ fill }}
    >
      <path d="M150 20c52 8 96 42 100 90 4 52-28 88-70 108-46 22-104 18-126-22C30 152 40 100 70 70 96 44 118 16 150 20z" />
    </svg>
  );
}