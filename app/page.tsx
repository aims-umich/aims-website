import About from "@/components/home/About";
import Affiliations from "@/components/home/Affiliations";
import CoreValues from "@/components/home/CoreValues";
import Gallery from "@/components/home/Gallery";
import Hero from "@/components/home/Hero";
import HeroPoster from "@/components/home/HeroPoster";
import JoinUs from "@/components/home/JoinUs";
import MeetProfessor from "@/components/home/MeetProfessor";
import MeetTeam from "@/components/home/MeetTeam";
import News from "@/components/home/News";
import People from "@/components/home/People";
import RecentResearch from "@/components/home/RecentResearch";
import ResearchFocus from "@/components/home/ResearchFocus";
import Sponsors from "@/components/home/Sponsors";
import Teaching from "@/components/home/Teaching";
import WhereWeComeFrom from "@/components/home/WhereWeComeFrom";
import { latest } from "@/components/news/stories";
import { Page } from "@/components/ui/primitives";
import "@/components/home/home.css";
import type { Metadata } from "next";
import { siteConfig } from "@/lib/seo";
import { getHomepageRecentResearch } from "@/lib/supabase/actions/homepage";
import { getHomepageGalleryItems, getMapConnections } from "@/lib/supabase/actions/media";
import { getNews } from "@/lib/supabase/actions/news";

export const metadata: Metadata = {
  // Absolute so the root layout's "%s | AIMS Lab" template is not appended.
  title: {
    absolute:
      "AIMS Lab | Artificial Intelligence and Multiphysics Simulations - University of Michigan",
  },
  description: siteConfig.description,
  alternates: { canonical: "/" },
};

export default async function Home() {
  const [news, paper, connections, photos] = await Promise.all([
    getNews(),
    getHomepageRecentResearch(),
    getMapConnections(),
    getHomepageGalleryItems(),
  ]);
  return (
    <Page>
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
      <CoreValues />
      <News initial={latest(news)} />
      <RecentResearch initial={paper} />
      <ResearchFocus />
      <MeetProfessor />
      <People />
      <MeetTeam />
      <WhereWeComeFrom initial={connections} />
      <Teaching />
      <Sponsors />
      <Gallery initial={photos} />
      <JoinUs />
    </Page>
  );
}
