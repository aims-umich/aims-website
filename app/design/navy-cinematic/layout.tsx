import type { Metadata } from "next";
import { Mona_Sans, STIX_Two_Text } from "next/font/google";
import "./navy-cinematic.css";

// Mona Sans carries everything; its width axis separates display from text.
const mona = Mona_Sans({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--nc-font",
});

// Only for variables and equations inside the schematics.
const stix = STIX_Two_Text({
  subsets: ["latin", "greek"],
  style: ["normal", "italic"],
  weight: "400",
  variable: "--nc-font-math",
});

export const metadata: Metadata = {
  title: "Design preview: Deep navy cinematic",
  robots: { index: false, follow: false },
};

export default function NavyCinematicLayout({ children }: { children: React.ReactNode }) {
  return <div className={`nc-root ${mona.variable} ${stix.variable}`}>{children}</div>;
}
