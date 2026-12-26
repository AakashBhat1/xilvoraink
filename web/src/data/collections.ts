import type { ScholarlyCollection } from '../types/publishing';

export const COLLECTIONS: ScholarlyCollection[] = [
  {
    id: 'col-01',
    slug: 'verifiable-ai-safety-and-auditing',
    title: 'Verifiable AI Safety, Interpretability & Algorithmic Auditing',
    category: 'Thematic Collection',
    description:
      'Curated peer-reviewed research on sparse autoencoder auditing, subgroup calibration in clinical AI, and participatory municipal algorithm governance.',
    curator: 'Dr. Clara Linwood & Prof. Samuel Brennan',
    curatorAffiliation: 'Editorial Advisory Board (Demonstration)',
    subjectSlugs: ['computer-science', 'artificial-intelligence', 'law-policy'],
    articleSlugs: [
      'sparse-autoencoder-auditing-multimodal-transformers',
      'systematic-review-clinical-ai-subgroup-calibration',
      'participatory-algorithmic-audits-municipal-welfare-portals',
    ],
    bookSlugs: [
      'verifiable-interpretability-foundation-models',
      'handbook-algorithmic-governance-and-public-infrastructure',
    ],
    journalSlugs: [
      'computational-intelligence-autonomous-systems',
      'reviews-artificial-intelligence-alignment',
    ],
    publishedYear: 2026,
    openAccessCount: 4,
  },
  {
    id: 'col-02',
    slug: 'un-sdg-climate-and-circular-engineering',
    title: 'UN SDG Impact Collection: Decarbonization & Climate Resilience',
    category: 'SDG Impact',
    description:
      'Interdisciplinary monographs, journal articles, and handbooks supporting SDG 7, SDG 11, and SDG 13 through electrocatalysis, circular manufacturing, and watershed hydrology.',
    curator: 'Dr. Mireille Laurent & Prof. Tomas Valverde',
    curatorAffiliation: 'Sustainability Compact Working Group (Demo)',
    subjectSlugs: ['earth-climate', 'environmental-science', 'engineering', 'business'],
    articleSlugs: [
      'operando-electrocatalysis-nitrogen-doped-carbon-membranes',
      'watershed-drought-memory-satellite-radar-interferometry',
      'circular-remanufacturing-contracts-scope-three-decarbonization',
    ],
    bookSlugs: [
      'sustainable-electrocatalysis-and-circular-materials-edited',
      'watershed-hydrology-and-climate-resilience-edited',
      'reference-decarbonized-supply-chains-and-circular-operations',
    ],
    journalSlugs: [
      'frontiers-environmental-earth-systems',
      'bulletin-materials-chemical-engineering',
    ],
    publishedYear: 2026,
    openAccessCount: 5,
  },
  {
    id: 'col-03',
    slug: 'quantum-information-and-fault-tolerant-systems',
    title: 'Quantum Information, Cryogenic Photonics & Fault Tolerance',
    category: 'Methodology',
    description:
      'Theoretical reviews and hardware-software co-design studies covering quantum LDPC stabilizer codes, co-packaged photonics, and post-quantum grid migration.',
    curator: 'Prof. Arjun Deshmukh & Dr. Lukas Novak',
    curatorAffiliation: 'Physical & Mathematical Sciences Board (Demo)',
    subjectSlugs: ['physics', 'mathematics', 'electronics', 'computer-science'],
    articleSlugs: [
      'co-packaged-silicon-photonics-cryogenic-quantum-interconnects',
      'review-quantum-ldpc-stabilizer-codes-fault-tolerance',
      'case-study-post-quantum-tls-migration-municipal-grid',
    ],
    bookSlugs: [
      'reference-work-quantum-error-correction-photonics',
      'applied-numerical-analysis-and-uncertainty-textbook',
    ],
    journalSlugs: [
      'physical-sciences-quantum-foundations',
      'electronics-photonics-microsystem-letters',
    ],
    publishedYear: 2026,
    openAccessCount: 3,
  },
  {
    id: 'col-04',
    slug: 'open-artifact-and-reproducible-science-charter',
    title: 'Open Artifact Verification & Transparent Peer Review Showcase',
    category: 'Open Research',
    description:
      'Flagship open-access editorials and benchmark methodology papers demonstrating reproducible code bundles, data availability statements, and open peer-review standards.',
    curator: 'Dr. Mei-Ling Choy & Dr. Amara Osei',
    curatorAffiliation: 'Xilvora Open Science Committee (Demo)',
    subjectSlugs: ['data-science', 'medicine', 'life-sciences', 'humanities'],
    articleSlugs: [
      'editorial-reproducible-artifacts-open-peer-review-charter',
      'editorial-open-metadata-standards-scholarly-stewardship',
      'conformal-prediction-intervals-nonstationary-time-series',
    ],
    bookSlugs: ['clinical-decision-support-and-equitable-biostatistics'],
    journalSlugs: [
      'data-science-statistical-computing',
      'health-informatics-clinical-medicine',
    ],
    publishedYear: 2026,
    openAccessCount: 4,
  },
];
