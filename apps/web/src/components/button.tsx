/**
 * The app's buttons: pills (globals.css .btn). Primary is the screen's one
 * action, a solid pill in the text colour; secondary and ghost are the
 * frosted hairline pill; destructive is that pill in the error ink; quiet has
 * no body at all. Cinnabar is never used here: it belongs to the seal.
 */

import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost" | "destructive" | "quiet";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

const VARIANTS: Record<Variant, string> = {
  primary: "btn btn-primary",
  secondary: "btn",
  ghost: "btn",
  destructive: "btn text-[color:var(--color-error)]",
  quiet: "btn btn-quiet"
};

export function Button({ variant = "primary", className, ...rest }: Props) {
  const composed = `${VARIANTS[variant]} ${className ?? ""}`.trim();
  return <button className={composed} {...rest} />;
}
