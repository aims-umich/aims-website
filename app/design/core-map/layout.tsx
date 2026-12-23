import { Commissioner } from "next/font/google";
import type { Metadata } from "next";
import "./core-map.css";

const commissioner = Commissioner({
  subsets: ["latin"],
  weight: "variable",
  axes: ["FLAR", "VOLM"],
  variable: "--cm-font",
});

export const metadata: Metadata = {
  title: "Design preview: Reactor core map",
  robots: { index: false, follow: false },
};

export default function CoreMapLayout({ children }: { children: React.ReactNode }) {
  return <div className={`cm ${commissioner.variable}`}>{children}</div>;
}
