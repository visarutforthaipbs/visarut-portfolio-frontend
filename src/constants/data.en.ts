import type { awards, workExperience } from "@/constants/data";

/** English version of the About page data. Keep the order and entries in step with data.tsx. */
export const workExperienceEn: typeof workExperience = [
  {
    year: "2023 - present",
    company: "Thai PBS",
    position: "Data analyst and data visualisation",
    description:
      "Develops digital media content and visual communication of data, including analysing complex data and turning it into information that is easy to understand.",
    responsibilities: [
      "Analyse data and build interactive data visualisations",
      "Develop web applications for presenting news data",
      "Work with the news team on digital media content",
    ],
    current: true,
  },
  {
    year: "2019 - present",
    company: "Labour Rights Promotion Network Foundation (LPN)",
    position: "Website administrator",
    description:
      "Responsible for developing and looking after the organisation's website, managing digital content and communicating online in support of its labour rights work.",
    responsibilities: [
      "Develop and maintain the organisation's website and content management system",
      "Create digital media content to campaign for labour rights",
      "Manage the website and online communication channels",
      "Take photographs and video for publicity and to document the work",
    ],
    current: false,
  },
  {
    year: "2021 - 2022",
    company: "Lanna Project",
    position: "Founder",
    description:
      "Founded and ran a media production organisation focused on telling stories about social and environmental problems in northern Thailand through documentary photography, video and digital media.",
    responsibilities: [
      "Planned and ran social communication projects on the environment",
      "Took documentary photographs and video for social campaigns",
      "Coordinated with networks of NGOs and communities",
      "Developed websites and digital platforms for publishing content",
    ],
    current: false,
  },
  {
    year: "2023",
    company: "Move Forward Party, Chiang Mai branch",
    position: "Social Media Manager",
    description:
      "Managed social media strategy for political communication and for public participation in the democratic process during the election.",
    responsibilities: [
      "Planned and carried out the social media communication strategy",
      "Created image and video content to publicise policies",
      "Managed the online community and responded to the public",
      "Analysed the reach and performance of content",
    ],
    current: false,
  },
  {
    year: "2018 - 2021",
    company: "Realframe",
    position: "Website administrator",
    description: "Looked after the website of Realframe, a photography organisation for human rights.",
    responsibilities: ["Designed UI/UX suited to visual storytelling", "Maintained and updated the website"],
    current: false,
  },
  {
    year: "2015",
    company: "The Nation newspaper",
    position: "Newspaper reporter",
    description:
      "Reported on society, politics and environmental issues, took photographs for news stories and created content for digital platforms.",
    responsibilities: [
      "Gathered information and wrote news on social issues",
      "Took news and documentary photographs",
      "Interviewed key figures and people involved in the stories",
    ],
    current: false,
  },
];

export const awardsEn: typeof awards = [
  {
    year: "2018",
    title: "First place, photography",
    category: "Getting Outside category",
    organization: "Olympus Global Open Photo Contest",
  },
  {
    year: "2017",
    title: "Third place, photography",
    category: "",
    organization: "Aurora Humanitarian Initiative",
  },
];
