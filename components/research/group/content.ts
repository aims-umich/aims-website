// The research groups' focus areas. Titles and descriptions are the lab's own
// wording, kept word for word; alt text describes the pictures.

import type { GroupId } from "@/components/site/nav";

export type ResearchGroup = Exclude<GroupId, "software">;

export type FocusArea = {
  title: string;
  description: string;
  /**
   * The picture without its extension: `.webp` is the copy shown on the page, and
   * `original` is the extension of the full-size file it was made from.
   */
  image: string;
  original: "jpg" | "png";
  /** Size of the copy on the page. */
  width: number;
  height: number;
  alt: string;
  /** A photo or render that fills its own frame; the rest sit on a white sheet. */
  framed?: true;
};

export const focusAreas: Record<ResearchGroup, FocusArea[]> = {
  reactors: [
    {
      title: "Reactor Design",
      description:
        "We apply modeling and simulation tools to evaluate both light water reactors and advanced reactor concepts",
      image: "/reactors/Reactor-Design",
      original: "jpg",
      width: 2000,
      height: 983,
      alt: "Two core models seen from above: a color map across square fuel assemblies, and a microreactor of hexagonal assemblies with control drums around its edge",
    },
    {
      title: "Optimization",
      description:
        "We create scalable, multi-objective optimization algorithms to accelerate the design process of nuclear reactors, especially in high-fidelity and computationally intensive simulations.",
      image: "/reactors/Optimization",
      original: "png",
      width: 2000,
      height: 1053,
      alt: "Optimization loop between an algorithm, neutronic simulations, a predictive model and a dataset, beside an open reactor vessel, a plot of fuel cycle length against power, and an assembly map",
      framed: true,
    },
    {
      title: "Neutron Transport",
      description:
        "We design advanced numerical methods to efficiently solve neutron transport problems relevant to nuclear reactor applications.",
      image: "/reactors/NeutronTransport",
      original: "jpg",
      width: 2800,
      height: 726,
      alt: "Neutron transport equation in operator form, with its streaming, scattering, fission and source terms written as integrals",
    },
    {
      title: "Multiphysics Simulations",
      description:
        "We conduct coupled simulations involving neutronics, thermal-hydraulics, and fuel performance to gain deeper insights into the safety and behavior of advanced reactors.",
      image: "/reactors/Multiphysics-Simulations",
      original: "jpg",
      width: 2800,
      height: 676,
      alt: "A core model exchanges power and fuel temperature with a fuel stress simulation, and power and coolant properties with coolant flow simulations",
    },
    {
      title: "Multifidelity Modeling",
      description:
        "We develop neural network-based surrogate models to predict high-fidelity outcomes from low-fidelity simulations, enabling more efficient analysis.",
      image: "/reactors/MultifidelityModeling",
      original: "jpg",
      width: 2000,
      height: 794,
      alt: "Three simulations: a meshed cylindrical core, power density in curved fuel elements, and the mass fraction of helium in a flow loop",
    },
  ],
  computing: [
    {
      title: "Explainable and Interpretable AI",
      description:
        "We develop and apply techniques that enhance model transparency, including post-hoc explainability and symbolic learning, with a focus on high-stakes domains such as nuclear energy.",
      image: "/computing/Explainable-AI",
      original: "jpg",
      width: 2000,
      height: 827,
      alt: "Data passes through a Kolmogorov-Arnold network and a symbolic conversion, which returns an equation for T",
    },
    {
      title: "Large Language Models",
      description:
        "We utilize cutting-edge open-source LLMs for natural language processing, investigating inherent biases, linguistic nuances, prompt engineering, and the interpretation of elements like sarcasm and emojis.",
      image: "/computing/LLM",
      original: "jpg",
      width: 2000,
      height: 951,
      alt: "Logos and mascots of language models: Google BERT, Falcon, LLama, GPT and DeepSeek",
    },
    {
      title: "Social Media Computing",
      description:
        "We deploy language models to power real-time visualization dashboards that track and analyze public sentiment toward clean energy technologies\u2014such as nuclear and renewable energy\u2014across various social media platforms.",
      image: "/computing/SocialMedia",
      original: "png",
      width: 2000,
      height: 1080,
      alt: "Start page of the lab's social media dashboards: Instagram Threads, Mastodon, Reddit, YouTube, The Guardian and New York Times",
    },
    {
      title: "Uncertainty Quantification",
      description:
        "We apply Bayesian calibration to refine model accuracy and use variational inference techniques for real-time data assimilation and uncertainty estimation.",
      image: "/computing/UncertaintyQuantification",
      original: "jpg",
      width: 2800,
      height: 753,
      alt: "Two plots: solar power over time with a variational LSTM's 95% confidence interval, and predicted against true density before and after calibration",
    },
    {
      title: "Generative AI",
      description:
        "We employ diffusion mode ls to generate synthetic datasets for engineering applications and use text-to-image models to create visually compelling and accurate representations of complex systems.",
      image: "/computing/GenerativeAI",
      original: "jpg",
      width: 2800,
      height: 828,
      alt: "Text-to-image steps: a prompt about a happy guy in a nuclear plant is encoded, passed through a diffusion prior, and turned into a cartoon",
    },
  ],
  controls: [
    {
      title: "Digital Twins",
      description:
        "We establish general mathematical and computational frameworks for real-time digital twins, with applications demonstrated on nuclear power plant systems.",
      image: "/controls/Digital-Twins",
      original: "jpg",
      width: 2000,
      height: 925,
      alt: "Digital twin diagram: a neural network linked to a plant component through forward, inverse and generative loops",
    },
    {
      title: "Intelligent Control",
      description:
        "We leverage deep reinforcement learning to develop real-time, uncertainty-aware control strategies for both light water and advanced microreactor concepts.",
      image: "/controls/IntelligentControl",
      original: "jpg",
      width: 2000,
      height: 1154,
      alt: "Reinforcement learning loop: an agent acts on an environment, a surrogate model of a microreactor, which returns state and reward",
    },
    {
      title: "Classical Control Theory",
      description:
        "We apply both linear and nonlinear model predictive control techniques, and integrate them with reinforcement learning to create hybrid algorithms.",
      image: "/controls/ClassicalControlTheory",
      original: "jpg",
      width: 2800,
      height: 800,
      alt: "Simulated microreactor with eight control drums: actual power follows desired power, above plots of drum rotation and drum speed",
    },
    {
      title: "Anomaly Detection",
      description:
        "We develop data-driven methods to identify anomalies and predict potential faults in sensor data.",
      image: "/controls/Anomaly-Detection",
      original: "png",
      width: 2000,
      height: 775,
      alt: "Two waveform plots of C-Flux over time: normal pulses, and a faulty pulse between a pre-fault and a post-fault pulse",
    },
    {
      title: "Robotics",
      description:
        "We program drones and quadruped robots for autonomous inspection tasks and radiation mapping in nuclear power plant environments.",
      image: "/controls/Robotics",
      original: "jpg",
      width: 2000,
      height: 1451,
      alt: "A lab member in a Michigan Engineering sweatshirt holds a drone beside a quadruped robot, in front of a fountain",
      framed: true,
    },
  ],
};
