export interface PortfolioProject {
  id: string;
  index: string;
  name: string;
  year: string;
  category: string;
  overview: string;
  problem: string;
  technologies: string[];
  functionality: string[];
  githubUrl?: string;
  liveUrl?: string;
  isEditablePlaceholder?: boolean;
  previewMetrics: { label: string; value: string }[];
}

export interface PortfolioSkillCategory {
  category: string;
  items: string[];
}

export interface PortfolioEducation {
  degree: string;
  specialization: string;
  institution: string;
  period: string;
  focusAreas: string[];
  isInstitutionPlaceholder?: boolean;
}

export interface PortfolioExperienceItem {
  index: string;
  role: string;
  organization: string;
  period: string;
  summary: string;
  isEditablePlaceholder?: boolean;
}

export interface PortfolioContactItem {
  label: string;
  value: string;
  href?: string;
  isEditablePlaceholder?: boolean;
}

/**
 * Editable portfolio configuration for Kratika Tugnawat.
 * Update any placeholder entry below without modifying layout components.
 */
export const PORTFOLIO_DATA = {
  nameFirst: "KRATIKA",
  nameLast: "TUGNAWAT",
  fullName: "Kratika Tugnawat",
  tagline: "Technology. Creativity. Problem Solving.",
  roleLine: "B.Tech Computer Science & Data Science (CSDS) · Full-Stack & Applied AI Builder",
  introduction:
    "Engineering thoughtful software at the intersection of full-stack architecture, data science, applied machine learning, and minimalist product design. Focused on building systems that turn complex technical problems into clear, trustworthy digital experiences.",

  about: {
    lead: "I build practical, end-to-end digital products—combining systems engineering, data-driven analysis, and intentional visual craft.",
    paragraphs: [
      "Pursuing a B.Tech in Computer Science and Data Science (CSDS), my work focuses on bridging rigorous backend engineering and applied AI with clean, human-centered interfaces.",
      "I approach software development from first principles: define the real problem clearly, design clean data models and transparent algorithms, eliminate visual clutter, and ship functional systems that hold up in production.",
      "My core interests span full-stack web engineering, digital content authenticity and forensics, applied machine learning, and refined editorial interaction design.",
    ],
    pillars: [
      { label: "Focus", value: "Full-Stack Engineering & Applied AI" },
      { label: "Discipline", value: "Computer Science & Data Science" },
      { label: "Approach", value: "First-Principles · Evidence-Driven" },
      { label: "Design Ethos", value: "Minimalist · Functional · Clear" },
    ],
  },

  education: [
    {
      degree: "Bachelor of Technology (B.Tech)",
      specialization: "Computer Science and Data Science (CSDS)",
      institution: "[Add University / College Name]",
      period: "[Add Graduation Year, e.g., 2022 – 2026]",
      focusAreas: [
        "Data Structures & Algorithms",
        "Data Science & Statistical Analysis",
        "Machine Learning & Applied AI",
        "Database Systems & Web Engineering",
      ],
      isInstitutionPlaceholder: true,
    },
  ] as PortfolioEducation[],

  skills: [
    {
      category: "Programming",
      items: ["Python", "TypeScript", "JavaScript", "SQL"],
    },
    {
      category: "Development",
      items: [
        "Next.js",
        "React",
        "FastAPI",
        "Tailwind CSS",
        "REST API Architecture",
        "PostgreSQL",
        "SQLAlchemy",
      ],
    },
    {
      category: "Data Science",
      items: [
        "NumPy",
        "SciPy",
        "Signal & Frequency Analysis (2D-FFT / STFT)",
        "Statistical Feature Engineering",
        "Data Visualization",
      ],
    },
    {
      category: "Artificial Intelligence",
      items: [
        "Computer Vision (OpenCV)",
        "Calibrated Forensic ML Classifiers",
        "Hugging Face Inference Integration",
        "Text Stylometry & Claim Extraction",
      ],
    },
    {
      category: "Tools and Technologies",
      items: [
        "Git & GitHub",
        "Docker",
        "Render Cloud Deployment",
        "C2PA Content Credentials",
        "ReportLab PDF Generation",
        "SMTP / MIME Email Delivery",
        "Pytest & Ruff",
      ],
    },
  ] as PortfolioSkillCategory[],

  projects: [
    {
      id: "proofai",
      index: "01",
      name: "PROOFAI",
      year: "2026",
      category: "Digital Forensics · Full-Stack AI Platform",
      overview:
        "A commercial-grade digital content authenticity and forensic intelligence platform engineered to investigate images, video, audio, PDFs, and text with transparent, evidence-backed conclusions.",
      problem:
        "Synthetic media and manipulated digital assets are increasingly difficult to evaluate, yet most tools return opaque single-number AI scores without provenance checks, forensic artifacts, or verifiable evidence.",
      technologies: [
        "Next.js 15",
        "TypeScript",
        "Tailwind CSS",
        "Framer Motion",
        "FastAPI",
        "Python",
        "PostgreSQL",
        "OpenCV",
        "SciPy",
        "c2pa-python",
        "ReportLab",
        "Docker",
      ],
      functionality: [
        "Five live forensic pipelines: Image (EXIF, ELA heatmaps, 2D-FFT, noise CV), Video (keyframe temporal & facial continuity), Audio (STFT spectrograms, 13-band DCT cepstral scoring), PDF, and Text.",
        "11-module Detection Model Registry combining deterministic forensics, calibrated ML classifiers, and optional Hugging Face Inference API hooks.",
        "Cryptographic C2PA Content Credentials verification alongside XMP edit history and IPTC DigitalSourceType parsing.",
        "Zero-key contextual claim lookup via Wikipedia MediaWiki & Crossref Scholarly APIs with manual analyst source attachment.",
        "Argon2id + rotating HttpOnly JWT authentication, SHA-256 hashed PDF & JSON dossiers, and transactional Gmail SMTP report delivery.",
      ],
      githubUrl: "https://github.com/kratikatugnawat12-web/proofai",
      liveUrl: "https://proofai-web.onrender.com",
      previewMetrics: [
        { label: "Pipelines", value: "Image · Video · Audio · PDF · Text" },
        { label: "Detection Registry", value: "11 Active Forensic Modules" },
        { label: "Provenance", value: "C2PA X.509 + JUMBF / XMP" },
        { label: "Reporting", value: "SHA-256 PDF + Gmail Delivery" },
      ],
    },
    {
      id: "project-slot-02",
      index: "02",
      name: "[Add Selected Project 02]",
      year: "Editable Slot",
      category: "Data Science · Machine Learning",
      overview:
        "Editable portfolio entry ready for your next data science, machine learning, or software engineering project. Update this card in src/lib/portfolio-data.ts.",
      problem:
        "[Describe the core problem this project solved and why it mattered.]",
      technologies: ["Python", "Data Science", "Add Stack"],
      functionality: [
        "[Key architectural highlight or measurable technical capability #1]",
        "[Key architectural highlight or measurable technical capability #2]",
        "[Key architectural highlight or measurable technical capability #3]",
      ],
      isEditablePlaceholder: true,
      previewMetrics: [
        { label: "Status", value: "Editable Placeholder" },
        { label: "Config File", value: "src/lib/portfolio-data.ts" },
      ],
    },
    {
      id: "project-slot-03",
      index: "03",
      name: "[Add Selected Project 03]",
      year: "Editable Slot",
      category: "Web Engineering · Design Systems",
      overview:
        "Editable portfolio entry ready for an additional software product, research prototype, or open-source project. Update this card in src/lib/portfolio-data.ts.",
      problem:
        "[Describe the user or engineering challenge addressed by this project.]",
      technologies: ["TypeScript", "Next.js", "Add Stack"],
      functionality: [
        "[Core feature or engineering contribution #1]",
        "[Core feature or engineering contribution #2]",
      ],
      isEditablePlaceholder: true,
      previewMetrics: [
        { label: "Status", value: "Editable Placeholder" },
        { label: "Config File", value: "src/lib/portfolio-data.ts" },
      ],
    },
  ] as PortfolioProject[],

  experience: [
    {
      index: "01",
      role: "Creator & Full-Stack Engineer",
      organization: "PROOFAI (Independent Product)",
      period: "2026",
      summary:
        "Architected, engineered, and deployed an independent multi-modal digital content authenticity platform spanning FastAPI, PostgreSQL, OpenCV/SciPy forensic pipelines, C2PA verification, Gmail SMTP delivery, and a responsive Next.js frontend.",
    },
    {
      index: "02",
      role: "[Add Internship / Technical Role]",
      organization: "[Organization / Team Name]",
      period: "[Dates]",
      summary:
        "Editable placeholder—add verified internships, research assistantships, or open-source contributions here in src/lib/portfolio-data.ts.",
      isEditablePlaceholder: true,
    },
    {
      index: "03",
      role: "[Add Certification / Achievement]",
      organization: "[Issuing Institution / Event]",
      period: "[Year]",
      summary:
        "Editable placeholder—add verified academic honors, hackathon placements, or technical certifications here in src/lib/portfolio-data.ts.",
      isEditablePlaceholder: true,
    },
  ] as PortfolioExperienceItem[],

  contact: [
    {
      label: "GitHub",
      value: "github.com/kratikatugnawat12-web",
      href: "https://github.com/kratikatugnawat12-web",
    },
    {
      label: "Email",
      value: "[Add Your Email Address]",
      isEditablePlaceholder: true,
    },
    {
      label: "LinkedIn",
      value: "[Add Your LinkedIn Profile URL]",
      isEditablePlaceholder: true,
    },
    {
      label: "Live Flagship",
      value: "proofai-web.onrender.com",
      href: "https://proofai-web.onrender.com",
    },
  ] as PortfolioContactItem[],
};
