import type { CallForPapers, SpecialIssue } from '../types/publishing';

export const SPECIAL_ISSUES: SpecialIssue[] = [
  {
    id: 'si-01',
    slug: 'mechanistic-interpretability-high-stakes-ai',
    title: 'Mechanistic Interpretability & Auditing for High-Stakes AI',
    journalSlug: 'reviews-artificial-intelligence-alignment',
    journalTitle: 'Reviews in Artificial Intelligence & Alignment',
    subjectSlugs: ['artificial-intelligence', 'computer-science', 'social-sciences'],
    status: 'Active',
    submissionDeadline: '2026-09-30',
    publishedDate: '2026-03-15',
    guestEditors: [
      {
        authorSlug: 'dr-clara-linwood',
        name: 'Dr. Clara Linwood',
        affiliation: 'Northbridge Institute of Technology (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0001 (Demo)',
        isCorresponding: true,
      },
      {
        authorSlug: 'dr-mei-ling-choy',
        name: 'Dr. Mei-Ling Choy',
        affiliation: 'Meridian Valley University (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0011 (Demo)',
      },
    ],
    summary:
      'This active special issue brings together foundational surveys, empirical feature-attribution benchmarks, and governance analyses evaluating how mechanistic interpretability tools perform under realistic distribution shifts.',
    topics: [
      'Sparse autoencoder feature decomposition in multimodal models',
      'Circuit-level verification and causal scrubbing protocols',
      'Human-interpretable audit trails for regulated clinical and civic deployments',
      'Benchmark reproducibility and negative results in interpretability',
    ],
    submissionInstructions: [
      'Select "Special Issue: Mechanistic Interpretability & Auditing" in the submission demonstration form.',
      'Include model architecture cards and reproducible evaluation scripts in supplementary materials.',
      'Manuscripts undergo double-blind peer review by technical and governance referees.',
    ],
    articleSlugs: [
      'sparse-autoencoder-auditing-multimodal-transformers',
      'editorial-reproducible-artifacts-open-peer-review-charter',
    ],
  },
  {
    id: 'si-02',
    slug: 'resilient-edge-distributed-consensus',
    title: 'Resilient Edge Computing & Post-Quantum Distributed Consensus',
    journalSlug: 'xilvora-letters-software-distributed-systems',
    journalTitle: 'Xilvora Letters in Software & Distributed Systems',
    subjectSlugs: ['computer-science', 'information-technology', 'engineering'],
    status: 'Active',
    submissionDeadline: '2026-08-15',
    publishedDate: '2026-02-20',
    guestEditors: [
      {
        authorSlug: 'prof-henrik-lindstrom',
        name: 'Prof. Henrik Lindstrom',
        affiliation: 'Meridian Valley University (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0002 (Demo)',
        isCorresponding: true,
      },
      {
        authorSlug: 'dr-samuel-brennan',
        name: 'Dr. Samuel Brennan',
        affiliation: 'Northbridge Institute of Technology (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0014 (Demo)',
      },
    ],
    summary:
      'Focused on fault-tolerant state replication, cryptographic agility, and low-latency telemetry across municipal utilities, federated clouds, and intermittent edge topologies.',
    topics: [
      'Deterministic consensus under asymmetric network partitions',
      'Post-quantum TLS handshake overhead in embedded controllers',
      'Formal safety proofs in TLA+ and Coq for distributed storage',
      'eBPF observability for zero-trust container meshes',
    ],
    submissionInstructions: [
      'Prepare concise manuscripts (up to 4,500 words) with explicit hardware topology tables.',
      'Attach artifact evaluation manifests or formal proof scripts where applicable.',
      'Rolling publication upon acceptance with immediate CC BY 4.0 availability.',
    ],
    articleSlugs: [
      'deterministic-consensus-geo-replicated-edge-clusters',
      'case-study-post-quantum-tls-migration-municipal-grid',
    ],
  },
  {
    id: 'si-03',
    slug: 'equitable-clinical-decision-support',
    title: 'Equitable Clinical Decision Support & Point-of-Care Validation',
    journalSlug: 'health-informatics-clinical-medicine',
    journalTitle: 'Health Informatics & Clinical Medicine Review',
    subjectSlugs: ['medical-and-health-sciences', 'data-science', 'chemistry'],
    status: 'Active',
    submissionDeadline: '2026-10-31',
    publishedDate: '2026-01-28',
    guestEditors: [
      {
        authorSlug: 'dr-amara-osei',
        name: 'Dr. Amara Osei',
        affiliation: 'Cedarwood Medical Research Center (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0005 (Demo)',
        isCorresponding: true,
      },
      {
        authorSlug: 'dr-farah-khoury',
        name: 'Dr. Farah Khoury',
        affiliation: 'Cedarwood Medical Research Center (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0015 (Demo)',
      },
    ],
    summary:
      'Invites systematic reviews, external validation audits, and translational point-of-care diagnostics research demonstrating consistent clinical calibration across diverse patient cohorts.',
    topics: [
      'Subgroup calibration drift in hospital early-warning scores',
      'Low-cost microfluidic and paper-based diagnostic triage',
      'Federated multi-hospital model training without raw record pooling',
      'Clinician workflow integration and alert-fatigue mitigation',
    ],
    submissionInstructions: [
      'Provide de-identification attestations and PRISMA-aligned reporting tables for reviews.',
      'Report subgroup performance stratified by site, age bracket, and clinical setting.',
      'Include a structured 150-word clinical practice takeaway box.',
    ],
    articleSlugs: [
      'systematic-review-clinical-ai-subgroup-calibration',
      'short-comm-microfluidic-paper-assays-point-of-care-triage',
    ],
  },
  {
    id: 'si-04',
    slug: 'circular-materials-green-catalysis',
    title: 'Circular Functional Materials & Sustainable Electrocatalysis',
    journalSlug: 'bulletin-materials-chemical-engineering',
    journalTitle: 'Bulletin of Materials and Chemical Engineering',
    subjectSlugs: ['materials-science', 'chemistry', 'engineering'],
    status: 'Closed',
    submissionDeadline: '2025-11-30',
    publishedDate: '2026-01-12',
    guestEditors: [
      {
        authorSlug: 'dr-mireille-laurent',
        name: 'Dr. Mireille Laurent',
        affiliation: 'Kestrel Quantum & Photonics Lab (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0007 (Demo)',
        isCorresponding: true,
      },
      {
        authorSlug: 'prof-beatrice-conti',
        name: 'Prof. Beatrice Conti',
        affiliation: 'Aurelia Polytechnic University (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0013 (Demo)',
      },
    ],
    summary:
      'Completed special collection archiving peer-reviewed advances in earth-abundant electrocatalysts, recyclable lattice metamaterials, and low-carbon structural binders.',
    topics: [
      'Non-precious-metal electrocatalysts for green hydrogen evolution',
      'Energy-absorbing architected lattice metamaterials',
      'Chemically recyclable polymer networks and solid-state electrolytes',
      'Cradle-to-gate life-cycle verification metrics',
    ],
    submissionInstructions: [
      'Submissions for this archived collection are closed; published articles remain permanently open access.',
      'Authors working on related topics may submit to the regular issue or upcoming 2027 materials calls.',
    ],
    articleSlugs: [
      'operando-electrocatalysis-nitrogen-doped-carbon-membranes',
      'systematic-review-architected-lattice-metamaterials-damping',
    ],
  },
  {
    id: 'si-05',
    slug: 'decarbonized-supply-chains-governance',
    title: 'Decarbonized Supply Chains & Transparent Digital Governance',
    journalSlug: 'management-science-digital-governance',
    journalTitle: 'Management Science & Digital Governance',
    subjectSlugs: ['business-and-management', 'environmental-science', 'social-sciences'],
    status: 'Closed',
    submissionDeadline: '2025-10-15',
    publishedDate: '2026-01-05',
    guestEditors: [
      {
        authorSlug: 'prof-daniel-kauffman',
        name: 'Prof. Daniel Kauffman',
        affiliation: 'Alderbrook School of Economics & Policy (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0010 (Demo)',
        isCorresponding: true,
      },
      {
        authorSlug: 'dr-helena-vasquez',
        name: 'Dr. Helena Vasquez',
        affiliation: 'Alderbrook School of Economics & Policy (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0009 (Demo)',
      },
    ],
    summary:
      'Archived special collection examining contract design for Scope 3 emissions reduction, circular remanufacturing economics, and open-metadata governance standards.',
    topics: [
      'Incentive-compatible Scope 3 supplier sharing agreements',
      'Closed-loop reverse logistics under demand uncertainty',
      'Verifiable product passports and digital sustainability reporting',
    ],
    submissionInstructions: [
      'This special issue is closed to new submissions. Browse published articles below or explore open Calls for Papers.',
    ],
    articleSlugs: [
      'circular-remanufacturing-contracts-scope-three-decarbonization',
      'editorial-open-metadata-standards-scholarly-stewardship',
    ],
  },
  {
    id: 'si-06',
    slug: 'neuromorphic-photonic-hardware-co-design',
    title: 'Neuromorphic & Silicon Photonic Hardware Co-Design',
    journalSlug: 'electronics-photonics-microsystem-letters',
    journalTitle: 'Electronics, Photonics & Microsystem Letters',
    subjectSlugs: ['electronics', 'physics', 'computer-science'],
    status: 'Upcoming',
    submissionDeadline: '2027-01-20',
    guestEditors: [
      {
        authorSlug: 'prof-kenji-morimoto',
        name: 'Prof. Kenji Morimoto',
        affiliation: 'Aurelia Polytechnic University (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0004 (Demo)',
        isCorresponding: true,
      },
      {
        authorSlug: 'dr-lukas-novak',
        name: 'Dr. Lukas Novak',
        affiliation: 'Kestrel Quantum & Photonics Lab (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0012 (Demo)',
      },
    ],
    summary:
      'Upcoming thematic collection exploring energy-proportional photonic interconnects, analog in-memory neural cores, and cryogenic CMOS control electronics.',
    topics: [
      'Co-packaged optical links for rack-scale AI clusters',
      'Spiking neural accelerators in sub-threshold CMOS',
      'Cryogenic readout and microwave multiplexing for quantum processors',
    ],
    submissionInstructions: [
      'Portal opens for early pre-submission inquiries and full letter manuscripts.',
      'Report energy-per-MAC or energy-per-bit figures with full measurement setups.',
    ],
    articleSlugs: [],
  },
  {
    id: 'si-07',
    slug: 'watershed-climate-adaptation-sensing',
    title: 'Watershed Hydrology & Climate Adaptation Sensing',
    journalSlug: 'frontiers-environmental-earth-systems',
    journalTitle: 'Frontiers in Environmental & Earth Systems',
    subjectSlugs: ['environmental-science', 'data-science', 'engineering'],
    status: 'Upcoming',
    submissionDeadline: '2027-02-28',
    guestEditors: [
      {
        authorSlug: 'prof-tomas-valverde',
        name: 'Prof. Tomas Valverde',
        affiliation: 'Solstice Institute for Earth Systems (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0006 (Demo)',
        isCorresponding: true,
      },
    ],
    summary:
      'Upcoming special issue inviting coupled hydrological modeling, multi-sensor remote observation, and municipal flood-drought adaptation engineering.',
    topics: [
      'InSAR groundwater storage retrieval and drought forecasting',
      'Nature-based urban retention basins and permeable pavements',
      'Acoustic and eDNA monitoring of riparian ecosystem recovery',
    ],
    submissionInstructions: [
      'Manuscripts may be prepared using standard continuous-flow templates.',
      'Include open spatial metadata boundaries and calibration tolerances.',
    ],
    articleSlugs: [],
  },
];

