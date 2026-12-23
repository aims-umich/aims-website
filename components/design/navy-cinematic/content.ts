// Locked copy for the prototype. Strings are verbatim from the brief; only
// short functional labels (navigation, buttons, diagram captions) are added.

export type GroupId = "reactors" | "computing" | "controls" | "software";

export const navLinks = [
  { label: "Home", href: "/" },
  { label: "Culture", href: "/culture" },
  { label: "News", href: "/news" },
  { label: "Research", href: "/research" },
  { label: "Members", href: "/members" },
  { label: "Teaching", href: "/teaching" },
  { label: "Gallery", href: "/gallery" },
];

export const researchLinks: { label: string; href: string; glyph?: GroupId }[] = [
  { label: "Directory", href: "/research" },
  { label: "Reactors", href: "/research/reactors", glyph: "reactors" },
  { label: "Controls", href: "/research/controls", glyph: "controls" },
  { label: "Computing", href: "/research/computing", glyph: "computing" },
  { label: "Software & Datasets", href: "/research/software-datasets", glyph: "software" },
];

export const labApps = [
  {
    id: "studio" as const,
    label: "Studio",
    detail: "Image generator",
    href: "https://studio.aims-umich.com",
  },
  {
    id: "dashboard" as const,
    label: "Dashboard",
    detail: "Sentiment analysis",
    href: "https://dashboard.aims-umich.com",
  },
];

export const hero = {
  name: "Artificial Intelligence and Multiphysics Simulations",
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
      alt: "Power distribution across a square reactor core built from fuel lattices",
      href: "/research/reactors",
      caption: "Power shifts across a hexagonal core as its control drums turn",
    },
    {
      id: "computing" as const,
      title: "Computing",
      line: "We design algorithms!",
      image: "/research-focus/Computing-Homepage.jpg",
      alt: "A glowing blue phoenix with outstretched wings",
      href: "/research/computing",
      caption: "A Kolmogorov-Arnold network is fitted, pruned, then read as an equation",
    },
    {
      id: "controls" as const,
      title: "Controls",
      line: "We control!",
      image: "/research-focus/Controls-Homepage.jpg",
      alt: "Reinforcement learning loop: an agent sends actions to an environment, which returns state and reward",
      href: "/research/controls",
      caption: "Control drums turn so that reactor power follows demand",
    },
    {
      id: "software" as const,
      title: "Software and Datasets",
      line: "We code!",
      image: "/research-focus/Software-Homepage.jpg",
      alt: "A mesh of connected points forming a blue landscape",
      href: "/research/software-datasets",
      caption: "Models are scored on benchmark datasets, then ranked",
    },
  ],
};

export const footer = {
  email: "radaideh@umich.edu",
  github: "https://github.com/aims-umich",
  address: [
    "Mortimer E. Cooley, University of Michigan",
    "2355 Bonisteel Blvd",
    "Nuclear Engineering & Radiological Sciences",
    "Ann Arbor, MI 48109-2104, USA",
  ],
};
