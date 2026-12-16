/**
 * The ink art fixed behind a whole screen: full-viewport (the large viewport
 * height, so a phone's collapsing URL bar never resizes it), under every
 * piece of content, never hit-testable. Content above it stays on the ground
 * or on frosted glass.
 */

import type { ComponentProps } from "react";
import { InkCanvas } from "./ink-canvas";

type Props = Omit<ComponentProps<typeof InkCanvas>, "className">;

export function InkBackdrop(props: Props) {
  return (
    <div aria-hidden className="ink-backdrop">
      <InkCanvas {...props} className="h-full w-full" />
    </div>
  );
}
