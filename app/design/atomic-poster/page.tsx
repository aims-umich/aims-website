import Header from "@/components/design/atomic-poster/Header"
import { About, Affiliations, ClosingStrip, Hero, ResearchFocus } from "@/components/design/atomic-poster/Sections"

export default function AtomicPosterPage() {
  return (
    <>
      <Header />
      <main id="ap-main">
        <Hero />
        <About />
        <Affiliations />
        <ResearchFocus />
      </main>
      <ClosingStrip />
    </>
  )
}
