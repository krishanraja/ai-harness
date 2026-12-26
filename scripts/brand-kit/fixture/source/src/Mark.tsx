/** The signal flag, folded on its diagonal. The lower half takes the text colour. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" width="64" height="64" className={className} aria-hidden focusable="false">
      <path d="M0 0H58L0 58Z" fill="#f5b800" />
      <path d="M64 6V64H6Z" fill="currentColor" />
    </svg>
  );
}

/** The night board draws the lower half in fog. */
export const NIGHT_MARK = '#e8eef0';
