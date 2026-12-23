import type { Subject, SubjectSlug } from '../types/publishing';

export const SUBJECTS: Subject[] = [
  {
    slug: 'artificial-intelligence',
    name: 'Artificial Intelligence',
    shortDescription:
      'Foundational machine learning, interpretable reasoning, multimodal architectures, and safe autonomous decision systems.',
    overview:
      'Our Artificial Intelligence portfolio brings together peer-reviewed theoretical advances, benchmark methodology, and empirical studies on trustworthy, aligned, and energy-efficient intelligent systems across scientific and societal domains.',
    keyThemes: [
      'Interpretable & Mechanistic ML',
      'Multimodal Foundation Models',
      'AI Safety, Alignment & Evaluation',
      'Neuro-Symbolic Reasoning',
      'Federated & Privacy-Preserving Learning',
    ],
    iconName: 'BrainCircuit',
    demoCounts: {
      journals: 5,
      articles: 6,
      books: 2,
    },
  },
  {
    slug: 'computer-science',
    name: 'Computer Science',
    shortDescription:
      'Algorithms, distributed systems, formal verification, programming languages, and resilient software engineering.',
    overview:
      'Covering the full spectrum from theoretical computer science to large-scale systems engineering, Xilvora Ink Computer Science publications emphasize reproducibility, artifact evaluation, and rigorous formal analysis.',
    keyThemes: [
      'Distributed Consensus & Fault Tolerance',
      'Formal Methods & Program Verification',
      'Compiler Design & Type Systems',
      'Zero-Knowledge & Applied Cryptography',
      'High-Performance Computing',
    ],
    iconName: 'Cpu',
    demoCounts: {
      journals: 4,
      articles: 5,
      books: 2,
    },
  },
  {
    slug: 'engineering',
    name: 'Engineering',
    shortDescription:
      'Structural mechanics, sustainable energy systems, thermal engineering, and resilient civil and industrial infrastructure.',
    overview:
      'Engineering titles at Xilvora Ink connect analytical modeling with experimental validation across mechanical, civil, aerospace, and energy-conversion systems designed for long-horizon reliability.',
    keyThemes: [
      'Grid-Scale Renewable Integration',
      'Structural Health Monitoring',
      'Additive & Precision Manufacturing',
      'Thermal Management & Fluid Dynamics',
      'Resilient Urban Infrastructure',
    ],
    iconName: 'Cog',
    demoCounts: {
      journals: 4,
      articles: 4,
      books: 3,
    },
  },
  {
    slug: 'data-science',
    name: 'Data Science',
    shortDescription:
      'Statistical inference, causal discovery, scalable data pipelines, uncertainty quantification, and reproducible analytics.',
    overview:
      'The Data Science discipline bridges mathematical statistics, computational scalability, and domain-grounded decision science with strong commitments to open datasets and transparent validation protocols.',
    keyThemes: [
      'Causal Inference in Observational Data',
      'Spatiotemporal & Graph Analytics',
      'Synthetic Data & Differential Privacy',
      'Uncertainty Quantification',
      'Streaming Telemetry & Anomaly Detection',
    ],
    iconName: 'BarChart3',
    demoCounts: {
      journals: 5,
      articles: 5,
      books: 5,
    },
  },
  {
    slug: 'robotics',
    name: 'Robotics',
    shortDescription:
      'Embodied perception, compliant actuation, tactile manipulation, motion planning, and human-robot collaboration.',
    overview:
      'Robotics publications explore physical intelligence in unstructured environments, spanning legged locomotion, soft robotics, surgical manipulators, and multi-agent field coordination.',
    keyThemes: [
      'Visuotactile Manipulation',
      'Whole-Body Locomotion Control',
      'Soft & Bio-Inspired Actuation',
      'Simultaneous Localization & Mapping',
      'Safe Human-Robot Interaction',
    ],
    iconName: 'Bot',
    demoCounts: {
      journals: 2,
      articles: 2,
      books: 1,
    },
  },
  {
    slug: 'information-technology',
    name: 'Information Technology',
    shortDescription:
      'Enterprise network architecture, cloud-native governance, cybersecurity operations, and digital public infrastructure.',
    overview:
      'Focused on operational resilience and interoperable digital infrastructure, our Information Technology catalog examines network telemetry, zero-trust security, and socio-technical systems management.',
    keyThemes: [
      'Zero-Trust Network Architecture',
      'Cloud-Edge Continuum Orchestration',
      'Digital Public Infrastructure',
      'Post-Quantum Migration Readiness',
      'Incident Telemetry & Threat Modeling',
    ],
    iconName: 'Server',
    demoCounts: {
      journals: 3,
      articles: 3,
      books: 2,
    },
  },
  {
    slug: 'electronics',
    name: 'Electronics',
    shortDescription:
      'Integrated circuits, silicon photonics, low-power embedded architectures, RF front-ends, and neuromorphic hardware.',
    overview:
      'Electronics journals and monographs highlight device-to-system co-design, ultra-low-power sensing, wide-bandgap power electronics, and next-generation optical interconnects.',
    keyThemes: [
      'Silicon Photonics & Optical Links',
      'Neuromorphic & In-Memory Computing',
      'Wide-Bandgap Power Electronics',
      'Biomedical Micro-Sensors',
      'RF & Millimeter-Wave Circuits',
    ],
    iconName: 'CircuitBoard',
    demoCounts: {
      journals: 2,
      articles: 3,
      books: 2,
    },
  },
  {
    slug: 'mathematics',
    name: 'Mathematics',
    shortDescription:
      'Applied analysis, stochastic processes, discrete optimization, algebraic topology, and scientific numerical methods.',
    overview:
      'Xilvora Ink Mathematics publishes rigorous proofs, structure-preserving numerical integrators, and foundational theorems powering modern physics, cryptography, and optimization.',
    keyThemes: [
      'Partial Differential Equations',
      'Convex & Combinatorial Optimization',
      'Stochastic Analysis & Random Matrices',
      'Topological Data Analysis',
      'Structure-Preserving Numerical Methods',
    ],
    iconName: 'Sigma',
    demoCounts: {
      journals: 3,
      articles: 3,
      books: 3,
    },
  },
  {
    slug: 'physics',
    name: 'Physics',
    shortDescription:
      'Quantum information, condensed matter phenomena, precision metrology, ultrafast optics, and computational astrophysics.',
    overview:
      'Spanning experimental breakthroughs and theoretical frameworks, Physics publications explore topological phases, fault-tolerant quantum architectures, and precision sensing.',
    keyThemes: [
      'Quantum Error Correction & Metrology',
      'Topological & Correlated Materials',
      'Ultrafast Laser Spectroscopy',
      'Plasma & Fusion Diagnostics',
      'Computational Astrophysics',
    ],
    iconName: 'Atom',
    demoCounts: {
      journals: 3,
      articles: 3,
      books: 2,
    },
  },
  {
    slug: 'chemistry',
    name: 'Chemistry',
    shortDescription:
      'Sustainable catalysis, electrochemistry, molecular synthesis, computational reaction modeling, and analytical chemistry.',
    overview:
      'Our Chemistry program emphasizes green synthetic pathways, electrocatalytic energy conversion, and machine-guided molecular discovery verified by reproducible spectroscopic characterization.',
    keyThemes: [
      'Green & Biocatalytic Synthesis',
      'Electrocatalysis & Carbon Capture',
      'Solid-State Battery Electrolytes',
      'Operando Spectroscopy',
      'Retrosynthetic Reaction Planning',
    ],
    iconName: 'FlaskConical',
    demoCounts: {
      journals: 2,
      articles: 2,
      books: 1,
    },
  },
  {
    slug: 'materials-science',
    name: 'Materials Science',
    shortDescription:
      '2D heterostructures, metamaterials, bio-degradable polymers, alloy design, and characterization at nanoscale resolution.',
    overview:
      'Materials Science volumes unite synthesis, multiscale simulation, and mechanical or optoelectronic characterization to accelerate durable and circular functional materials.',
    keyThemes: [
      'Two-Dimensional Heterostructures',
      'Architected Mechanical Metamaterials',
      'Circular & Bio-Derived Polymers',
      'High-Entropy Alloys',
      'In-Situ Electron Microscopy',
    ],
    iconName: 'Layers',
    demoCounts: {
      journals: 2,
      articles: 2,
      books: 1,
    },
  },
  {
    slug: 'environmental-science',
    name: 'Environmental Science',
    shortDescription:
      'Climate attribution, watershed hydrology, biodiversity monitoring, circular resource loops, and urban heat mitigation.',
    overview:
      'Environmental Science research examines coupled human-natural systems, remote sensing of ecosystem resilience, and evidence-based decarbonization and adaptation strategies.',
    keyThemes: [
      'Regional Climate & Extremes Modeling',
      'Watershed Biogeochemistry',
      'Acoustic & Satellite Biodiversity Sensing',
      'Circular Industrial Ecology',
      'Urban Microclimate Adaptation',
    ],
    iconName: 'Leaf',
    demoCounts: {
      journals: 1,
      articles: 4,
      books: 2,
    },
  },
  {
    slug: 'medical-and-health-sciences',
    name: 'Medical and Health Sciences',
    shortDescription:
      'Clinical decision support, translational genomics, epidemiology, diagnostic imaging, and equitable health delivery.',
    overview:
      'Committed to transparent clinical reporting and patient-centered outcomes, Medical and Health Sciences covers translational biomedical research, biostatistics, and public health systems.',
    keyThemes: [
      'Clinical Decision Support & Auditing',
      'Translational & Spatial Genomics',
      'Infectious Disease Surveillance',
      'Point-of-Care Diagnostics',
      'Health Equity & Implementation Science',
    ],
    iconName: 'HeartPulse',
    demoCounts: {
      journals: 1,
      articles: 3,
      books: 1,
    },
  },
  {
    slug: 'social-sciences',
    name: 'Social Sciences',
    shortDescription:
      'Technology governance, computational sociology, science policy, urban demographics, and institutional trust.',
    overview:
      'Social Sciences scholarship investigates how institutions, communities, and policy frameworks adapt to technological transformation, environmental shifts, and demographic change.',
    keyThemes: [
      'Algorithmic Governance & Public Accountability',
      'Science & Technology Policy',
      'Digital Literacy & Civic Participation',
      'Demographic & Labor Transitions',
      'Qualitative & Mixed-Methods Inquiry',
    ],
    iconName: 'Users',
    demoCounts: {
      journals: 3,
      articles: 4,
      books: 1,
    },
  },
  {
    slug: 'business-and-management',
    name: 'Business and Management',
    shortDescription:
      'Resilient supply chains, sustainable operations, organizational governance, innovation strategy, and digital markets.',
    overview:
      'Business and Management publications deliver empirical and analytical insights into organizational transformation, decarbonized logistics, R&D strategy, and responsible corporate governance.',
    keyThemes: [
      'Supply Chain Resilience & Decarbonization',
      'Platform Economics & Market Design',
      'Organizational Adaptation to Automation',
      'Sustainable Finance & Reporting',
      'R&D Portfolio Governance',
    ],
    iconName: 'Briefcase',
    demoCounts: {
      journals: 2,
      articles: 3,
      books: 2,
    },
  },
  {
    slug: 'medicine',
    name: 'Medicine',
    shortDescription:
      'Precision oncology, clinical AI diagnostics, cellular immunotherapy, and translational biostatistics.',
    overview:
      'Peer-reviewed clinical and translational medical scholarship focused on reproducible diagnostic calibration, therapeutic innovation, and equitable global care.',
    keyThemes: [
      'Precision Oncology & Genomics',
      'Clinical AI & Diagnostic Calibration',
      'Cellular Immunotherapy',
      'Translational Epidemiology',
      'Global Health Systems',
    ],
    iconName: 'HeartPulse',
    demoCounts: {
      journals: 2,
      articles: 4,
      books: 2,
    },
  },
  {
    slug: 'business',
    name: 'Business & Economics',
    shortDescription:
      'Algorithmic market design, decarbonized global supply chains, industrial economics, and organizational strategy.',
    overview:
      'Analytical monographs, handbooks, and peer-reviewed journals addressing sustainable urban markets, resilient logistics, and digital economic institutions.',
    keyThemes: [
      'Algorithmic Market Design',
      'Decarbonizing Global Supply Chains',
      'Sustainable Urban Markets',
      'Corporate Governance & ESG Metrics',
      'Digital Platform Regulation',
    ],
    iconName: 'TrendingUp',
    demoCounts: {
      journals: 2,
      articles: 3,
      books: 3,
    },
  },
  {
    slug: 'humanities',
    name: 'Humanities',
    shortDescription:
      'Digital archives, algorithmic epistemology, ethics of governance, history of science, and quantitative aesthetics.',
    overview:
      'Scholarship bridging classical humanities inquiry, archival provenance, philosophy of technology, and computational methods for cultural heritage.',
    keyThemes: [
      'Post-Digital Archives & Provenance',
      'Philosophy of Science & Computation',
      'Quantitative Aesthetics',
      'History of Scientific Institutions',
      'Ethics of Autonomous Systems',
    ],
    iconName: 'BookOpen',
    demoCounts: {
      journals: 2,
      articles: 3,
      books: 3,
    },
  },
  {
    slug: 'life-sciences',
    name: 'Life Sciences',
    shortDescription:
      'Molecular biology, computational proteomics, synthetic bioengineering, and ecosystem biodiversity modeling.',
    overview:
      'Open-research monographs and interdisciplinary journals covering cellular mechanisms, molecular biochemistry, and quantitative ecological systems.',
    keyThemes: [
      'Spatial Transcriptomics & Proteomics',
      'Synthetic Biology & Metabolic Design',
      'Microbiome & Host Dynamics',
      'Ecosystem Biodiversity & Conservation',
      'Bioinformatics Pipelines',
    ],
    iconName: 'Dna',
    demoCounts: {
      journals: 2,
      articles: 3,
      books: 2,
    },
  },
  {
    slug: 'law-policy',
    name: 'Law & Policy',
    shortDescription:
      'Algorithmic governance, administrative accountability, climate regulation, and international AI compliance.',
    overview:
      'Interdisciplinary legal and policy scholarship examining constitutional accountability, public-sector algorithmic transparency, and global regulatory frameworks.',
    keyThemes: [
      'Algorithmic Governance & Public Law',
      'Regulatory Auditing of AI Systems',
      'Environmental & Climate Treaties',
      'Intellectual Property & Open Licensing',
      'Digital Public Infrastructure Policy',
    ],
    iconName: 'Scale',
    demoCounts: {
      journals: 2,
      articles: 3,
      books: 2,
    },
  },
  {
    slug: 'earth-climate',
    name: 'Earth & Climate',
    shortDescription:
      'Climate governance, watershed hydrology, planetary decarbonization, and atmospheric telemetry.',
    overview:
      'Research connecting Earth observation, biogeochemical modeling, and evidence-based climate adaptation policies.',
    keyThemes: [
      'Urban Microclimate & Heat Mitigation',
      'Climate Governance in the 21st Century',
      'Carbon Accounting & Lifecycle Telemetry',
      'Coastal & Watershed Resilience',
      'Earth-Observation Data Assimilation',
    ],
    iconName: 'Globe',
    demoCounts: {
      journals: 2,
      articles: 3,
      books: 2,
    },
  },
];

