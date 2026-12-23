import type { ReactNode } from "react";
import About from "@/components/home/About";
import Affiliations from "@/components/home/Affiliations";
import Hero from "@/components/home/Hero";
import HeroPoster from "@/components/home/HeroPoster";
import ResearchFocus from "@/components/home/ResearchFocus";
import "@/components/home/home.css";
import People from "@/components/People";
import News from "@/components/News";
import WorldMap from "@/components/Map";
import Teachings from "@/components/Teachings";
import Sponsors from "@/components/Sponsors";
import Gallery from "@/components/Gallery";
import JoinUs from "@/components/JoinUs";
import Videos from "@/components/Videos";
import FloatingTop from "@/components/FloatingTop";
import CoreValues from "@/components/Values";
import RecentResearch from "@/components/RecentResearch";
import type { Metadata } from "next";
import { siteConfig } from "@/lib/seo";

export const metadata: Metadata = {
  // Absolute so the root layout's "%s | AIMS Lab" template is not appended.
  title: {
    absolute:
      "AIMS Lab | Artificial Intelligence and Multiphysics Simulations - University of Michigan",
  },
  description: siteConfig.description,
  alternates: { canonical: "/" },
};

/**
 * White ground for the sections that have not been redesigned yet. Move a
 * section out of here once it is built on components/home/ui.tsx, and delete
 * this when it is empty.
 */
function WhiteGround({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex justify-center overflow-hidden bg-white px-5 text-foreground scheme-light sm:px-10">
      <div className="w-full max-w-7xl">{children}</div>
    </div>
  );
}

export default function Home() {
  return (
    <main className="home">
      {/* Server-rendered summary so crawlers see what the lab is. */}
      <p className="sr-only">
        The Artificial Intelligence and Multiphysics Simulations (AIMS) Lab is a
        research group at the University of Michigan, led by Professor Majdi
        Radaideh in the Department of Nuclear Engineering and Radiological
        Sciences. The lab combines physics-based modeling with modern machine
        learning to advance optimization, control, and safety of complex systems
        such as nuclear reactors.
      </p>
      <Hero poster={<HeroPoster />} />
      <About />
      <Affiliations />

      <WhiteGround>
        <CoreValues />
        <News />
        <RecentResearch />
      </WhiteGround>

      <ResearchFocus />

      <WhiteGround>
        <Videos
          title="Meet Professor "
          highlightedText="Majdi"
          videoSrc="https://www.youtube.com/embed/64mYe6pMimw?si=GZwnBQ-6gVZApUI3"
          thumbnailSrc="/meet_majdi.png"
          thumbnailAlt="Hero Video"
        />
        <People />
        <Videos
          title="Meet the "
          highlightedText="Team"
          videoSrc="https://www.youtube.com/embed/bFVfeifJ2kg?si=5decMkFOIjMvNWDx"
          thumbnailSrc="/meet_team.jpg"
          thumbnailAlt="Hero Video"
        />
        <WorldMap />
        <Teachings />
        <Sponsors />
        <Gallery />
        <JoinUs />
      </WhiteGround>
      <div className="home-to-top">
        <FloatingTop />
      </div>
    </main>
  );
}