export const CALLS_FOR_PAPERS: CallForPapers[] = [
  {
    id: 'cfp-01',
    slug: 'cfp-resilient-edge-distributed-consensus',
    title: 'Call for Papers: Resilient Edge Computing & Post-Quantum Distributed Consensus',
    journalSlug: 'xilvora-letters-software-distributed-systems',
    journalTitle: 'Xilvora Letters in Software & Distributed Systems',
    specialIssueSlug: 'resilient-edge-distributed-consensus',
    subjectSlugs: ['computer-science', 'information-technology'],
    deadline: '2026-08-15',
    urgency: 'Closing Soon',
    summary:
      'Seeking rapid communications (3,000–4,500 words) on deterministic edge consensus, eBPF kernel telemetry, and post-quantum protocol migration.',
    topics: [
      'Byzantine & Raft variants for intermittent edge topologies',
      'Post-quantum key exchange performance in embedded systems',
      'Formal TLA+ / Lean verification of replication invariants',
    ],
    submissionInstructions: [
      'Submit PDF or LaTeX source with artifact checklist via /submit.',
      'First editorial decision targeted within 18 days (simulated benchmark).',
    ],
  },
  {
    id: 'cfp-02',
    slug: 'cfp-mechanistic-interpretability-high-stakes-ai',
    title: 'Call for Papers: Mechanistic Interpretability & Auditing for High-Stakes AI',
    journalSlug: 'reviews-artificial-intelligence-alignment',
    journalTitle: 'Reviews in Artificial Intelligence & Alignment',
    specialIssueSlug: 'mechanistic-interpretability-high-stakes-ai',
    subjectSlugs: ['artificial-intelligence', 'computer-science', 'social-sciences'],
    deadline: '2026-09-30',
    urgency: 'Open',
    summary:
      'Inviting authoritative reviews, perspectives, and evaluation benchmarks on sparse feature decomposition and regulated model auditing.',
    topics: [
      'Sparse autoencoders & monosemanticity scaling',
      'Auditability in clinical, legal, and civic AI',
      'Out-of-distribution failure modes of interpretability probes',
    ],
    submissionInstructions: [
      'Include a structured literature taxonomy or reproducible evaluation suite.',
      'Full Diamond/Gold Open Access CC BY 4.0 publication.',
    ],
  },
  {
    id: 'cfp-03',
    slug: 'cfp-equitable-clinical-decision-support',
    title: 'Call for Papers: Equitable Clinical Decision Support & Point-of-Care Validation',
    journalSlug: 'health-informatics-clinical-medicine',
    journalTitle: 'Health Informatics & Clinical Medicine Review',
    specialIssueSlug: 'equitable-clinical-decision-support',
    subjectSlugs: ['medical-and-health-sciences', 'data-science'],
    deadline: '2026-10-31',
    urgency: 'Open',
    summary:
      'Welcoming systematic reviews, multi-site clinical calibration studies, and point-of-care diagnostic validations prioritizing health equity.',
    topics: [
      'Subgroup calibration & external validation protocols',
      'Microfluidic & paper-based infectious disease triage',
      'Privacy-preserving federated EHR analytics',
    ],
    submissionInstructions: [
      'Include PRISMA checklist for systematic reviews or ethics attestation for cohort studies.',
      'Dedicated clinical and biostatistical peer review.',
    ],
  },
  {
    id: 'cfp-04',
    slug: 'cfp-compliant-robotics-human-centered-automation',
    title: 'Call for Papers: Compliant Actuation & Shared Autonomy in Human-Centered Robotics',
    journalSlug: 'journal-advanced-robotics-mechatronics',
    journalTitle: 'Journal of Advanced Robotics and Mechatronics',
    subjectSlugs: ['robotics', 'engineering', 'social-sciences'],
    deadline: '2026-11-15',
    urgency: 'Open',
    summary:
      'Open call for original research and ergonomics perspectives on visuotactile manipulation, soft grippers, and safe shared autonomy.',
    topics: [
      'Optical tactile skin & force-regulated assembly',
      'Whole-body compliance for physical human-robot teaming',
      'Workforce ergonomics and industrial safety certification',
    ],
    submissionInstructions: [
      'Provide hardware tolerances, trial success statistics, and safety bounds.',
      'Supplementary trajectory logs and CAD schematics encouraged.',
    ],
  },
  {
    id: 'cfp-05',
    slug: 'cfp-structure-preserving-scientific-computing',
    title: 'Call for Papers: Structure-Preserving Integrators & Uncertainty Quantification',
    journalSlug: 'annals-applied-mathematics',
    journalTitle: 'Annals of Applied Mathematics and Computation',
    subjectSlugs: ['mathematics', 'physics', 'data-science'],
    deadline: '2026-08-25',
    urgency: 'Closing Soon',
    summary:
      'Inviting mathematical analyses and numerical algorithms combining symplectic PDE solvers with conformal or Bayesian uncertainty bounds.',
    topics: [
      'Symplectic & energy-conserving finite element schemes',
      'Conformal prediction under non-exchangeable time series',
      'Multiscale inverse problems in wave propagation',
    ],
    submissionInstructions: [
      'Submit complete theorem proofs and reproducible numerical verification scripts.',
      'Include MSC 2020 tags during manuscript registration.',
    ],
  },
  {
    id: 'cfp-06',
    slug: 'cfp-neuromorphic-photonic-co-design',
    title: 'Call for Papers: Neuromorphic & Silicon Photonic Hardware Co-Design',
    journalSlug: 'electronics-photonics-microsystem-letters',
    journalTitle: 'Electronics, Photonics & Microsystem Letters',
    specialIssueSlug: 'neuromorphic-photonic-hardware-co-design',
    subjectSlugs: ['electronics', 'physics', 'computer-science'],
    deadline: '2027-01-20',
    urgency: 'Upcoming',
    summary:
      'Advance call for rapid letters examining optical interconnects, mixed-signal neuromorphic cores, and cryogenic CMOS interfaces.',
    topics: [
      'Co-packaged silicon photonics & waveguide modulators',
      'In-memory analog and spiking neural accelerators',
      'Cryogenic readout ASICs for scalable quantum hardware',
    ],
    submissionInstructions: [
      'Prepare concise letter format with measured vs. simulated performance deltas.',
      'Pre-submission abstracts may be routed to the Editor-in-Chief.',
    ],
  },
  {
    id: 'cfp-07',
    slug: 'cfp-watershed-climate-adaptation-sensing',
    title: 'Call for Papers: Watershed Hydrology & Climate Adaptation Sensing',
    journalSlug: 'frontiers-environmental-earth-systems',
    journalTitle: 'Frontiers in Environmental & Earth Systems',
    specialIssueSlug: 'watershed-climate-adaptation-sensing',
    subjectSlugs: ['environmental-science', 'data-science', 'engineering'],
    deadline: '2027-02-28',
    urgency: 'Upcoming',
    summary:
      'Upcoming thematic call focusing on InSAR hydrological monitoring, urban heat adaptation, and bioacoustic ecosystem recovery metrics.',
    topics: [
      'Remote sensing of groundwater and snowpack variability',
      'Urban green-blue infrastructure performance monitoring',
      'Acoustic & environmental DNA biodiversity indicators',
    ],
    submissionInstructions: [
      'Include sensor calibration logs, study coordinates, and open data repositories.',
      'Double-blind or transparent review options supported.',
    ],
  },
];

export function getSpecialIssueBySlug(slug: string): SpecialIssue | undefined {
  return SPECIAL_ISSUES.find((issue) => issue.slug === slug);
}
