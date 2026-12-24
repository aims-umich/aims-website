// Home page copy. Headings and paragraphs are the lab's own wording; only short
// functional labels (buttons, alt text, diagram captions) are added.

import type { GroupId } from "@/components/site/nav";

export const hero = {
  // The h1 reads as the full lab name; the parts around the visible name are
  // there for search engines and screen readers.
  before: "AIMS Lab - ",
  name: "Artificial Intelligence and Multiphysics Simulations",
  after: " Lab at the University of Michigan",
  welcome: "Welcome to the AIMS Lab!",
  university: "University of Michigan",
};

export const about = {
  label: "ABOUT THE LAB",
  heading: "The Intersection Of Artificial Intelligence and Nuclear Engineering.",
  body: "We work at the intersection of nuclear engineering & computer science to develop scalable and deployable algorithms for optimization, control, and safety performance in complex systems like nuclear power plants.",
};

export const affiliations = {
  heading: "Proud To Be Affiliated With",
  marks: [
    {
      name: "Nuclear Engineering & Radiological Sciences",
      href: "https://ners.engin.umich.edu/",
      src: "/homepage/departments/ners-icon.png",
      width: 2576,
      height: 425,
    },
    {
      name: "Computer Science & Engineering",
      href: "https://cse.engin.umich.edu/",
      src: "/homepage/departments/cse-icon.png",
      width: 1640,
      height: 326,
    },
  ],
};

export const research = {
  heading: "Research Focus",
  body: "Our lab is split into three groups that have different research focuses and intersect heavily with each other. These groups are Reactors, Computing, and Controls. Our major accomplishments are showcased in the Software and Datasets portion of this website.",
  linkLabel: "Learn more",
  groups: [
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
  ],
};
