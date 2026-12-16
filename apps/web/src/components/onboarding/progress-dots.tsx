/**
 * Progress through the gathering steps as thin segments, one per step, filled
 * up to the current one. Decorative: the screen states the step in words.
 */

interface Props {
  total: number;
  current: number;
}

export function ProgressDots({ total, current }: Props) {
  return (
    <div className="flex w-full min-w-0 flex-1 items-center gap-1" aria-hidden>
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          className={`h-[3px] flex-1 rounded-full transition-colors duration-150 motion-reduce:transition-none ${index <= current ? "bg-ink" : "bg-line"}`}
        />
      ))}
    </div>
  );
}
