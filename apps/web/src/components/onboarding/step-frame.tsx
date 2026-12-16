/**
 * Shared layout for a single onboarding step: one big question, an optional
 * helper line, the step's inputs, and the full-width primary action at the
 * foot of the screen. The button label always says what it does. The title
 * takes focus when the step mounts so screen readers announce where the flow
 * has moved.
 */

"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Button } from "@/components/button";

interface Props {
  title: string;
  subtitle?: string;
  children: ReactNode;
  primaryLabel: string;
  onPrimary: () => void;
  primaryDisabled?: boolean;
}

export function StepFrame({
  title,
  subtitle,
  children,
  primaryLabel,
  onPrimary,
  primaryDisabled
}: Props) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div className="sheet-in flex flex-1 flex-col">
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="text-[2.75rem] font-medium leading-[1.02] tracking-[-0.035em] text-ink outline-none [text-wrap:balance] lg:text-[3.5rem]"
      >
        {title}
      </h1>
      {subtitle && <p className="mt-4 max-w-[36ch] text-[16px] leading-relaxed text-ink-soft">{subtitle}</p>}
      <div className="mt-10">{children}</div>
      <div className="mt-auto pt-10">
        <Button className="min-h-[56px] w-full text-[16px]" onClick={onPrimary} disabled={primaryDisabled}>
          {primaryLabel}
        </Button>
      </div>
    </div>
  );
}
