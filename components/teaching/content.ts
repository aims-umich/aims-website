import type { StaticImageData } from "next/image";
import coreFull from "./3_NERS-442-left.webp";
import coreSmall from "./3_NERS-442-right.webp";
import learning from "./4_NERS-590.webp";
import safety from "./5_NERS_462.webp";

// The professor's own words. Only the alt texts were added. The pictures are
// web-sized copies of files in public/teaching.

export type Course = {
  id: string;
  code: string;
  title: string;
  tools: string[];
  topics: string[];
  paragraphs: string[];
  /** Side by side when there are two, as in the original file. */
  figures: { image: StaticImageData; alt: string }[];
  /** The file at its full size. */
  original: string;
  /** Drawn on black rather than on white. */
  dark?: boolean;
};

export const courses: Course[] = [
  {
    id: "ners-442",
    code: "NERS 442",
    title: "Nuclear Power Reactors",
    paragraphs: [
      "Analysis of nuclear fission power systems including an introduction to nuclear reactor design, reactivity control, reactivity feedback, fuel cycle analysis and fuel management, light water reactor analysis, advanced reactors, and the use of modeling and simulation codes to analyze reactor systems.",
      "This course is designed to enrich your knowledge and expertise in four major aspects: (1) learning about nuclear power reactors, both light water and advanced reactors, (2) learning how to use computer codes to simulate reactor systems, and (3) learning fundamentals of reactor designs and cost analysis for nuclear reactor systems.",
      "The integrated teaching style in this course highlights going over the theory of reactor analysis of lattice physics codes, nodal core simulators, Monte Carlo codes, and reactor kinetics and dynamics where students are then asked to model light water reactor and advanced reactor systems using CASMO4/SIMULATE3 and OpenMC, respectively.",
    ],
    figures: [
      { image: coreFull, alt: "Map of a round reactor core from above, brightest at its center" },
      { image: coreSmall, alt: "Map of a smaller core, with two dark fuel assemblies among the bright ones" },
    ],
    original: "/teaching/3_NERS-442.jpg",
    dark: true,
    tools: ["CASMO4", "SIMULATE3", "OpenMC"],
    topics: ["Reactor Physics", "Core Design", "Fuel Management", "Reactivity Control", "Reactor Kinetics"],
  },
  {
    id: "ners-462",
    code: "NERS 462",
    title: "Nuclear Reactor Safety",
    paragraphs: [
      "This course focuses on the design and operational aspects of nuclear reactor systems related to safety. Key topics include radiation exposure, engineered safety features, system reliability, accident analysis, containment, radionuclide release, and NRC regulations.",
      "A major emphasis is placed on probabilistic risk assessment for typical nuclear power plants, where a background on statistics is covered to carry probabilistic modeling.",
      "This course follows Prof. Radaideh's integrated teaching approach by combining theoretical instruction in statistical and probabilistic safety analysis with major computer-based projects. Students use advanced nuclear safety analysis tools such as TRACE and RELAP5 for accident analysis, PARCS/SIMULATE-3K for power transient analysis, and SAPHIRE for event and fault tree modeling in probabilistic safety assessments.",
    ],
    figures: [
      {
        image: safety,
        alt: "Diagram of a reactor cooling loop with a break in the cold leg, beside a fault tree that leads up to a radiation release",
      },
    ],
    original: "/teaching/5_NERS_462.jpg",
    tools: ["TRACE", "RELAP5", "PARCS", "SIMULATE-3K", "SAPHIRE"],
    topics: [
      "Probabilistic Risk Assessment",
      "Accident Analysis",
      "System Reliability",
      "Safety Features",
      "Regulatory Compliance",
    ],
  },
  {
    id: "ners-590",
    code: "NERS 590",
    title: "Applied Machine Learning for Nuclear Engineers",
    paragraphs: [
      "This course offers graduate students and senior undergraduates a hands-on introduction to applying machine learning (ML) techniques in nuclear science and engineering. Students will use ML in real-world applications such as nuclear fission and fusion, reactor control, nuclear security, and medical imaging.",
      "The course includes two weekly sessions: one on ML theory and one lab session for programming practice. Students complete weekly lab exercises and a final project applying ML to a problem of their choice. Emphasizing practical, computational skills, the course aims to develop students' data science expertise for research and industry careers.",
      "This course adopts Prof. Radaideh's integrated teaching approach, combining theory and lab sessions on various machine learning topics—such as classical ML, deep learning, convolutional networks, generative AI, reinforcement learning, and large language models. Each topic is followed by hands-on implementation in nuclear power applications using modern ML libraries like PyTorch, TensorFlow, Keras, and Scikit-Learn. This sequence is repeated 12-13 times the whole semester.",
    ],
    figures: [
      {
        image: learning,
        alt: "Course slide with diagrams of recurrent, convolutional and reinforcement learning networks around reactor pictures",
      },
    ],
    original: "/teaching/4_NERS-590.jpg",
    tools: ["PyTorch", "TensorFlow", "Keras", "Scikit-Learn", "Pandas", "NumPy"],
    topics: [
      "Deep Learning",
      "Reinforcement Learning",
      "Convolutional Networks",
      "Generative AI",
      "Large Language Models",
    ],
  },
]
