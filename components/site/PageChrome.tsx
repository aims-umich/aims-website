"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { isTool } from "./nav";

/** The header or the footer, except on the pages that are a tool and use the whole window. */
export default function PageChrome({ children }: { children: ReactNode }) {
  return isTool(usePathname()) ? null : children;
}
