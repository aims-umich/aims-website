export type GroupId = "reactors" | "computing" | "controls" | "software"

export type Group = {
  id: GroupId
  title: string
  line: string
  href: string
  image: string
  alt: string
}

export const groups: Group[] = [
  {
    id: "reactors",
    title: "Reactors",
    line: "We design nuclear reactors!",
    href: "/research/reactors",
    image: "/research-focus/Reactors-Home.png",
    alt: "Fuel lattice of a reactor core seen from above",
  },
  {
    id: "computing",
    title: "Computing",
    line: "We design algorithms!",
    href: "/research/computing",
    image: "/research-focus/Computing-Homepage.jpg",
    alt: "Phoenix drawn in light",
  },
  {
    id: "controls",
    title: "Controls",
    line: "We control!",
    href: "/research/controls",
    image: "/research-focus/Controls-Homepage.jpg",
    alt: "Loop diagram: an agent acts on an environment, which returns a state and a reward",
  },
  {
    id: "software",
    title: "Software and Datasets",
    line: "We code!",
    href: "/research/software-datasets",
    image: "/research-focus/Software-Homepage.jpg",
    alt: "Network of connected points",
  },
]
