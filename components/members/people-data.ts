// The lab's reporting tree, shown on the home page. `children` are the people
// someone leads or mentors. Add a person here and both views pick them up.

export interface TeamMember {
  id: string;
  name: string;
  status: string;
  role: string;
  imageUrl?: string;
  bio?: string;
  keywords?: string[];
  children?: TeamMember[];
}

export interface OrgTreeData {
  leaders: TeamMember[];
}

export const orgData: OrgTreeData = {
  leaders: [
    {
      id: "radaideh",
      name: "Majdi Radaideh",
      status: "Principal Investigator",
      role: "AIMS Lead",
      imageUrl: "/people/radaideh.jpg",
      keywords: ["Reactors", "Computing", "Controls"],
      children: [
        {
          id: "hyungjki",
          name: "Dr. Hyungjun Kim",
          status: "Group Lead",
          role: "Research Scientist (Reactors Lead)",
          imageUrl: "/people/hyungjki.jpg",
          bio: "",
          keywords: [
            "Multiphysics Simulations",
            "Reinforcement Learning",
            "Thermal Hydraulics Code",
          ],
          children: [
            {
              id: "eaheart",
              name: "Meredith Eaheart",
              status: "PhD",
              role: "PhD Student",
              imageUrl: "/people/eaheart.jpg",
              keywords: [
                "Reactor Design and Safety",
                "Computational Fluid Dynamics",
                "Multifidelity Neural Networks",
              ],
              children: [
                {
                  id: "davidgw",
                  name: "David Wenger",
                  status: "Undergraduate",
                  role: "Undergraduate",
                  imageUrl: "/people/davidgw.jpg",
                  keywords: [
                    "Fission Reactor Optimization",
                    "Commercial Fusion Power",
                    "Computational Physics",
                  ],
                },
              ],
            },
            {
              id: "npanczyk",
              name: "Nataly Panczyk",
              status: "PhD",
              role: "PhD Student",
              imageUrl: "/people/npanczyk.JPG",
              keywords: [
                "Explainable AI",
                "Interpretable AI",
                "Nuclear Energy",
              ],
            },
            {
              id: "oferdem",
              name: "Omer Erdem",
              status: "PhD",
              role: "PhD Student",
              imageUrl: "/people/oferdem.png",
              keywords: [
                "Multiobjective Optimization",
                "Neutronics Simulations",
                "Core Design",
              ],
            },
            {
              id: "sarmiento",
              name: "Marco Sarmiento",
              status: "Graduate Student",
              role: "MS Student",
              imageUrl: "/people/sarmiento.jpg",
              keywords: [
                "Multiphysics simulations",
                "Reactor Design",
                "Hybrid RL-metaheuristic",
              ],
            },
            {
              id: "cfruble",
              name: "Colin Ruble",
              status: "Graduate Student",
              role: "MS Student",
              imageUrl: "/people/cfruble.JPG",
              keywords: ["Multiphysics Simulations", "Reactor Design"],
            },
          ],
        },
        {
          id: "malradai",
          name: "Dr. Mohammed Al-Radaideh",
          status: "Group Lead",
          role: "MICDE Research Scholar and Postdoctoral Fellow (Computing Lead)",
          imageUrl: "/people/malradai.jpg",
          keywords: [
            "Alternative Fuel Combustion and Certification",
            "Renewable Energy",
            "Machine Learning",
            "Large Language Models",
          ],
          children: [
            {
              id: "shebromi",
              name: "Fares Shebromi",
              status: "PhD",
              role: "PhD Student",
              imageUrl: "/people/shebromi.png",
              keywords: [
                "Reactor Design",
                "Machine Learning",
                "Radiation Detection",
              ],
            },
            {
              id: "almulhim",
              name: "Yasir Almulhim",
              status: "PhD",
              role: "PhD Student",
              imageUrl: "/people/almulhim.png",
              bio: "",
              keywords: [
                "Monte Carlo Methods",
                "Multiphysics simulations",
                "Machine Learning",
              ],
            },
            {
              id: "jeremoon",
              name: "Jeremy Moon",
              status: "Undergraduate",
              role: "Undergraduate",
              imageUrl: "/people/jeremoon.jpeg",
              keywords: ["Artificial Intelligence", "Machine Learning"],
              children: [
                {
                  id: "yjson",
                  name: "Emma Son",
                  status: "Undergraduate",
                  role: "Undergraduate",
                  imageUrl: "/people/yjson.JPG",
                  keywords: [
                    "Applied Data Science",
                    "Artificial Intelligence",
                    "Machine Learning",
                  ],
                },
              ],
            },
            {
              id: "asgala",
              name: "Andre Gala-Garza",
              status: "Graduate",
              role: "MS Student",
              imageUrl: "/people/asgala.jpg",
              keywords: [
                "Natural Language Processing (NLP)",
                "Artificial Intelligence (AI)",
              ],
              children: [
                {
                  id: "shahyug",
                  name: "Yug Shah",
                  status: "Undergraduate",
                  role: "Undergraduate",
                  imageUrl: "/people/shahyug.jpeg",
                  keywords: [
                    "Full-Stack Development",
                    "Artificial Intelligence",
                    "Computer Vision",
                  ],
                },
              ],
            },
            {
              id: "qasiddiq",
              name: "Qasim Siddiq",
              status: "Graduate",
              role: "MS Student",
              imageUrl: "/people/qasiddiq.jpg",
              keywords: ["Neutronics", "Reactor Design", "Machine Learning"],
              children: [
                {
                  id: "clairekm",
                  name: "Claire Kaufman",
                  status: "Undergraduate",
                  role: "Undergraduate",
                  imageUrl: "/people/clairekm.jpg",
                  keywords: [
                    "Reactor design",
                    "Core design",
                    "Computer Simulation",
                  ],
                },
              ],
            },
            {
              id: "miloparr",
              name: "Milo Parrott",
              status: "Graduate",
              role: "MS Student",
              imageUrl: "/people/miloparr.png",
              keywords: [
                "Plasma Physics Simulation",
                "Machine Learning",
                "Pulsed Power",
              ],
            },
            {
              id: "arsha",
              name: "Arsha Witoelar",
              status: "Undergraduate",
              role: "Undergraduate",
              imageUrl: "/people/arsha.jpg",
              bio: "",
              keywords: [
                "Multiphysics Simulations",
                "Reactor Design and Analysis",
                "Data Analysis",
              ],
            },
            {
              id: "hsiencc",
              name: "Andrew Chou",
              status: "Undergraduate",
              role: "Undergraduate",
              imageUrl: "/people/hsiencc.jpg",
              bio: "",
              keywords: [
                "Reactor Design and Simulation",
                "Systems Thermal Analysis",
                "Fluid Mechanics",
                "Process Automation",
              ],
            },
          ],
        },
        {
          id: "tunkleo",
          name: "Leo Tunkle",
          status: "Group Lead",
          role: "PhD student (Controls Lead)",
          imageUrl: "/people/tunkleo.jpg",
          keywords: [
            "Reinforcement Learning",
            "Reactor Control",
            "Reactor Modeling",
          ],
          children: [
            {
              id: "abkamal",
              name: "Dr. Kamal Kayode Abdulraheem",
              status: "Postdoc",
              role: "Schmidt AI in Science Postdoctoral Fellow",
              imageUrl: "/people/abkamal.jpg",
              keywords: [
                "Autonomous Control System",
                "Integrated Energy System",
                "Thermal Hydraulics",
                "Modeling and Simulation",
              ],
            },
            {
              id: "lprotche",
              name: "Lada Protcheva",
              status: "PhD Student",
              role: "PhD Student",
              imageUrl: "/people/lprotche.jpg",
              keywords: [
                "Autonomous Radiation Mapping",
                "Explainable AI",
                "Multiphysics Simulations",
              ],
              children: [
                {
                  id: "sshamant",
                  name: "Shamanth Shastry",
                  status: "Undergraduate",
                  role: "Undergraduate",
                  imageUrl: "/people/sshamant.jpeg",
                  keywords: [
                    "Machine Learning",
                    "Radiation Mapping",
                    "Data Analysis",
                  ],
                },
              ],
            },
            {
              id: "nucleai",
              name: "Logan Burnett",
              status: "PhD Student",
              role: "PhD Student",
              imageUrl: "/people/nucleai.jpg",
              keywords: [
                "Digital Twins",
                "Uncertainty Quantification",
                "Systems Engineering",
              ],
            },
            {
              id: "unabila",
              name: "Umme Mahbuba Nabila",
              status: "PhD Student",
              role: "PhD Student",
              imageUrl: "/people/unabila.png",
              keywords: [
                "Nuclear Energy",
                "Advanced Reactor Design",
                "Machine Learning",
                "Digital Twin",
              ],
            },
            {
              id: "pbahl",
              name: "Pranav Bahl",
              status: "Graduate",
              role: "MS Student",
              imageUrl: "/people/pbahl.jpg",
              keywords: [
                "Multiphysics Simulations",
                "Dynamical Systems",
                "Interpretable ML/AI",
              ],
            },
          ],
        },
        {
          id: "myerspat",
          name: "Patrick Myers",
          status: "Group Lead",
          role: "PhD student (HPC Lead)",
          imageUrl: "/people/myerspat.jpg",
          keywords: [
            "Transport methods",
            "Scientific computing",
            "Reactor physics",
            "Reduced order modeling",
          ],
          children: [
            {
              id: "aims01-machine",
              name: "AIMS01 Machine",
              status: "AIMS01 Machine",
              role: "AIMS01 Machine",
              imageUrl: "/people/default.jpg",
              keywords: ["Compute Node", "GPU"],
            },
            {
              id: "aims02-machine",
              name: "AIMS02 Machine",
              status: "AIMS02 Machine",
              role: "AIMS02 Machine",
              imageUrl: "/people/default.jpg",
              keywords: ["Compute Node", "Storage"],
            },
          ],
        },
      ],
    },
  ],
};
