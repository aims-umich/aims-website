/**
 * The three research groups, and the software they share, in the order the site shows
 * them. The words are the lab's own; only the alt texts and the captions were added.
 */
export const researchGroups = [
  {
    id: "reactors" as const,
    title: "Reactors",
    line: "We design nuclear reactors!",
    image: "/research-focus/Reactors-Home.png",
    alt: "Color map across a round reactor core built from square fuel assemblies",
    // Its colors are data, so it is shown whole and is never tinted.
    figure: "data" as const,
    href: "/research/reactors",
    caption: "Power shifts across a hexagonal core as its control drums turn",
  },
  {
    id: "computing" as const,
    title: "Computing",
    line: "We design algorithms!",
    image: "/research-focus/Computing-Homepage.jpg",
    alt: "A glowing blue phoenix with outstretched wings",
    figure: "art" as const,
    href: "/research/computing",
    caption: "A Kolmogorov-Arnold network is fitted, pruned, then read as an equation",
  },
  {
    id: "controls" as const,
    title: "Controls",
    line: "We control!",
    image: "/research-focus/Controls-Homepage.jpg",
    alt: "Reinforcement learning loop: an agent sends actions to an environment, which returns state and reward",
    // Drawn on white, with colors of its own.
    figure: "diagram" as const,
    href: "/research/controls",
    caption: "Control drums turn so that reactor power follows demand",
  },
  {
    id: "software" as const,
    title: "Software and Datasets",
    line: "We code!",
    image: "/research-focus/Software-Homepage.jpg",
    alt: "A mesh of connected points forming a blue landscape",
    figure: "art" as const,
    href: "/research/software-datasets",
    caption: "Models are scored on benchmark datasets, then ranked",
  },
];
