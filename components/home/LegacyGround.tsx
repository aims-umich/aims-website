import type { ReactNode } from "react";

/**
 * White ground for a home section that has not been redesigned yet. Delete this
 * file once no section uses it.
 */
export default function LegacyGround({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex justify-center overflow-hidden bg-white px-5 text-foreground scheme-light sm:px-10">
      <div className="w-full max-w-7xl">{children}</div>
    </div>
  );
}
