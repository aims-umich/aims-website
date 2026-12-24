import type { StaticImageData } from "next/image";
import compete from "./values-compete.webp";
import listen from "./values-listen.webp";
import respect from "./values-respect.webp";
import support from "./values-support.webp";
import welcome from "./values-welcome.webp";

// The photos are web-sized copies of the originals in public/flywheel-images,
// which are 2 to 5 MB each.

export type Value = {
  id: string;
  title: string;
  description: string;
  photo: StaticImageData;
  alt: string;
  /** Which part of the photo to keep when the frame is wider than the photo. */
  focus: string;
};

export const values: Value[] = [
  {
    id: "welcome",
    title: "Welcome",
    description:
      "We welcome individuals from all backgrounds, cultures, and perspectives. Our lab thrives on openness, creating a supportive environment where everyone feels respected and can contribute their unique insights to our research.",
    photo: welcome,
    alt: "Six lab members standing arm in arm, two of them with an arm held open",
    focus: "50% 62%",
  },
  {
    id: "support",
    title: "Support",
    description:
      "We support each other through challenges and successes. Our mentorship approach ensures that every lab member receives the guidance, resources, and encouragement they need to excel in their research and professional development.",
    photo: support,
    alt: "Lab members in a long line, each with their hands on the shoulders of the person in front",
    focus: "50% 70%",
  },
  {
    id: "compete",
    title: "Compete",
    description:
      "We strive for excellence in all our endeavors. Our competitive spirit drives us to push boundaries, tackle challenging problems, and produce high-quality research that makes meaningful contributions to the field of nuclear engineering.",
    photo: compete,
    alt: "Two lab members standing face to face, eyes locked",
    focus: "50% 50%",
  },
  {
    id: "respect",
    title: "Respect",
    description:
      "We treat each other with dignity and respect. We value a wide range of opinions, maintain professional conduct, and foster an environment where constructive feedback is shared and received with mutual respect.",
    photo: respect,
    alt: "Six lab members seated in a row, smiling at the camera",
    focus: "50% 60%",
  },
  {
    id: "listen",
    title: "Listen",
    description:
      "We actively listen to understand, not just to respond. By valuing each person's voice and perspective, we create a collaborative environment that fosters innovation, problem-solving, and mutual growth.",
    photo: listen,
    alt: "Two lab members working through something together at a laptop",
    focus: "72% 40%",
  },
];
