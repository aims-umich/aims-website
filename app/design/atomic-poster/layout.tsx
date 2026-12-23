import type { Metadata } from "next"
import { Special_Gothic } from "next/font/google"
import "./atomic-poster.css"

const gothic = Special_Gothic({
  subsets: ["latin"],
  variable: "--font-gothic",
  display: "swap",
  /* No metrics ship for this face, so Next cannot size a fallback for it. */
  adjustFontFallback: false,
})

export const metadata: Metadata = {
  title: "Design preview: Atomic poster",
  robots: { index: false, follow: false },
}

export default function AtomicPosterLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${gothic.variable} ap`}>
      <a href="#ap-main" className="ap-skip">Skip to content</a>
      <div className="ap-sheet-of-paper">{children}</div>
    </div>
  )
}