export const SUBJECT_ALIAS_MAP: Record<SubjectSlug, SubjectSlug[]> = {
  'computer-science': ['computer-science', 'artificial-intelligence', 'data-science'],
  'artificial-intelligence': ['artificial-intelligence', 'computer-science', 'data-science'],
  engineering: ['engineering', 'materials-science', 'electronics', 'robotics'],
  'data-science': ['data-science', 'artificial-intelligence', 'mathematics'],
  robotics: ['robotics', 'engineering', 'artificial-intelligence'],
  'information-technology': ['information-technology', 'computer-science'],
  electronics: ['electronics', 'engineering', 'physics'],
  mathematics: ['mathematics', 'physics', 'data-science'],
  physics: ['physics', 'mathematics', 'materials-science'],
  chemistry: ['chemistry', 'materials-science'],
  'materials-science': ['materials-science', 'chemistry', 'engineering'],
  'environmental-science': ['environmental-science', 'earth-climate'],
  'medical-and-health-sciences': ['medical-and-health-sciences', 'medicine', 'life-sciences'],
  'social-sciences': ['social-sciences', 'law-policy', 'humanities'],
  'business-and-management': ['business-and-management', 'business'],
  medicine: ['medicine', 'medical-and-health-sciences', 'life-sciences'],
  business: ['business', 'business-and-management', 'social-sciences'],
  humanities: ['humanities', 'social-sciences', 'law-policy'],
  'life-sciences': ['life-sciences', 'medical-and-health-sciences', 'chemistry'],
  'law-policy': ['law-policy', 'social-sciences', 'business-and-management'],
  'earth-climate': ['earth-climate', 'environmental-science', 'engineering'],
};

export function getSubjectBySlug(slug: string): Subject | undefined {
  return SUBJECTS.find((subject) => subject.slug === (slug as SubjectSlug));
}

export function getRelatedSubjectSlugs(slug: SubjectSlug): SubjectSlug[] {
  return SUBJECT_ALIAS_MAP[slug] ?? [slug];
}
