export type LanguagePreference = "auto" | "en" | "es" | "fr";

export type ExperienceCategory =
  | "all"
  | "hospitality"
  | "protocol"
  | "weddings"
  | "marketing";

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  location: string;
  period: string;
  category: Exclude<ExperienceCategory, "all">;
  highlights: string[];
}

export interface NotableEventItem {
  role: string;
  year: string;
  event: string;
}

export interface EducationItem {
  degree: string;
  institution: string;
  location: string;
  period: string;
  details?: string[];
}

export interface VolunteeringItem {
  role: string;
  period: string;
  organization: string;
  location: string;
}

export const ZARA_PROFILE = {
  name: "Zara Olivares",
  headline: "Luxury Client Experience · Events & Protocol",
  location: "Paris, France",
  authorization: "Authorized to work in France",
  phone: "+34 626 933 895",
  email: "zaraolivaresc@gmail.com",
  linkedin: "Zara Olivares",
  about: [
    "Client-focused hospitality and events professional with experience serving high-profile and VIP clientele with discretion, warmth, and attention to detail—from diplomatic protocol and destination weddings to a private wellness bathhouse.",
    "Research on Japanese omotenashi hospitality and an international background across Mexico, the United States, Spain, and France shape a refined, anticipatory approach to service. Currently completing an MBA in Communication and Strategic Marketing at EFAP Paris, with a strong focus on the luxury sector.",
  ],
  languages: [
    { language: "Spanish", level: "Native" },
    { language: "English", level: "Fluent" },
    { language: "French", level: "Intermediate" },
  ],
  skills: [
    "Luxury Client Experience & Personalized Service",
    "VIP & High-Profile Client Relations",
    "Discretion & Confidentiality",
    "Event & Protocol Management",
    "PR & Brand Outreach",
    "Social Media Management",
    "Adobe Creative Suite (Photoshop, Illustrator, InDesign)",
    "Microsoft Office (Excel, Word, PowerPoint)",
    "Critical Thinking",
  ],
};

export const EXPERIENCE_ITEMS: ExperienceItem[] = [
  {
    id: "riela-bathhouse",
    role: "Hostess — Guest Experience & Client Service",
    organization: "Riela Bathhouse",
    location: "Madrid, Spain",
    period: "Mar – Jun 2026",
    category: "hospitality",
    highlights: [
      "Delivered highly personalized, discreet service to high-profile clientele, including artists and public figures, upholding strict privacy standards in a private, no-phone environment.",
      "Earned approximately 50 five-star guest reviews mentioning her by name, highlighting personalized care and attentive service.",
      "Coordinated private groups of up to 20 guests, managing preparation, reception, and on-site assistance.",
      "Contributed to PR and brand outreach by identifying and contacting relevant media and lifestyle publications to strengthen brand visibility.",
    ],
  },
  {
    id: "ugd-marketing",
    role: "Marketing and Communications Manager",
    organization: "Universidad Gestalt de Diseño (UGD)",
    location: "Remote, Mexico",
    period: "Apr 2026 – Present",
    category: "marketing",
    highlights: [
      "Lead marketing and communications for a private design university, overseeing brand positioning, advertising, and student recruitment.",
      "Direct social media strategy and manage the external creative agency for content planning and design, reviewing and approving all creative output.",
      "Defined the aesthetic guidelines for the institution's comprehensive rebranding.",
      "Plan advertising campaigns to drive enrollment and build partnerships with local companies and schools.",
      "Redesigned the admissions department structure, including role definitions, hiring, and interview workflows.",
    ],
  },
  {
    id: "paola-perdomo",
    role: "Wedding Planner Assistant",
    organization: "Paola Perdomo Wedding Planner",
    location: "Madrid, Spain",
    period: "Nov 2025 – Sep 2026",
    category: "weddings",
    highlights: [
      "Supported planning, coordination, and on-site management of bespoke weddings, working directly with couples and suppliers through event day.",
      "Coordinated venues, catering, décor, entertainment, and timelines in alignment with client expectations.",
      "Supported an international destination wedding in Sardinia, Italy, coordinating between Mexican clients and Italian suppliers on-site.",
    ],
  },
  {
    id: "usnavy-senior",
    role: "Senior Protocol Assistant",
    organization: "USNAVY League Madrid",
    location: "Madrid, Spain",
    period: "2025 – 2026",
    category: "protocol",
    highlights: [
      "Managed VIP guest lists and protocol requirements for high-profile attendees, including senior military personnel, diplomats, and U.S. Embassy representatives.",
      "Coordinated monthly formal dinners and protocol events at the InterContinental Madrid, overseeing guest lists, attendance, and logistics.",
      "Collaborated directly with private security teams to ensure secure access and seamless arrivals for VIP guests.",
      "Served as key point of contact for corporate partners and private investment firms; supported guest accreditation and database management.",
    ],
  },
  {
    id: "espacio-koi",
    role: "Events and Protocol",
    organization: "Universidad Camilo José Cela · Espacio KOI",
    location: "Madrid, Spain",
    period: "2024 – 2025",
    category: "protocol",
    highlights: [
      "Assisted in managing Espacio KOI, a LEED Platinum sustainable event venue on Madrid's Paseo de la Castellana.",
      "Conducted venue visits and managed inquiries, bookings, and logistics for corporate and institutional clients.",
    ],
  },
  {
    id: "usnavy-junior",
    role: "Junior Protocol Assistant",
    organization: "USNAVY League Madrid",
    location: "Madrid, Spain",
    period: "2024 – 2025",
    category: "protocol",
    highlights: [
      "Supported the senior protocol team with event preparation, guest reception, and on-site coordination.",
    ],
  },
  {
    id: "peonias-eventos",
    role: "Wedding Planner Assistant",
    organization: "Peonias Eventos",
    location: "Madrid, Spain",
    period: "2024",
    category: "weddings",
    highlights: [
      "Assisted with wedding planning and on-site execution, collaborating with couples, venues, suppliers, and guest management.",
    ],
  },
];

