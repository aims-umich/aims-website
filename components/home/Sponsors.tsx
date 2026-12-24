import type { CSSProperties } from "react";
import Image from "next/image";
import { Ledger, Section } from "@/components/ui/primitives";
import "./sponsors.css";

/**
 * `art` is the size of the drawing inside the file, without its blank margin,
 * and `weight` evens out how heavy it looks (1 is average; below 1 shrinks it).
 */
const sponsors: {
  file: string;
  name: string;
  size: [width: number, height: number];
  art: [width: number, height: number];
  weight?: number;
}[] = [
  { file: "BlueWave.png", name: "Blue Wave AI Labs", size: [1024, 365], art: [934, 312] },
  { file: "SchmidtSciences.png", name: "Schmidt Sciences", size: [4000, 1682], art: [2993, 910], weight: 1.05 },
  { file: "department_of_energy.png", name: "U.S. Department of Energy", size: [1350, 339], art: [1350, 339] },
  {
    file: "fastest_path_to_zero.png",
    name: "Fastest Path to Zero, University of Michigan",
    size: [748, 438],
    art: [748, 438],
  },
  { file: "holtec.png", name: "Holtec International", size: [1367, 631], art: [1367, 631], weight: 0.82 },
  { file: "inl.png", name: "Idaho National Laboratory", size: [542, 460], art: [542, 460] },
  {
    file: "institute_for_computational_discovery.png",
    name: "Michigan Institute for Computational Discovery",
    size: [312, 194],
    art: [284, 151],
  },
  {
    file: "institute_for_data_science.png",
    name: "Michigan Institute for Data Science",
    size: [474, 138],
    art: [425, 74],
    weight: 0.92,
  },
  { file: "los_alamos.png", name: "Los Alamos National Laboratory", size: [2000, 800], art: [1879, 369], weight: 0.94 },
  { file: "nsf.png", name: "National Science Foundation", size: [708, 352], art: [647, 333] },
  {
    file: "nuclear_energy_university_program.png",
    name: "Nuclear Energy University Program, U.S. Department of Energy",
    size: [782, 319],
    art: [782, 306],
  },
  {
    file: "nuclear_regulatory_commision.png",
    name: "United States Nuclear Regulatory Commission",
    size: [811, 307],
    art: [798, 299],
  },
];

/** Every drawing covers about the same area, whatever its shape; very wide ones give a little back. In --unit. */
function fileWidth({ size, art, weight = 1 }: (typeof sponsors)[number]) {
  const artWidth = (art[0] / art[1]) ** 0.4 * 1.06 * weight;
  return (artWidth * size[0]) / art[0];
}

export default function Sponsors() {
  return (
    <Section id="sponsors" labelledBy="sponsors-title" ground="deep" className="sponsors">
      <Ledger
        name={
          <h2 id="sponsors-title" className="ui-title">
            Our Sponsors
          </h2>
        }
      >
        <p className="ui-lead">We are grateful to all our current and past sponsors for their support!</p>
        <ul className="sponsors-wall">
          {sponsors.map((sponsor) => (
            <li key={sponsor.file}>
              <Image
                src={`/sponsors/${sponsor.file}`}
                alt={sponsor.name}
                width={sponsor.size[0]}
                height={sponsor.size[1]}
                sizes="240px"
                style={{ "--w": fileWidth(sponsor).toFixed(3) } as CSSProperties}
              />
            </li>
          ))}
        </ul>
      </Ledger>
    </Section>
  );
}
