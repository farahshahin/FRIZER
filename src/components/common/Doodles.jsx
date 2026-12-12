

const base = "pointer-events-none select-none";

export function ArrowDoodle({ className }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 80"
      fill="none"
      stroke="currentColor"
      strokeWidth="6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={[base,className].join(' ')}
    >
      <path d="M8 62 C 30 18, 70 10, 104 34" />
      <path d="M84 20 L106 35 L82 50" />
    </svg>
  );
}

export function SquiggleDoodle({ className }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 160 30"
      fill="none"
      stroke="currentColor"
      strokeWidth="6"
      strokeLinecap="round"
      className={[base,className].join(' ')}
    >
      <path d="M6 18 C 20 2, 30 2, 44 16 S 68 30, 82 14 S 106 0, 120 15 S 142 28, 154 12" />
    </svg>
  );
}

export function SparkDoodle({ className }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 60 60"
      fill="none"
      stroke="currentColor"
      strokeWidth="6"
      strokeLinecap="round"
      className={[base,className].join(' ')}
    >
      <path d="M10 44 L22 34" />
      <path d="M28 10 L30 26" />
      <path d="M52 22 L40 32" />
    </svg>
  );
}

export function LoopDoodle({ className }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 60"
      fill="none"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinecap="round"
      className={[base,className].join(' ')}
    >
      <path d="M6 44 C 30 44, 54 34, 60 20 C 64 8, 48 4, 46 18 C 44 34, 78 46, 114 30" />
    </svg>
  );
}

// "!" and "؟" set in the heavy display face read as hand-placed marks.
export function MarkDoodle({ char, className }) {
  return (
    <span
      aria-hidden="true"
      className={[base,"font-display leading-none font-black",className].join(" ")}
    >
      {char}
    </span>
  );
}