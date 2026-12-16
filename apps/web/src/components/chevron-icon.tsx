/** A small stroked chevron for rows, disclosures and steppers: an icon, so it never reads as part of a label. */

interface Props {
  direction?: "left" | "right";
  size?: number;
  className?: string;
}

export function ChevronIcon({ direction = "right", size = 16, className = "" }: Props) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d={direction === "right" ? "M6 3.5 10.5 8 6 12.5" : "M10 3.5 5.5 8 10 12.5"} />
    </svg>
  );
}
