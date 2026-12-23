import type { CSSProperties } from "react";
import "./bone.css";

/**
 * Placeholder block for content that is still loading. It fills its box, or
 * stands in for `lines` lines of the text style it is placed inside.
 */
export default function Bone({ lines, className = "" }: { lines?: number; className?: string }) {
  return (
    <span
      className={`bone ${className}`}
      data-text={lines ? true : undefined}
      style={lines ? ({ "--lines": lines } as CSSProperties) : undefined}
      aria-hidden
    />
  );
}