export const NOTABLE_EVENTS: NotableEventItem[] = [
  { role: "Event Assistant", year: "2023", event: "Goya Awards 2023" },
  {
    role: "Event Assistant & Seating Organization",
    year: "2023",
    event: "Madrileño del Año Award 2023 · Madrid, Spain",
  },
  {
    role: "Protocol Assistant",
    year: "2022",
    event: "Honoris Causa Ceremony · Universidad Camilo José Cela",
  },
  {
    role: "Event Assistant",
    year: "2022",
    event: "Women's Film Festival · Madrid, Spain",
  },
];

export const EDUCATION_ITEMS: EducationItem[] = [
  {
    degree: "MBA Spécialisé in Communication et Marketing Stratégique",
    institution: "EFAP",
    location: "Paris, France",
    period: "2026 – 2027",
  },
  {
    degree: "Bachelor's Degree in Event Management and Protocol",
    institution: "Universidad Camilo José Cela",
    location: "Madrid, Spain",
    period: "2022 – 2026",
    details: [
      "Dissertation: Omotenashi: Adapting Japanese Hospitality Principles to Boutique Events in Spain, including one month of field research in Japan (March 2026).",
      "Erasmus Week, Vilnius Tech University, Lithuania (Nov 2022).",
      "Professional Discussion Group (Feb – May 2023); International Israel Program, HAC University (Jan – May 2023).",
    ],
  },
  {
    degree: "Wedding Planner Certification",
    institution: "Peonias Academy",
    location: "Madrid, Spain",
    period: "2024",
  },
  {
    degree: "French Language Studies",
    institution: "France Langue",
    location: "Bordeaux, France",
    period: "2021 – 2022",
  },
  {
    degree: "Communication Sciences",
    institution: "Tecnológico de Monterrey, Campus Monterrey",
    location: "Monterrey, Mexico",
    period: "2020 – 2021",
  },
  {
    degree: "High School Diploma",
    institution: "Cats Academy Boston",
    location: "Boston, USA",
    period: "2019 – 2020",
  },
];

export const VOLUNTEERING_ITEMS: VolunteeringItem[] = [
  {
    role: "Volunteer Organizer",
    period: "2024",
    organization: "Royal Brotherhood of Refuge and Piety",
    location: "Madrid, Spain",
  },
  {
    role: "Family Support & Event Organization",
    period: "2021 – 2022",
    organization: "Children's Oncology Hospital",
    location: "Veracruz, Mexico",
  },
];

export const SAMPLE_PROMPTS: { label: string; prompt: string; lang: string }[] = [
  {
    label: "Diplomatic protocol & VIP service",
    prompt: "Could you walk me through Zara's VIP hospitality and diplomatic protocol experience in Madrid?",
    lang: "EN",
  },
  {
    label: "Investigación sobre omotenashi",
    prompt: "Cuéntame sobre la tesis de Zara en Japón y cómo aplica el omotenashi al sector del lujo.",
    lang: "ES",
  },
  {
    label: "Parcours et études à Paris",
    prompt: "Parlez-moi de la formation actuelle de Zara à l'EFAP Paris et de ses langues.",
    lang: "FR",
  },
];
