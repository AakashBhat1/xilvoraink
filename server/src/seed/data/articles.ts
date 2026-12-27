import type { Article } from '@xilvoraink/contracts';

export const ARTICLES: Article[] = [
  {
    id: 'art-01',
    slug: 'sparse-autoencoder-auditing-multimodal-transformers',
    title: 'Sparse Autoencoder Auditing of Cross-Modal Grounding in Multimodal Transformers',
    articleType: 'Original Research',
    journalSlug: 'computational-intelligence-autonomous-systems',
    journalTitle: 'Computational Intelligence & Autonomous Systems',
    volume: 9,
    issue: 2,
    pages: '112–134',
    year: 2026,
    publishedDate: '2026-04-12',
    subjectSlugs: ['artificial-intelligence', 'computer-science'],
    accessModel: 'Open Access',
    license: 'CC BY 4.0',
    sampleDoi: '10.0000/demo.xilvora.2026.101',
    authors: [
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
    abstract:
      'Multimodal vision-language transformers frequently rely on spurious textual priors rather than grounded visual evidence when evaluated under out-of-distribution perturbations. We introduce Cross-Modal Sparse Autoencoder Auditing (CMSA), a mechanistic decomposition framework that isolates monosemantic visual-textual latent features across late fusion attention blocks. Evaluated across three controlled synthetic grounding benchmarks, CMSA identifies ungrounded hallucination circuits with 91.4% precision and supports targeted activation steering without degrading baseline accuracy.',
    keywords: [
      'Mechanistic Interpretability',
      'Sparse Autoencoders',
      'Multimodal Grounding',
      'Activation Steering',
      'AI Auditing',
    ],
    history: {
      received: '2025-11-18',
      revised: '2026-02-09',
      accepted: '2026-03-21',
      published: '2026-04-12',
    },
    sections: [
      {
        id: 'introduction',
        heading: '1. Introduction & Motivation',
        paragraphs: [
          'Deploying multimodal transformers in high-reliability workflows requires verifying that generated explanations reflect observed visual inputs rather than memorized statistical co-occurrences. Standard black-box saliency maps struggle to disentangle overlapping polysemantic neurons inside residual streams.',
          'Sparse dictionary learning offers a principled mechanism to project dense intermediate activations onto overcomplete, approximately orthogonal bases. In this study, we extend top-k sparse autoencoders to cross-attention residual streams and evaluate whether isolated latent directions correspond to verifiable perceptual invariants.',
        ],
      },
      {
        id: 'methodology',
        heading: '2. Cross-Modal Sparse Decomposition Architecture',
        paragraphs: [
          'Let h_l in R^d denote the residual stream activation after fusion layer l. CMSA learns an encoder matrix W_enc in R^{m x d} with expansion factor m/d = 16 and enforces strict top-k sparsity (k = 48) prior to linear reconstruction.',
          'To measure grounding fidelity, we compute a counterfactual Visual-Abstention Sensitivity (VAS) index by masking target image patches while preserving syntactic prompt structure.',
        ],
        subsections: [
          {
            id: 'methodology-training',
            heading: '2.1 Dead-Latent Regularization & Auxiliary Reconstruction',
            paragraphs: [
              'Training overcomplete dictionaries on multimodal streams commonly suffers from modal collapse, where 30–40% of dictionary atoms fire exclusively on punctuation or padding tokens. We incorporate an auxiliary dead-latent revival loss weighted by 1/32 of the primary L2 reconstruction term.',
            ],
          },
        ],
      },
      {
        id: 'results',
        heading: '3. Empirical Evaluation & Steering Trade-Offs',
        paragraphs: [
          'Across 12,000 paired counterfactual probes, CMSA reduces false-positive visual attribution by 38.2% compared with gradient-weighted attention rollout. Clamping identified prior-dominant latents suppresses ungrounded object assertions while preserving 98.7% of grounded recall.',
          'Ablation experiments confirm that mid-late fusion layers (layers 18–22 of a 28-layer backbone) host the cleanest separation between perceptual and linguistic-prior latents.',
        ],
      },
      {
        id: 'conclusion',
        heading: '4. Limitations & Governance Implications',
        paragraphs: [
          'While sparse dictionaries surface interpretable failure modes in controlled benchmarks, reconstruction error remains non-zero (normalized MSE 0.041), indicating that subtle low-variance circuits warrant complementary causal-scrubbing checks before regulatory certification.',
        ],
      },
    ],
    figures: [
      {
        id: 'fig-01',
        number: 'Figure 1',
        caption:
          'CMSA dual-stream sparse dictionary placement across cross-attention residual blocks.',
        altText:
          'Architecture diagram showing vision encoder, text encoder, fusion layers, and sparse autoencoder bottleneck.',
        diagramType: 'architecture',
      },
      {
        id: 'fig-02',
        number: 'Figure 2',
        caption:
          'Counterfactual Visual-Abstention Sensitivity across dictionary expansion factors (demo benchmark).',
        altText:
          'Line chart comparing precision and reconstruction error across 4x, 8x, 16x, and 32x dictionary widths.',
        diagramType: 'chart',
      },
    ],
    tables: [
      {
        id: 'tbl-01',
        number: 'Table 1',
        caption:
          'Comparison of grounding audit precision and baseline retention across methods (Simulated Demo Suite).',
        headers: [
          'Audit Method',
          'Hallucination Precision (%)',
          'Grounded Recall (%)',
          'Normalized Recon. MSE',
        ],
        rows: [
          ['Attention Rollout Baseline', '66.4', '94.1', 'N/A'],
          ['Dense Linear Probe', '78.9', '96.0', 'N/A'],
          ['CMSA (Top-k=48, 16x)', '91.4', '98.7', '0.041'],
        ],
      },
    ],
    supplementary: [
      {
        id: 'sup-01',
        title: 'CMSA Synthetic Counterfactual Probe Manifest',
        format: 'JSONL / YAML',
        sizeLabel: '2.4 MB (Demo)',
        description:
          'Prompt templates, patch-masking schedules, and evaluation configuration parameters.',
      },
    ],
    references: [
      'Linwood, C., & Choy, M.-L. (2025). Dictionary scaling laws for residual stream auditing. Xilvora Demonstration Preprint Series, 10.0000/demo.xilvora.2025.088.',
      'Deshmukh, A. (2024). Orthogonal projections in overcomplete neural representations. Annals of Applied Mathematics and Computation (Demo), 14(3), 45–62.',
      'Vasquez, H. (2025). Regulatory audit trails for automated multimodal assistants. Social Policy, Ethics & Technological Change (Demo), 7(1), 19–34.',
      'Novak, L. (2024). Perturbation stability in high-dimensional representation spaces. Physical Sciences & Quantum Foundations (Demo), 13(4), 201–218.',
      'Brennan, S. (2025). Telemetry verification for reproducible ML evaluations. Xilvora Letters in Software & Distributed Systems (Demo), 4(2), 12–21.',
    ],
    metrics: {
      views: 3420,
      downloads: 1180,
      citations: 24,
      altmetricScore: 42,
      isSimulated: true,
      label: 'Simulated Editorial Metric (Demo)',
    },
    specialIssueSlug: 'mechanistic-interpretability-high-stakes-ai',
  },
  {
    id: 'art-02',
    slug: 'deterministic-consensus-geo-replicated-edge-clusters',
    title: 'Deterministic State-Machine Consensus for Intermittent Geo-Replicated Edge Clusters',
    articleType: 'Original Research',
    journalSlug: 'xilvora-letters-software-distributed-systems',
    journalTitle: 'Xilvora Letters in Software & Distributed Systems',
    volume: 5,
    issue: 1,
    pages: '1–18',
    year: 2026,
    publishedDate: '2026-03-29',
    subjectSlugs: ['computer-science', 'information-technology'],
    accessModel: 'Open Access',
    license: 'CC BY 4.0',
    sampleDoi: '10.0000/demo.xilvora.2026.102',
    authors: [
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
    abstract:
      'Edge micro-clouds deployed across cellular and satellite backhaul links experience asymmetric packet drops and bursty clock drift that trigger cascading leader elections in standard Raft deployments. We present EpochGuard, a deterministic quorum-lease protocol formally verified in TLA+ that bounds election thrashing while preserving linearizable reads during 400 ms asymmetric WAN brownouts.',
    keywords: [
      'Distributed Consensus',
      'Edge Computing',
      'Formal Verification',
      'TLA+',
      'Fault Tolerance',
    ],
    history: {
      received: '2025-12-10',
      revised: '2026-02-14',
      accepted: '2026-03-11',
      published: '2026-03-29',
    },
    sections: [
      {
        id: 'introduction',
        heading: '1. Problem Statement & Edge Partition Dynamics',
        paragraphs: [
          'Traditional crash-fault-tolerant protocols assume symmetric round-trip links and stable heartbeat jitter bounds. In regional telemetry and smart-grid substations, asymmetric uplink congestion causes followers to time out prematurely even while the active leader remains reachable by a majority quorum.',
          'EpochGuard decouples monotonic hardware-counter lease intervals from absolute wall-clock synchronization and requires explicit pre-vote witness proofs before incrementing term numbers.',
        ],
      },
      {
        id: 'formal-model',
        heading: '2. Formal Safety Specification',
        paragraphs: [
          'We model EpochGuard as a state transition system in TLA+ and check the StateMachineSafety and LeaseDisjointness invariants across configurations of 3, 5, and 7 replicas with arbitrary message reordering and bounded clock skew.',
        ],
      },
      {
        id: 'evaluation',
        heading: '3. Testbed Emulation & Tail-Latency Benchmarks',
        paragraphs: [
          'On a five-region emulated WAN cluster subjected to injected 400 ms asymmetric jitter bursts, EpochGuard sustains 99.94% write availability with p99 commit latency of 64 ms, compared with 310 ms p99 spikes under unguarded leader-lease baselines.',
        ],
      },
      {
        id: 'conclusion',
        heading: '4. Conclusions',
        paragraphs: [
          'Explicit witness pre-voting paired with monotonic drift-bounded leases eliminates unnecessary term churn across edge clusters without sacrificing linearizability.',
        ],
      },
    ],
    figures: [
      {
        id: 'fig-01',
        number: 'Figure 1',
        caption: 'EpochGuard quorum-lease state transition and witness pre-vote sequence.',
        altText:
          'Network sequence diagram showing leader lease renewal and witness pre-vote verification.',
        diagramType: 'network',
      },
    ],
    tables: [
      {
        id: 'tbl-01',
        number: 'Table 1',
        caption: 'Simulated 5-node WAN brownout performance comparison (Demo Testbed).',
        headers: [
          'Protocol Variant',
          'p50 Latency (ms)',
          'p99 Latency (ms)',
          'Spurious Elections / Hr',
        ],
        rows: [
          ['Standard Raft', '29', '312', '14.2'],
          ['Pre-Vote Raft', '28', '148', '3.8'],
          ['EpochGuard (Proposed)', '27', '64', '0.0'],
        ],
      },
    ],
    supplementary: [
      {
        id: 'sup-01',
        title: 'EpochGuard TLA+ Formal Specification & TLC Config',
        format: 'TLA / CFG',
        sizeLabel: '180 KB (Demo)',
        description: 'Machine-checked safety invariants and model checker parameters.',
      },
    ],
    references: [
      'Lindstrom, H. (2024). Verified state replication under bounded clock skew. Xilvora Letters in Software & Distributed Systems (Demo), 3(4), 101–115.',
      'Brennan, S. (2025). Kernel telemetry for asymmetric WAN partitions. Information Systems & Resilient Infrastructure (Demo), 12(2), 77–91.',
      'Deshmukh, A. (2023). Queueing bounds for quorum-based edge storage. Annals of Applied Mathematics and Computation (Demo), 13(1), 14–29.',
      'Morimoto, K. (2025). Hardware timestamping oscillators in edge switches. Electronics, Photonics & Microsystem Letters (Demo), 6(1), 22–28.',
      'Kauffman, D. (2024). Resilience economics of distributed utility telemetry. Management Science & Digital Governance (Demo), 9(3), 140–158.',
    ],
    metrics: {
      views: 2890,
      downloads: 940,
      citations: 19,
      altmetricScore: 31,
      isSimulated: true,
      label: 'Simulated Editorial Metric (Demo)',
    },
    specialIssueSlug: 'resilient-edge-distributed-consensus',
  },
  {
    id: 'art-03',
    slug: 'systematic-review-clinical-ai-subgroup-calibration',
    title: 'Subgroup Calibration Drift in Clinical Risk Prediction Models: A Systematic Review',
    articleType: 'Systematic Review',
    journalSlug: 'health-informatics-clinical-medicine',
    journalTitle: 'Health Informatics & Clinical Medicine Review',
    volume: 8,
    issue: 1,
    pages: '44–71',
    year: 2026,
    publishedDate: '2026-03-14',
    subjectSlugs: ['medical-and-health-sciences', 'artificial-intelligence', 'data-science'],
    accessModel: 'Open Access',
    license: 'CC BY 4.0',
    sampleDoi: '10.0000/demo.xilvora.2026.103',
    authors: [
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
    abstract:
      'Discrimination metrics such as AUROC frequently mask severe probability miscalibration across age brackets, rural clinics, and comorbidity strata. Following a structured PRISMA-aligned screening protocol across 84 simulated external validation studies, we synthesize evidence on subgroup calibration slope decay and evaluate post-deployment recalibration triggers for hospital early-warning systems.',
    keywords: [
      'Systematic Review',
      'Clinical Calibration',
      'Health Equity',
      'External Validation',
      'Decision Support',
    ],
    history: {
      received: '2025-10-22',
      revised: '2026-01-30',
      accepted: '2026-02-26',
      published: '2026-03-14',
    },
    sections: [
      {
        id: 'introduction',
        heading: '1. Clinical Background & Scope',
        paragraphs: [
          'Hospital deterioration and readmission risk models rely on predicted event probabilities to trigger resource-intensive clinical escalations. When calibration slopes diverge across patient subgroups, identical decision thresholds yield disparate false-alarm and missed-deterioration rates.',
          'This systematic review evaluates how calibration drift manifests across multi-site deployments and catalogs continuous monitoring protocols reported in translational informatics.',
        ],
      },
      {
        id: 'search-protocol',
        heading: '2. Literature Screening & Inclusion Criteria',
        paragraphs: [
          'We screened 1,140 candidate records in our demonstration synthesis corpus, retaining 84 multi-site external validation studies reporting subgroup expected calibration error (ECE) or calibration-in-the-large.',
        ],
      },
      {
        id: 'synthesis',
        heading: '3. Key Quantitative Findings',
        paragraphs: [
          'Only 31% of reviewed studies reported stratified calibration slopes alongside overall AUROC. Among studies spanning community and tertiary hospitals, median calibration-in-the-large shifted by 0.28 logit units within 18 months of workflow updates.',
          'Periodic isotonic recalibration coupled with site-specific baseline hazard updates restored subgroup ECE below 0.03 in 79% of evaluated cohorts.',
        ],
      },
      {
        id: 'recommendations',
        heading: '4. Reporting Checklist for Clinical Authors',
        paragraphs: [
          'We recommend mandatory publication of subgroup reliability diagrams, net-benefit decision curves, and drift-retraining governance schedules prior to clinical adoption.',
        ],
      },
    ],
    figures: [
      {
        id: 'fig-01',
        number: 'Figure 1',
        caption:
          'PRISMA-aligned screening flow and subgroup calibration metric distribution across 84 studies.',
        altText: 'Flow diagram and calibration slope matrix summarizing study inclusion.',
        diagramType: 'matrix',
      },
    ],
    tables: [
      {
        id: 'tbl-01',
        number: 'Table 1',
        caption:
          'Summary of subgroup calibration reporting completeness (Demonstration Synthesis).',
        headers: ['Reporting Dimension', 'Studies Reporting (%)', 'Median Deviation Observed'],
        rows: [
          ['Overall AUROC / C-statistic', '100%', '0.03 AUC shift'],
          ['Subgroup Calibration Slope', '31%', '0.19 slope decay'],
          ['Decision Curve Net Benefit', '24%', '0.04 net benefit gap'],
        ],
      },
    ],
    supplementary: [
      {
        id: 'sup-01',
        title: 'PRISMA Extraction Matrix & Subgroup Audit Checklist',
        format: 'CSV / PDF',
        sizeLabel: '640 KB (Demo)',
        description:
          'Structured extraction sheet for the 84 included demonstration validation studies.',
      },
    ],
    references: [
      'Osei, A. (2025). Fairness-audited risk scoring in multi-site hospital cohorts. Health Informatics & Clinical Medicine Review (Demo), 7(4), 110–129.',
      'Khoury, F. (2024). Point-of-care diagnostic calibration under varying disease prevalence. Cedarwood Clinical Monograph (Demo), 10.0000/demo.xilvora.2024.302.',
      'Choy, M.-L. (2025). Conformal uncertainty wrappers for medical triage. Data Science & Statistical Computing Quarterly (Demo), 10(2), 55–73.',
      'Linwood, C. (2024). Auditing covariate shift in regulated clinical classifiers. Reviews in Artificial Intelligence & Alignment (Demo), 4(1), 8–25.',
      'Vasquez, H. (2025). Institutional oversight of clinical software updates. Social Policy, Ethics & Technological Change (Demo), 7(2), 90–104.',
    ],
    metrics: {
      views: 4180,
      downloads: 1620,
      citations: 33,
      altmetricScore: 58,
      isSimulated: true,
      label: 'Simulated Editorial Metric (Demo)',
    },
    specialIssueSlug: 'equitable-clinical-decision-support',
  },
  {
    id: 'art-04',
    slug: 'visuotactile-force-control-compliant-surgical-grippers',
    title: 'Visuotactile Force Control for Compliant Micro-Assembly and Tissue-Safe Grippers',
    articleType: 'Original Research',
    journalSlug: 'journal-advanced-robotics-mechatronics',
    journalTitle: 'Journal of Advanced Robotics and Mechatronics',
    volume: 14,
    issue: 2,
    pages: '88–107',
    year: 2026,
    publishedDate: '2026-03-04',
    subjectSlugs: ['robotics', 'engineering', 'medical-and-health-sciences'],
    accessModel: 'Hybrid OA',
    license: 'CC BY 4.0',
    sampleDoi: '10.0000/demo.xilvora.2026.104',
    authors: [
      {
        authorSlug: 'dr-nadia-al-mansoor',
        name: 'Dr. Nadia Al-Mansoor',
        affiliation: 'Vespera Center for Robotics & Automation (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0003 (Demo)',
        isCorresponding: true,
      },
      {
        authorSlug: 'dr-oliver-hartmann',
        name: 'Dr. Oliver Hartmann',
        affiliation: 'Vespera Center for Robotics & Automation (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0016 (Demo)',
      },
    ],
    abstract:
      'Grasping deformable anatomical phantoms and fragile optical assemblies demands sub-newton shear estimation alongside high-bandwidth impedance compliance. We combine an elastomeric optical tactile membrane with a tendon-driven variable-stiffness gripper, achieving 0.04 N normal-force resolution and 97.2% slip-free manipulation across 250 randomized trials.',
    keywords: ['Visuotactile Sensing', 'Compliant Robotics', 'Impedance Control', 'Micro-Assembly'],
    history: {
      received: '2025-10-05',
      revised: '2026-01-12',
      accepted: '2026-02-17',
      published: '2026-03-04',
    },
    sections: [
      {
        id: 'introduction',
        heading: '1. Introduction',
        paragraphs: [
          'Rigid industrial end-effectors risk crushing compliant payloads when surface friction varies unexpectedly. Optical tactile sensors embedded inside translucent elastomers measure micro-scale marker displacement fields at 120 Hz, enabling real-time incipient-slip detection.',
        ],
      },
      {
        id: 'hardware',
        heading: '2. Variable-Stiffness Gripper & Tactile Membrane',
        paragraphs: [
          'Our two-finger mechanism integrates antagonistic pneumatic chambers with dual 120 fps micro-cameras behind a dual-durometer silicone pad. A lightweight spatial-derivative estimator maps marker shear vectors to local contact pressure.',
        ],
      },
      {
        id: 'experiments',
        heading: '3. Phantom Manipulation & Slip Prevention Trials',
        paragraphs: [
          'Across 250 randomized pick-and-place trials spanning wet hydrogel phantoms and glass lenses, closed-loop shear-regulated grasping reduced peak normal over-force by 63% compared with fixed-gain position control.',
        ],
      },
      {
        id: 'conclusion',
        heading: '4. Outlook',
        paragraphs: [
          'Integrating optical tactile feedback directly into tendon impedance loops provides an inherently safe foundation for shared surgical and laboratory automation.',
        ],
      },
    ],
    figures: [
      {
        id: 'fig-01',
        number: 'Figure 1',
        caption: 'Dual-durometer optical tactile membrane and closed-loop impedance architecture.',
        altText:
          'System architecture diagram of tactile camera feedback feeding tendon impedance controller.',
        diagramType: 'architecture',
      },
    ],
    tables: [
      {
        id: 'tbl-01',
        number: 'Table 1',
        caption: 'Grasp success and peak over-force across control modes (250 Demo Trials).',
        headers: ['Controller', 'Slip-Free Grasp (%)', 'Peak Over-Force (N)', 'Loop Rate (Hz)'],
        rows: [
          ['Open-Loop Position', '71.6', '2.84', '100'],
          ['Rigid Load-Cell PD', '88.4', '1.42', '250'],
          ['Visuotactile Impedance', '97.2', '0.52', '120'],
        ],
      },
    ],
    supplementary: [
      {
        id: 'sup-01',
        title: 'CAD Tolerances & Silicone Cure Calibration Log',
        format: 'STEP / CSV',
        sizeLabel: '4.1 MB (Demo)',
        description: 'Mechanical drawings and durometer force-displacement curves.',
      },
    ],
    references: [
      'Al-Mansoor, N. (2025). High-bandwidth optical shear estimation in soft fingertips. Journal of Advanced Robotics and Mechatronics (Demo), 13(4), 210–226.',
      'Hartmann, O. (2024). Ergonomic force thresholds for cooperative lab manipulators. Social Policy, Ethics & Technological Change (Demo), 6(3), 50–64.',
      'Morimoto, K. (2024). Compact CMOS imagers for embedded tactile robotics. Electronics, Photonics & Microsystem Letters (Demo), 5(2), 40–47.',
      'Conti, B. (2025). Fatigue durability of multi-durometer elastomers. Bulletin of Materials and Chemical Engineering (Demo), 10(1), 33–48.',
      'Linwood, C. (2025). Real-time neural calibration of tactile marker fields. Computational Intelligence & Autonomous Systems (Demo), 8(3), 144–159.',
    ],
    metrics: {
      views: 2150,
      downloads: 780,
      citations: 14,
      altmetricScore: 27,
      isSimulated: true,
      label: 'Simulated Editorial Metric (Demo)',
    },
  },
  {
    id: 'art-05',
    slug: 'operando-electrocatalysis-nitrogen-doped-carbon-membranes',
    title: 'Operando Spectroscopy of Nitrogen-Doped Carbon Membranes for Selective CO2 Reduction',
    articleType: 'Original Research',
    journalSlug: 'bulletin-materials-chemical-engineering',
    journalTitle: 'Bulletin of Materials and Chemical Engineering',
    volume: 11,
    issue: 1,
    pages: '19–37',
    year: 2026,
    publishedDate: '2026-02-19',
    subjectSlugs: ['chemistry', 'materials-science', 'engineering'],
    accessModel: 'Open Access',
    license: 'CC BY 4.0',
    sampleDoi: '10.0000/demo.xilvora.2026.105',
    authors: [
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
    abstract:
      'Earth-abundant single-atom electrocatalysts often suffer rapid selectivity loss under industrially relevant current densities due to dynamic coordination restructuring. Using operando attenuated total reflection infrared spectroscopy, we track pyridinic-to-pyrrolic site interconversion on hierarchical nitrogen-doped carbon membranes, achieving 92.6% Faradaic efficiency toward CO over 120 hours of continuous operation.',
    keywords: ['Electrocatalysis', 'Operando Spectroscopy', 'CO2 Reduction', 'Carbon Membranes'],
    history: {
      received: '2025-09-14',
      revised: '2025-12-20',
      accepted: '2026-01-29',
      published: '2026-02-19',
    },
    sections: [
      {
        id: 'introduction',
        heading: '1. Catalytic Design Challenge',
        paragraphs: [
          'Replacing platinum-group metals in electrochemical carbon dioxide conversion hinges on stabilizing earth-abundant M-N4 coordination motifs under alkaline electrolyte flow.',
        ],
      },
      {
        id: 'characterization',
        heading: '2. Operando Vibrational Tracking',
        paragraphs: [
          'Time-resolved spectra collected at -0.65 V vs. RHE reveal reversible protonation of adjacent pyridinic nitrogen rings that lower the *COOH intermediate formation barrier by 0.24 eV.',
        ],
      },
      {
        id: 'stability',
        heading: '3. Long-Term Flow-Cell Performance',
        paragraphs: [
          'Across 120-hour membrane electrode assembly tests at 150 mA/cm2, the porous graphitic scaffold suppresses carbonate salt precipitation and retains 92.6% CO Faradaic efficiency.',
        ],
      },
    ],
    figures: [
      {
        id: 'fig-01',
        number: 'Figure 1',
        caption:
          'Faradaic efficiency and cell potential stability over 120 hours of continuous electrolysis (Demo Data).',
        altText: 'Chart showing stable CO Faradaic efficiency near 92% across 120 hours.',
        diagramType: 'chart',
      },
    ],
    tables: [
      {
        id: 'tbl-01',
        number: 'Table 1',
        caption:
          'Electrochemical durability comparison across membrane architectures (Demo Suite).',
        headers: [
          'Catalyst Membrane',
          'FE_CO (%)',
          'Current Density (mA/cm2)',
          '120h Retention (%)',
        ],
        rows: [
          ['Planar N-Carbon', '76.4', '80', '64.0'],
          ['Hierarchical N-Carbon (Proposed)', '92.6', '150', '96.8'],
        ],
      },
    ],
    supplementary: [
      {
        id: 'sup-01',
        title: 'Operando FTIR Spectral Series & Synthesis Protocol',
        format: 'CSV / PDF',
        sizeLabel: '3.2 MB (Demo)',
        description: 'Baseline-corrected absorbance series and pyrolysis temperature ramps.',
      },
    ],
    references: [
      'Laurent, M. (2025). Hierarchical porous carbon electrodes for CO2 electrolysis. Bulletin of Materials and Chemical Engineering (Demo), 10(6), 410–428.',
      'Conti, B. (2024). Mechanical integrity of porous gas-diffusion membranes. Aurelia Materials Monograph (Demo), 10.0000/demo.xilvora.2024.401.',
      'Valverde, T. (2025). Life-cycle carbon accounting for electrochemical utilization. Frontiers in Environmental & Earth Systems (Demo), 9(2), 77–95.',
      'Khoury, F. (2024). Surface functionalization diagnostics in aqueous flow cells. Health & Analytical Chemistry Notes (Demo), 10.0000/demo.xilvora.2024.415.',
      'Deshmukh, A. (2024). Reaction-diffusion PDE modeling in gas-diffusion electrodes. Annals of Applied Mathematics and Computation (Demo), 14(2), 89–106.',
    ],
    metrics: {
      views: 1940,
      downloads: 690,
      citations: 16,
      altmetricScore: 22,
      isSimulated: true,
      label: 'Simulated Editorial Metric (Demo)',
    },
    specialIssueSlug: 'circular-materials-green-catalysis',
  },
  {
    id: 'art-06',
    slug: 'co-packaged-silicon-photonics-cryogenic-quantum-interconnects',
    title: 'Low-Loss Co-Packaged Silicon Photonics for 4 K Cryogenic Quantum Readout Links',
    articleType: 'Short Communication',
    journalSlug: 'electronics-photonics-microsystem-letters',
    journalTitle: 'Electronics, Photonics & Microsystem Letters',
    volume: 7,
    issue: 1,
    pages: '12–19',
    year: 2026,
    publishedDate: '2026-04-02',
    subjectSlugs: ['electronics', 'physics'],
    accessModel: 'Open Access',
    license: 'CC BY 4.0',
    sampleDoi: '10.0000/demo.xilvora.2026.106',
    authors: [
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
    abstract:
      'Replacing coaxial microwave cables in dilution refrigerators with optical fibers eliminates passive thermal conductivity bottlenecks, yet thermo-optic modulators fail below 20 K. We demonstrate an electro-optic barium-titanate-on-silicon ring modulator operating at 4.2 K with 1.8 dB insertion loss and 14 Gbps readout bandwidth at 85 fJ/bit.',
    keywords: [
      'Silicon Photonics',
      'Cryogenic Electronics',
      'Quantum Readout',
      'Optical Interconnects',
    ],
    history: {
      received: '2026-01-10',
      revised: '2026-02-24',
      accepted: '2026-03-15',
      published: '2026-04-02',
    },
    sections: [
      {
        id: 'context',
        heading: '1. Thermal Budget Bottleneck in Cryostats',
        paragraphs: [
          'Scaling solid-state quantum processors beyond a few hundred qubits saturates the millikelvin-to-4 K cooling power budget when metallic coaxial harnesses are used for every control and readout line.',
        ],
      },
      {
        id: 'device',
        heading: '2. Cryogenic Pockels Modulator Design',
        paragraphs: [
          'By leveraging the linear Pockels effect in strained barium titanate thin films integrated onto low-loss silicon nitride waveguides, our ring modulator avoids free-carrier absorption and operates cleanly at 4.2 K.',
        ],
      },
      {
        id: 'measurements',
        heading: '3. Measured Cryogenic Bit-Error Performance',
        paragraphs: [
          'Eye-diagram testing at 14 Gbps confirms open eye margins with 85 fJ/bit dynamic switching energy and sub-100 uW static bias dissipation per channel.',
        ],
      },
    ],
    figures: [
      {
        id: 'fig-01',
        number: 'Figure 1',
        caption:
          'Cryogenic waveguide modulator cross-section and 4.2 K optical transmission spectrum.',
        altText: 'Architecture diagram of photonic waveguide coupled to dilution cryostat stage.',
        diagramType: 'architecture',
      },
    ],
    tables: [
      {
        id: 'tbl-01',
        number: 'Table 1',
        caption: '4.2 K photonic link performance summary (Demo Measurement Suite).',
        headers: ['Metric', 'Measured Value (Demo)', 'Target Budget'],
        rows: [
          ['Insertion Loss', '1.8 dB', '< 2.5 dB'],
          ['Dynamic Energy', '85 fJ/bit', '< 120 fJ/bit'],
          ['Line Rate', '14 Gbps', '>= 10 Gbps'],
        ],
      },
    ],
    supplementary: [
      {
        id: 'sup-01',
        title: 'Cryogenic S-Parameter & Eye-Diagram Trace CSV',
        format: 'CSV',
        sizeLabel: '920 KB (Demo)',
        description: 'Raw transmission traces across 300 K to 4.2 K cooldown cycles.',
      },
    ],
    references: [
      'Morimoto, K. (2025). Optical readout scaling for cryogenic quantum processors. Electronics, Photonics & Microsystem Letters (Demo), 6(3), 45–52.',
      'Novak, L. (2025). Multiplexed syndrome extraction budgets in surface-code lattices. Physical Sciences & Quantum Foundations (Demo), 14(1), 12–28.',
      'Laurent, M. (2024). Thin-film ferroelectric deposition on silicon nitride. Bulletin of Materials and Chemical Engineering (Demo), 9(5), 210–221.',
      'Brennan, S. (2025). Low-jitter clock distribution over optical links. Information Systems & Resilient Infrastructure (Demo), 12(1), 30–41.',
      'Deshmukh, A. (2024). Resonator coupling perturbations under thermal contraction. Annals of Applied Mathematics and Computation (Demo), 14(1), 65–78.',
    ],
    metrics: {
      views: 1760,
      downloads: 540,
      citations: 11,
      altmetricScore: 19,
      isSimulated: true,
      label: 'Simulated Editorial Metric (Demo)',
    },
  },
  {
    id: 'art-07',
    slug: 'watershed-drought-memory-satellite-radar-interferometry',
    title: 'Quantifying Subsurface Drought Memory via Multi-Year Satellite Radar Interferometry',
    articleType: 'Original Research',
    journalSlug: 'frontiers-environmental-earth-systems',
    journalTitle: 'Frontiers in Environmental & Earth Systems',
    volume: 10,
    issue: 4,
    pages: '301–322',
    year: 2025,
    publishedDate: '2025-11-19',
    subjectSlugs: ['environmental-science', 'data-science'],
    accessModel: 'Open Access',
    license: 'CC BY 4.0',
    sampleDoi: '10.0000/demo.xilvora.2025.207',
    authors: [
      {
        authorSlug: 'prof-tomas-valverde',
        name: 'Prof. Tomas Valverde',
        affiliation: 'Solstice Institute for Earth Systems (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0006 (Demo)',
        isCorresponding: true,
      },
      {
        authorSlug: 'dr-mei-ling-choy',
        name: 'Dr. Mei-Ling Choy',
        affiliation: 'Meridian Valley University (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0011 (Demo)',
      },
    ],
    abstract:
      'Mountain-fed semi-arid basins exhibit delayed groundwater recovery even after above-average winter precipitation—a phenomenon termed subsurface drought memory. Combining 8 years of L-band interferometric synthetic aperture radar (InSAR) surface-deformation series with piezometer records, we map aquifer hysteresis across three demonstration watersheds and improve seasonal baseflow forecasts by 29%.',
    keywords: ['Hydrology', 'InSAR', 'Drought Memory', 'Groundwater Resilience', 'Remote Sensing'],
    history: {
      received: '2025-05-12',
      revised: '2025-08-29',
      accepted: '2025-10-14',
      published: '2025-11-19',
    },
    sections: [
      {
        id: 'introduction',
        heading: '1. Background on Aquifer Hysteresis',
        paragraphs: [
          'Surface soil-moisture indices rebound rapidly after single storm events, masking deeper alluvial storage deficits that govern summer ecological baseflow.',
        ],
      },
      {
        id: 'methods',
        heading: '2. InSAR Time-Series Inversion',
        paragraphs: [
          'We decompose vertical land-surface motion into seasonal poroelastic loading and irreversible compaction components using a constrained Bayesian state-space filter.',
        ],
      },
      {
        id: 'results',
        heading: '3. Basin Forecasting Gains',
        paragraphs: [
          'Incorporating InSAR-derived storage memory reduces 90-day baseflow forecast RMSE by 29% across drought-recovery transitions compared with precipitation-only autoregressive baselines.',
        ],
      },
    ],
    figures: [
      {
        id: 'fig-01',
        number: 'Figure 1',
        caption:
          'Seasonal poroelastic surface deformation vs. piezometer head anomalies (Demo Basin).',
        altText: 'Chart comparing InSAR vertical displacement and groundwater depth over 8 years.',
        diagramType: 'chart',
      },
    ],
    tables: [
      {
        id: 'tbl-01',
        number: 'Table 1',
        caption: '90-day seasonal baseflow forecast error across three demonstration basins.',
        headers: [
          'Model Input',
          'Basin A RMSE (m3/s)',
          'Basin B RMSE (m3/s)',
          'Basin C RMSE (m3/s)',
        ],
        rows: [
          ['Precipitation + Snowpack Only', '4.82', '3.95', '6.14'],
          ['Precipitation + InSAR Memory', '3.38', '2.81', '4.39'],
        ],
      },
    ],
    supplementary: [
      {
        id: 'sup-01',
        title: 'Basin Boundary GeoJSON & State-Space Filter Script',
        format: 'GeoJSON / PY',
        sizeLabel: '1.8 MB (Demo)',
        description: 'Synthetic watershed masks and reproducible inversion notebook.',
      },
    ],
    references: [
      'Valverde, T. (2024). Multi-sensor attribution of alpine meltwater deficits. Frontiers in Environmental & Earth Systems (Demo), 9(1), 15–32.',
      'Choy, M.-L. (2024). State-space uncertainty bounds for environmental telemetry. Data Science & Statistical Computing Quarterly (Demo), 9(3), 102–119.',
      'Conti, B. (2024). Geotechnical subsidence monitoring with radar interferometry. Bulletin of Materials and Chemical Engineering (Demo), 9(4), 188–202.',
      'Kauffman, D. (2025). Agricultural water-allocation contracts under drought uncertainty. Management Science & Digital Governance (Demo), 10(1), 71–89.',
      'Deshmukh, A. (2023). Poroelastic inverse solvers for layered aquifers. Annals of Applied Mathematics and Computation (Demo), 13(3), 140–157.',
    ],
    metrics: {
      views: 2310,
      downloads: 870,
      citations: 18,
      altmetricScore: 34,
      isSimulated: true,
      label: 'Simulated Editorial Metric (Demo)',
    },
  },
  {
    id: 'art-08',
    slug: 'conformal-prediction-intervals-nonstationary-time-series',
    title: 'Adaptive Conformal Prediction Intervals Under Covariate Shift in Streaming Time Series',
    articleType: 'Original Research',
    journalSlug: 'data-science-statistical-computing',
    journalTitle: 'Data Science & Statistical Computing Quarterly',
    volume: 11,
    issue: 3,
    pages: '145–168',
    year: 2025,
    publishedDate: '2025-10-08',
    subjectSlugs: ['data-science', 'mathematics'],
    accessModel: 'Hybrid OA',
    license: 'CC BY 4.0',
    sampleDoi: '10.0000/demo.xilvora.2025.208',
    authors: [
      {
        authorSlug: 'dr-mei-ling-choy',
        name: 'Dr. Mei-Ling Choy',
        affiliation: 'Meridian Valley University (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0011 (Demo)',
        isCorresponding: true,
      },
      {
        authorSlug: 'prof-arjun-deshmukh',
        name: 'Prof. Arjun Deshmukh',
        affiliation: 'Northbridge Institute of Technology (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0008 (Demo)',
      },
    ],
    abstract:
      'Standard split conformal prediction guarantees marginal coverage only under exchangeability, an assumption routinely violated in nonstationary grid-load and clinical telemetry streams. We derive an exponentially weighted quantile-tracking estimator with bounded regret guarantees that preserves target 90% empirical coverage across abrupt regime switches while narrowing interval width by 17%.',
    keywords: [
      'Conformal Prediction',
      'Time Series',
      'Uncertainty Quantification',
      'Covariate Shift',
    ],
    history: {
      received: '2025-04-01',
      revised: '2025-07-16',
      accepted: '2025-09-02',
      published: '2025-10-08',
    },
    sections: [
      {
        id: 'introduction',
        heading: '1. Beyond Exchangeability in Streaming Forecasts',
        paragraphs: [
          'Decision pipelines increasingly depend on distribution-free prediction intervals rather than point forecasts alone. When input distributions drift over seasons or hardware regimes, static calibration windows fail.',
        ],
      },
      {
        id: 'theory',
        heading: '2. Weighted Quantile-Tracking Guarantee',
        paragraphs: [
          'We prove that decaying nonconformity weights coupled with an online step-size scheduler yield finite-sample coverage bounds proportional to total variation drift.',
        ],
      },
      {
        id: 'benchmarks',
        heading: '3. Empirical Coverage & Interval Efficiency',
        paragraphs: [
          'Evaluated on synthetic regime-switching electricity demand and ICU vitals benchmarks, the adaptive tracker maintains 89.8%–90.4% rolling coverage while reducing median interval width by 17% relative to un-weighted sliding windows.',
        ],
      },
    ],
    figures: [
      {
        id: 'fig-01',
        number: 'Figure 1',
        caption: 'Rolling 90% target coverage stability across synthetic regime-shift boundaries.',
        altText: 'Line chart comparing static conformal vs adaptive weighted conformal coverage.',
        diagramType: 'chart',
      },
    ],
    tables: [
      {
        id: 'tbl-01',
        number: 'Table 1',
        caption: 'Rolling coverage and normalized interval width (90% target, Demo Suite).',
        headers: [
          'Calibration Method',
          'Mean Coverage (%)',
          'Min Window Coverage (%)',
          'Normalized Width',
        ],
        rows: [
          ['Static Split Conformal', '83.2', '64.5', '1.00'],
          ['Sliding Window (W=200)', '88.6', '80.1', '1.14'],
          ['Adaptive Weighted Tracker', '90.1', '87.9', '0.95'],
        ],
      },
    ],
    supplementary: [
      {
        id: 'sup-01',
        title: 'Proof Appendix & Synthetic Stream Generator',
        format: 'PDF / R',
        sizeLabel: '1.1 MB (Demo)',
        description: 'Complete theorem derivations and simulation seed scripts.',
      },
    ],
    references: [
      'Choy, M.-L. (2024). Distribution-free bounds under sequential shift. Data Science & Statistical Computing Quarterly (Demo), 10(1), 1–20.',
      'Deshmukh, A. (2025). Online convex step-size scheduling in Hilbert spaces. Annals of Applied Mathematics and Computation (Demo), 15(1), 33–51.',
      'Osei, A. (2025). Calibrated warning intervals for bedside vitals monitoring. Health Informatics & Clinical Medicine Review (Demo), 7(3), 88–101.',
      'Valverde, T. (2024). Nonstationary hydrological extremes forecasting. Frontiers in Environmental & Earth Systems (Demo), 9(4), 240–259.',
      'Linwood, C. (2024). Selective abstention under distribution drift. Computational Intelligence & Autonomous Systems (Demo), 7(2), 90–108.',
    ],
    metrics: {
      views: 2640,
      downloads: 1030,
      citations: 21,
      altmetricScore: 29,
      isSimulated: true,
      label: 'Simulated Editorial Metric (Demo)',
    },
  },
  {
    id: 'art-09',
    slug: 'symplectic-mesh-refinement-coupled-wave-equations',
    title: 'Energy-Conserving Adaptive Mesh Refinement for Coupled Nonlinear Wave Equations',
    articleType: 'Original Research',
    journalSlug: 'annals-applied-mathematics',
    journalTitle: 'Annals of Applied Mathematics and Computation',
    volume: 16,
    issue: 1,
    pages: '55–82',
    year: 2025,
    publishedDate: '2025-09-24',
    subjectSlugs: ['mathematics', 'physics'],
    accessModel: 'Subscription',
    license: 'All Rights Reserved (Demo)',
    sampleDoi: '10.0000/demo.xilvora.2025.209',
    authors: [
      {
        authorSlug: 'prof-arjun-deshmukh',
        name: 'Prof. Arjun Deshmukh',
        affiliation: 'Northbridge Institute of Technology (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0008 (Demo)',
        isCorresponding: true,
      },
      {
        authorSlug: 'dr-lukas-novak',
        name: 'Dr. Lukas Novak',
        affiliation: 'Kestrel Quantum & Photonics Lab (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0012 (Demo)',
      },
    ],
    abstract:
      'Long-time integration of Hamiltonian wave systems on non-uniform adaptive meshes typically introduces spurious energy drift across coarse-fine element interfaces. We construct a multisymplectic mortar projection operator that preserves discrete Noether invariants to machine precision across dynamic refinement events.',
    keywords: [
      'Symplectic Integrators',
      'Adaptive Mesh Refinement',
      'Partial Differential Equations',
      'Hamiltonian Systems',
    ],
    history: {
      received: '2025-02-14',
      revised: '2025-06-22',
      accepted: '2025-08-19',
      published: '2025-09-24',
    },
    sections: [
      {
        id: 'introduction',
        heading: '1. Discrete Symplecticity Across Hanging Nodes',
        paragraphs: [
          'Adaptive mesh refinement focuses computational degrees of freedom near localized wave fronts, yet naive interpolation across hanging nodes breaks the symplectic 2-form of the semi-discrete Hamiltonian.',
        ],
      },
      {
        id: 'construction',
        heading: '2. Variational Mortar Projection',
        paragraphs: [
          'By formulating discrete space-time transitions directly from a piecewise variational action, our mortar coupling guarantees exact discrete momentum and bounded energy oscillation over 10^6 time steps.',
        ],
      },
      {
        id: 'verification',
        heading: '3. Numerical Convergence & Stability',
        paragraphs: [
          'In 2D coupled Klein-Gordon soliton collision tests, relative Hamiltonian error remains below 1.2e-11 while reducing total degree-of-freedom count by 64% versus uniform fine grids.',
        ],
      },
    ],
    figures: [
      {
        id: 'fig-01',
        number: 'Figure 1',
        caption: 'Hamiltonian energy drift comparison over 1,000,000 integration steps.',
        altText:
          'Log-scale chart showing flat bounded energy error for multisymplectic mortar refinement.',
        diagramType: 'chart',
      },
    ],
    tables: [
      {
        id: 'tbl-01',
        number: 'Table 1',
        caption: 'Discrete invariant preservation across refinement schemes (Demo Simulation).',
        headers: ['Scheme', 'Max Energy Drift', 'DOF Reduction (%)', 'Order'],
        rows: [
          ['Standard RK4 + Hanging Nodes', '4.6e-3', '62%', '4th'],
          ['Variational Mortar AMR', '1.2e-11', '64%', '4th'],
        ],
      },
    ],
    supplementary: [
      {
        id: 'sup-01',
        title: 'Variational Mortar Matrix Reference Implementation',
        format: 'JULIA / PDF',
        sizeLabel: '780 KB (Demo)',
        description: 'Reproducible 2D soliton collision verification script and theorem proofs.',
      },
    ],
    references: [
      'Deshmukh, A. (2024). Multisymplectic discretizations on unstructured meshes. Annals of Applied Mathematics and Computation (Demo), 15(2), 112–136.',
      'Novak, L. (2024). Geometric integrators for open quantum field equations. Physical Sciences & Quantum Foundations (Demo), 13(3), 155–170.',
      'Choy, M.-L. (2024). Error estimators for adaptive PDE surrogates. Data Science & Statistical Computing Quarterly (Demo), 10(2), 44–59.',
      'Lindstrom, H. (2023). Parallel domain decomposition for hyperbolic solvers. Xilvora Letters in Software & Distributed Systems (Demo), 2(3), 70–82.',
      'Morimoto, K. (2024). Waveguide dispersion modeling with adaptive meshes. Electronics, Photonics & Microsystem Letters (Demo), 5(4), 90–96.',
    ],
    metrics: {
      views: 1520,
      downloads: 490,
      citations: 12,
      altmetricScore: 14,
      isSimulated: true,
      label: 'Simulated Editorial Metric (Demo)',
    },
  },
  {
    id: 'art-10',
    slug: 'review-quantum-ldpc-stabilizer-codes-fault-tolerance',
    title:
      'Quantum Low-Density Parity-Check Codes for Fault-Tolerant Architectures: A Comprehensive Review',
    articleType: 'Review Article',
    journalSlug: 'physical-sciences-quantum-foundations',
    journalTitle: 'Physical Sciences & Quantum Foundations',
    volume: 15,
    issue: 2,
    pages: '101–138',
    year: 2026,
    publishedDate: '2026-03-22',
    subjectSlugs: ['physics', 'computer-science', 'mathematics'],
    accessModel: 'Subscription',
    license: 'All Rights Reserved (Demo)',
    sampleDoi: '10.0000/demo.xilvora.2026.110',
    authors: [
      {
        authorSlug: 'dr-lukas-novak',
        name: 'Dr. Lukas Novak',
        affiliation: 'Kestrel Quantum & Photonics Lab (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0012 (Demo)',
        isCorresponding: true,
      },
      {
        authorSlug: 'prof-arjun-deshmukh',
        name: 'Prof. Arjun Deshmukh',
        affiliation: 'Northbridge Institute of Technology (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0008 (Demo)',
      },
    ],
    abstract:
      'Surface codes demand prohibitive physical-to-logical qubit overhead for large-scale fault-tolerant quantum computation. Recent breakthroughs in constant-rate quantum low-density parity-check (qLDPC) codes promise order-of-magnitude overhead reductions if non-local coupler topologies and low-latency decoders can be engineered. This review synthesizes hypergraph product, lifted product, and bivariate bicycle constructions alongside hardware-routing trade-offs.',
    keywords: ['Quantum Error Correction', 'qLDPC Codes', 'Fault Tolerance', 'Review Article'],
    history: {
      received: '2025-11-02',
      revised: '2026-01-25',
      accepted: '2026-02-28',
      published: '2026-03-22',
    },
    sections: [
      {
        id: 'overview',
        heading: '1. Overhead Crisis in Planar Surface Codes',
        paragraphs: [
          'Encoding a single logical qubit at 10^-12 error rate in a 2D planar surface code requires over 1,000 physical qubits, motivating higher-rate code families with sparse check weights.',
        ],
      },
      {
        id: 'families',
        heading: '2. Taxonomy of Modern qLDPC Constructions',
        paragraphs: [
          'We compare hypergraph product codes, balanced-product constructions, and modular bivariate bicycle layouts across rate, distance scaling, and check degree.',
        ],
      },
      {
        id: 'decoders',
        heading: '3. Real-Time Decoding & Photonic Routing',
        paragraphs: [
          'Belief-propagation with ordered-statistics post-processing (BP-OSD) achieves strong logical thresholds, while photonic and neutral-atom shuttling platforms offer natural long-range connectivity.',
        ],
      },
    ],
    figures: [
      {
        id: 'fig-01',
        number: 'Figure 1',
        caption: 'Bipartite Tanner graph connectivity and planar vs. bilayer routing taxonomy.',
        altText:
          'Network graph illustrating check nodes and data qubits in lifted-product qLDPC codes.',
        diagramType: 'network',
      },
    ],
    tables: [
      {
        id: 'tbl-01',
        number: 'Table 1',
        caption: 'Representative code parameters and routing requirements (Literature Synthesis).',
        headers: ['Code Family', 'Encoding Rate k/n', 'Check Weight', 'Connectivity Requirement'],
        rows: [
          ['Rotated Surface Code', 'O(1/d^2)', '4', '2D Nearest-Neighbor'],
          ['Bivariate Bicycle (Demo)', '~1/12', '6', 'Bilayer + 2 Long-Range Links'],
          ['Lifted Product Family', 'Constant', '6–8', 'All-to-All / Photonic Switch'],
        ],
      },
    ],
    supplementary: [
      {
        id: 'sup-01',
        title: 'qLDPC Parameter Taxonomy & Decoder Latency Table',
        format: 'CSV',
        sizeLabel: '420 KB (Demo)',
        description: 'Comparative summary of code families and simulation thresholds.',
      },
    ],
    references: [
      'Novak, L. (2025). Fast syndrome decoders for sparse quantum parity checks. Physical Sciences & Quantum Foundations (Demo), 14(4), 300–319.',
      'Deshmukh, A. (2025). Homological distance bounds on Cayley complex codes. Annals of Applied Mathematics and Computation (Demo), 15(3), 201–224.',
      'Morimoto, K. (2026). Co-packaged silicon photonics for 4 K quantum readout. Electronics, Photonics & Microsystem Letters (Demo), 7(1), 12–19.',
      'Lindstrom, H. (2025). Hardware-accelerated FPGA pipelines for real-time decoding. Xilvora Letters in Software & Distributed Systems (Demo), 4(3), 55–68.',
      'Laurent, M. (2024). Low-loss superconducting resonator substrates. Bulletin of Materials and Chemical Engineering (Demo), 10(2), 95–110.',
    ],
    metrics: {
      views: 3120,
      downloads: 1290,
      citations: 27,
      altmetricScore: 46,
      isSimulated: true,
      label: 'Simulated Editorial Metric (Demo)',
    },
  },
  {
    id: 'art-11',
    slug: 'case-study-post-quantum-tls-migration-municipal-grid',
    title: 'Post-Quantum TLS Migration in Legacy Substation Telemetry: A Multi-Year Case Study',
    articleType: 'Case Study',
    journalSlug: 'information-systems-resilient-infrastructure',
    journalTitle: 'Information Systems & Resilient Infrastructure',
    volume: 13,
    issue: 2,
    pages: '64–81',
    year: 2025,
    publishedDate: '2025-12-03',
    subjectSlugs: ['information-technology', 'engineering'],
    accessModel: 'Subscription',
    license: 'All Rights Reserved (Demo)',
    sampleDoi: '10.0000/demo.xilvora.2025.211',
    authors: [
      {
        authorSlug: 'dr-samuel-brennan',
        name: 'Dr. Samuel Brennan',
        affiliation: 'Northbridge Institute of Technology (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0014 (Demo)',
        isCorresponding: true,
      },
      {
        authorSlug: 'prof-henrik-lindstrom',
        name: 'Prof. Henrik Lindstrom',
        affiliation: 'Meridian Valley University (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0002 (Demo)',
      },
    ],
    abstract:
      'Migrating industrial control networks to hybrid post-quantum key encapsulation faces strict MTU fragmentation and deterministic handshake latency limits on constrained substation gateways. This case study documents a staged pilot across 42 simulated municipal substations, detailing certificate-chain compression, gateway proxy offloading, and zero-downtime rollback protocols.',
    keywords: [
      'Post-Quantum Cryptography',
      'Critical Infrastructure',
      'Case Study',
      'TLS Migration',
    ],
    history: {
      received: '2025-06-18',
      revised: '2025-09-20',
      accepted: '2025-10-30',
      published: '2025-12-03',
    },
    sections: [
      {
        id: 'context',
        heading: '1. Operational Context & Substation Constraints',
        paragraphs: [
          'Municipal distribution telemetry gateways frequently remain in field service for 12–15 years with limited RAM and strict 150 ms protective-relay polling budgets.',
        ],
      },
      {
        id: 'architecture',
        heading: '2. Staged Hybrid Proxy Architecture',
        paragraphs: [
          'We interpose hardware-attested TLS termination proxies at substation aggregation nodes, encapsulating ML-KEM-768 hybrid key exchange over backbone links while keeping legacy IEC-61850 frames isolated inside shielded racks.',
        ],
      },
      {
        id: 'lessons',
        heading: '3. Operational Lessons & Rollback Benchmarks',
        paragraphs: [
          'Session-ticket resumption reduced median handshake latency overhead from 18.4 ms to 2.1 ms, and automated dual-stack certificates enabled sub-second fallback during simulated firmware upgrades.',
        ],
      },
    ],
    figures: [
      {
        id: 'fig-01',
        number: 'Figure 1',
        caption: 'Dual-stack post-quantum TLS aggregation architecture for regional substations.',
        altText:
          'Architecture diagram showing substation relays connected via attested PQ-TLS gateway.',
        diagramType: 'architecture',
      },
    ],
    tables: [
      {
        id: 'tbl-01',
        number: 'Table 1',
        caption: 'Measured handshake bytes and latency across 42 simulated substations.',
        headers: ['Profile', 'Handshake Bytes', 'Cold Latency (ms)', 'Resumed Latency (ms)'],
        rows: [
          ['Classical ECDHE-P256', '1,840', '6.2', '1.4'],
          ['Hybrid ECDHE + ML-KEM-768', '4,290', '18.4', '2.1'],
        ],
      },
    ],
    supplementary: [
      {
        id: 'sup-01',
        title: 'Substation Cryptographic Inventory & Migration Runbook',
        format: 'PDF / YAML',
        sizeLabel: '850 KB (Demo)',
        description: 'Checklist for certificate lifecycle testing and MTU sizing.',
      },
    ],
    references: [
      'Brennan, S. (2024). Hardware attestation in municipal energy telemetry. Information Systems & Resilient Infrastructure (Demo), 12(4), 190–208.',
      'Lindstrom, H. (2025). Fault-tolerant failover for substation gateway clusters. Xilvora Letters in Software & Distributed Systems (Demo), 4(1), 22–35.',
      'Vasquez, H. (2024). Regulatory timelines for critical infrastructure cyber resilience. Social Policy, Ethics & Technological Change (Demo), 6(4), 120–136.',
      'Morimoto, K. (2025). Hardware cryptographic accelerators on embedded SoCs. Electronics, Photonics & Microsystem Letters (Demo), 6(2), 31–38.',
      'Kauffman, D. (2025). Risk-adjusted capital planning for grid modernization. Management Science & Digital Governance (Demo), 10(2), 112–129.',
    ],
    metrics: {
      views: 1840,
      downloads: 610,
      citations: 13,
      altmetricScore: 21,
      isSimulated: true,
      label: 'Simulated Editorial Metric (Demo)',
    },
    specialIssueSlug: 'resilient-edge-distributed-consensus',
  },
  {
    id: 'art-12',
    slug: 'circular-remanufacturing-contracts-scope-three-decarbonization',
    title:
      'Incentive-Compatible Remanufacturing Contracts for Scope 3 Supply Chain Decarbonization',
    articleType: 'Original Research',
    journalSlug: 'management-science-digital-governance',
    journalTitle: 'Management Science & Digital Governance',
    volume: 11,
    issue: 1,
    pages: '22–49',
    year: 2025,
    publishedDate: '2025-11-11',
    subjectSlugs: ['business-and-management', 'environmental-science'],
    accessModel: 'Hybrid OA',
    license: 'CC BY 4.0',
    sampleDoi: '10.0000/demo.xilvora.2025.212',
    authors: [
      {
        authorSlug: 'prof-daniel-kauffman',
        name: 'Prof. Daniel Kauffman',
        affiliation: 'Alderbrook School of Economics & Policy (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0010 (Demo)',
        isCorresponding: true,
      },
      {
        authorSlug: 'prof-tomas-valverde',
        name: 'Prof. Tomas Valverde',
        affiliation: 'Solstice Institute for Earth Systems (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0006 (Demo)',
      },
    ],
    abstract:
      'Upstream Scope 3 emissions account for over 70% of industrial equipment manufacturers’ carbon footprints, yet conventional wholesale-price contracts under-reward supplier investments in modular remanufacturing. We formulate a two-stage principal-agent game incorporating verifiable core-return rebates and carbon-shadow pricing, demonstrating Pareto-improving abatement across multi-tier supplier networks.',
    keywords: [
      'Supply Chain Decarbonization',
      'Circular Economy',
      'Contract Theory',
      'Scope 3 Emissions',
    ],
    history: {
      received: '2025-05-03',
      revised: '2025-08-19',
      accepted: '2025-10-02',
      published: '2025-11-11',
    },
    sections: [
      {
        id: 'introduction',
        heading: '1. The Scope 3 Incentive Misalignment',
        paragraphs: [
          'Original equipment manufacturers set ambitious net-zero targets, yet upstream component suppliers bear the upfront tooling cost of design-for-disassembly without guaranteed core return volumes.',
        ],
      },
      {
        id: 'model',
        heading: '2. Principal-Agent Contract Model',
        paragraphs: [
          'We compare wholesale pricing, cost-sharing, and a hybrid Core-Return Carbon Rebate (CRCR) mechanism under stochastic return quality.',
        ],
      },
      {
        id: 'findings',
        heading: '3. Equilibrium Abatement & Profit Coordination',
        paragraphs: [
          'Numerical calibration on a simulated industrial powertrain network shows CRCR achieves 96.4% of centralized first-best emissions reduction while increasing supplier margins by 7.8%.',
        ],
      },
    ],
    figures: [
      {
        id: 'fig-01',
        number: 'Figure 1',
        caption:
          'Pareto frontier of supplier margin vs. Scope 3 abatement across contract regimes.',
        altText: 'Chart comparing wholesale, cost-share, and CRCR contract equilibrium outcomes.',
        diagramType: 'chart',
      },
    ],
    tables: [
      {
        id: 'tbl-01',
        number: 'Table 1',
        caption: 'Equilibrium performance normalized to centralized benchmark (Demo Calibration).',
        headers: [
          'Contract Structure',
          'Emissions Abatement (% First-Best)',
          'Core Recovery Rate (%)',
          'OEM Profit Index',
        ],
        rows: [
          ['Wholesale Baseline', '54.2', '31.0', '100.0'],
          ['Tooling Cost-Share', '78.9', '52.4', '104.2'],
          ['CRCR Hybrid Contract', '96.4', '74.8', '109.6'],
        ],
      },
    ],
    supplementary: [
      {
        id: 'sup-01',
        title: 'Equilibrium Proofs & Sensitivity Parameter Sheet',
        format: 'PDF / XLSX',
        sizeLabel: '530 KB (Demo)',
        description: 'Complete Kuhn-Tucker derivations and numerical calibration tables.',
      },
    ],
    references: [
      'Kauffman, D. (2024). Reverse-logistics coordination under quality uncertainty. Management Science & Digital Governance (Demo), 10(1), 15–38.',
      'Valverde, T. (2025). Industrial life-cycle boundary harmonization. Frontiers in Environmental & Earth Systems (Demo), 10(1), 40–58.',
      'Conti, B. (2024). Modular material recovery in heavy structural assemblies. Bulletin of Materials and Chemical Engineering (Demo), 9(6), 310–325.',
      'Vasquez, H. (2025). Digital product passports and European circularity rules. Social Policy, Ethics & Technological Change (Demo), 7(3), 140–156.',
      'Hartmann, O. (2024). Human-assisted robotic disassembly cells. Journal of Advanced Robotics and Mechatronics (Demo), 12(4), 198–212.',
    ],
    metrics: {
      views: 1980,
      downloads: 720,
      citations: 15,
      altmetricScore: 24,
      isSimulated: true,
      label: 'Simulated Editorial Metric (Demo)',
    },
    specialIssueSlug: 'decarbonized-supply-chains-governance',
  },
  {
    id: 'art-13',
    slug: 'participatory-algorithmic-audits-municipal-welfare-portals',
    title:
      'Participatory Algorithmic Audits in Municipal Benefits Screening: A Civic Field Case Study',
    articleType: 'Case Study',
    journalSlug: 'social-policy-ethics-technological-change',
    journalTitle: 'Social Policy, Ethics & Technological Change',
    volume: 7,
    issue: 4,
    pages: '215–238',
    year: 2025,
    publishedDate: '2025-12-14',
    subjectSlugs: ['social-sciences', 'artificial-intelligence'],
    accessModel: 'Open Access',
    license: 'CC BY 4.0',
    sampleDoi: '10.0000/demo.xilvora.2025.213',
    authors: [
      {
        authorSlug: 'dr-helena-vasquez',
        name: 'Dr. Helena Vasquez',
        affiliation: 'Alderbrook School of Economics & Policy (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0009 (Demo)',
        isCorresponding: true,
      },
      {
        authorSlug: 'dr-clara-linwood',
        name: 'Dr. Clara Linwood',
        affiliation: 'Northbridge Institute of Technology (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0001 (Demo)',
      },
    ],
    abstract:
      'Technical fairness audits conducted solely by internal engineering teams frequently miss procedural friction, language barriers, and contested eligibility edge cases experienced by applicants. We examine an 18-month participatory audit co-designed with municipal caseworkers and civic advocacy panels, documenting how structured contestability logs uncovered three systemic routing defects.',
    keywords: [
      'Algorithmic Accountability',
      'Civic Technology',
      'Participatory Audit',
      'Public Policy',
    ],
    history: {
      received: '2025-07-02',
      revised: '2025-10-11',
      accepted: '2025-11-20',
      published: '2025-12-14',
    },
    sections: [
      {
        id: 'introduction',
        heading: '1. From Technical Metrics to Civic Contestability',
        paragraphs: [
          'Public-sector decision aids shape access to housing, childcare, and energy subsidies. Ensuring legitimacy requires institutional channels through which frontline workers and affected residents can challenge erroneous risk flags.',
        ],
      },
      {
        id: 'governance',
        heading: '2. Co-Designed Participatory Audit Protocol',
        paragraphs: [
          'Over four quarterly review cycles, mixed teams of caseworkers, community legal clinics, and data scientists inspected stratified appeal logs alongside counterfactual feature-sensitivity summaries.',
        ],
      },
      {
        id: 'outcomes',
        heading: '3. Policy Remediations & Institutional Takeaways',
        paragraphs: [
          'The participatory process identified undocumented seasonal income-averaging errors affecting gig-economy households and led to an explicit human-override escalation guarantee within 48 hours.',
        ],
      },
    ],
    figures: [
      {
        id: 'fig-01',
        number: 'Figure 1',
        caption:
          'Quarterly participatory audit workflow linking applicant appeals to model governance.',
        altText: 'Process network showing civic clinic feedback routing to municipal audit board.',
        diagramType: 'network',
      },
    ],
    tables: [
      {
        id: 'tbl-01',
        number: 'Table 1',
        caption:
          'Defect classes surfaced across internal vs. participatory audit phases (Demo Case Study).',
        headers: [
          'Defect Category',
          'Surfaced Internally',
          'Surfaced via Participatory Panel',
          'Remediation Window',
        ],
        rows: [
          ['Seasonal Income Edge Cases', 'No', 'Yes (Cycle 1)', '30 days'],
          ['Multilingual Form Truncation', 'No', 'Yes (Cycle 2)', '14 days'],
          ['Threshold Calibration Drift', 'Yes', 'Confirmed', '45 days'],
        ],
      },
    ],
    supplementary: [
      {
        id: 'sup-01',
        title: 'Participatory Audit Facilitation Guide & Appeal Rubric',
        format: 'PDF',
        sizeLabel: '490 KB (Demo)',
        description: 'Workshop templates and anonymized caseworker review rubric.',
      },
    ],
    references: [
      'Vasquez, H. (2024). Institutional accountability in municipal automation. Social Policy, Ethics & Technological Change (Demo), 6(2), 80–99.',
      'Linwood, C. (2025). Human-understandable counterfactuals for regulated screening. Reviews in Artificial Intelligence & Alignment (Demo), 5(1), 30–49.',
      'Osei, A. (2024). Participatory equity audits in public health triage. Health Informatics & Clinical Medicine Review (Demo), 6(4), 190–205.',
      'Kauffman, D. (2024). Public procurement standards for transparent software. Management Science & Digital Governance (Demo), 9(4), 210–228.',
      'Hartmann, O. (2025). Frontline worker agency in socio-technical systems. Journal of Advanced Robotics and Mechatronics (Demo), 13(1), 15–29.',
    ],
    metrics: {
      views: 2510,
      downloads: 910,
      citations: 17,
      altmetricScore: 39,
      isSimulated: true,
      label: 'Simulated Editorial Metric (Demo)',
    },
  },
  {
    id: 'art-14',
    slug: 'editorial-reproducible-artifacts-open-peer-review-charter',
    title:
      'Editorial: Advancing Reproducible Artifacts and Transparent Peer Review in AI Alignment',
    articleType: 'Editorial',
    journalSlug: 'reviews-artificial-intelligence-alignment',
    journalTitle: 'Reviews in Artificial Intelligence & Alignment',
    volume: 6,
    issue: 1,
    pages: '1–7',
    year: 2026,
    publishedDate: '2026-01-18',
    subjectSlugs: ['artificial-intelligence', 'social-sciences'],
    accessModel: 'Open Access',
    license: 'CC BY 4.0',
    sampleDoi: '10.0000/demo.xilvora.2026.114',
    authors: [
      {
        authorSlug: 'dr-clara-linwood',
        name: 'Dr. Clara Linwood',
        affiliation: 'Northbridge Institute of Technology (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0001 (Demo)',
        isCorresponding: true,
      },
      {
        authorSlug: 'dr-helena-vasquez',
        name: 'Dr. Helena Vasquez',
        affiliation: 'Alderbrook School of Economics & Policy (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0009 (Demo)',
      },
    ],
    abstract:
      'As AI alignment and interpretability literature expands rapidly, selective reporting and unverified evaluation harnesses threaten cumulative scientific progress. In this editorial, the incoming board outlines Xilvora Ink’s demonstration charter for artifact checklists, opt-in transparent peer review summaries, and dedicated publication tracks for negative replication findings.',
    keywords: ['Editorial', 'Open Peer Review', 'Reproducibility', 'AI Governance'],
    history: {
      received: '2025-12-20',
      revised: '2026-01-05',
      accepted: '2026-01-10',
      published: '2026-01-18',
    },
    sections: [
      {
        id: 'imperative',
        heading: '1. Why Reproducibility Standards Must Evolve',
        paragraphs: [
          'Alignment claims often rest on intricate prompt templates, hyperparameter sweeps, and synthetic evaluation suites. Without standardized artifact manifests, independent laboratories struggle to verify whether observed gains generalize.',
        ],
      },
      {
        id: 'commitments',
        heading: '2. Three Commitments for Volume 6',
        paragraphs: [
          'First, every review and benchmark paper must include explicit inclusion and exclusion criteria. Second, authors and referees may opt into publishing anonymized decision rationales alongside the final record. Third, we explicitly welcome rigorous null results.',
        ],
      },
      {
        id: 'invitation',
        heading: '3. Invitation to Interdisciplinary Referees',
        paragraphs: [
          'We encourage technical researchers, statisticians, and socio-technical policy scholars to join our reviewer community and help sustain balanced, constructive evaluation.',
        ],
      },
    ],
    figures: [
      {
        id: 'fig-01',
        number: 'Figure 1',
        caption: 'Artifact verification and transparent review workflow overview.',
        altText:
          'Editorial workflow diagram showing submission, artifact check, double-blind review, and publication.',
        diagramType: 'architecture',
      },
    ],
    tables: [
      {
        id: 'tbl-01',
        number: 'Table 1',
        caption: 'Editorial badge tiers introduced for Volume 6 (Demonstration Policy).',
        headers: ['Badge Tier', 'Verification Requirement', 'Scope'],
        rows: [
          ['Artifact Documented', 'Manifest + Seed Parameters', 'All empirical articles'],
          ['Artifact Evaluated', 'Independent Environment Check', 'Opt-in computational studies'],
          ['Transparent Review', 'Published Referee Synthesis', 'Mutual author/referee opt-in'],
        ],
      },
    ],
    supplementary: [
      {
        id: 'sup-01',
        title: 'Volume 6 Editorial Artifact Checklist Template',
        format: 'MD / PDF',
        sizeLabel: '140 KB (Demo)',
        description: 'Structured reporting template for authors and guest editors.',
      },
    ],
    references: [
      'Linwood, C. (2025). Benchmark hygiene in interpretability evaluations. Reviews in Artificial Intelligence & Alignment (Demo), 5(4), 180–194.',
      'Vasquez, H. (2025). Open science governance norms across interdisciplinary journals. Social Policy, Ethics & Technological Change (Demo), 7(1), 5–18.',
      'Choy, M.-L. (2025). Statistical power in comparative model benchmarks. Data Science & Statistical Computing Quarterly (Demo), 11(1), 10–25.',
    ],
    metrics: {
      views: 1890,
      downloads: 640,
      citations: 9,
      altmetricScore: 36,
      isSimulated: true,
      label: 'Simulated Editorial Metric (Demo)',
    },
    specialIssueSlug: 'mechanistic-interpretability-high-stakes-ai',
  },
  {
    id: 'art-15',
    slug: 'perspective-energy-proportional-foundation-model-training',
    title:
      'Perspective: Toward Energy-Proportional Hardware and Sparse Routing in Foundation Models',
    articleType: 'Perspective',
    journalSlug: 'reviews-artificial-intelligence-alignment',
    journalTitle: 'Reviews in Artificial Intelligence & Alignment',
    volume: 6,
    issue: 2,
    pages: '74–89',
    year: 2026,
    publishedDate: '2026-04-08',
    subjectSlugs: ['artificial-intelligence', 'environmental-science', 'electronics'],
    accessModel: 'Open Access',
    license: 'CC BY 4.0',
    sampleDoi: '10.0000/demo.xilvora.2026.115',
    authors: [
      {
        authorSlug: 'prof-kenji-morimoto',
        name: 'Prof. Kenji Morimoto',
        affiliation: 'Aurelia Polytechnic University (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0004 (Demo)',
        isCorresponding: true,
      },
      {
        authorSlug: 'dr-clara-linwood',
        name: 'Dr. Clara Linwood',
        affiliation: 'Northbridge Institute of Technology (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0001 (Demo)',
      },
      {
        authorSlug: 'prof-tomas-valverde',
        name: 'Prof. Tomas Valverde',
        affiliation: 'Solstice Institute for Earth Systems (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0006 (Demo)',
      },
    ],
    abstract:
      'Dense transformer scaling places rapidly growing electricity and freshwater cooling demands on regional grids. In this perspective, we synthesize hardware-software co-design pathways—spanning optical rack interconnects, conditional sparse mixture-of-experts routing, and carbon-aware workload scheduling—that jointly target energy proportionality per unit of verified reasoning quality.',
    keywords: ['Perspective', 'Sustainable AI', 'Energy Proportionality', 'Optical Interconnects'],
    history: {
      received: '2026-01-04',
      revised: '2026-02-21',
      accepted: '2026-03-19',
      published: '2026-04-08',
    },
    sections: [
      {
        id: 'scaling-limits',
        heading: '1. The Energy and Water Bottleneck of Dense Compute',
        paragraphs: [
          'Memory-bandwidth walls and copper interconnect dissipation now dominate both training and inference energy budgets, eclipsing raw floating-point arithmetic.',
        ],
      },
      {
        id: 'co-design',
        heading: '2. Three Levers for Energy-Proportional Intelligence',
        paragraphs: [
          'Co-packaged silicon photonics slashes inter-rack communication pJ/bit, while conditional sparsity activates only task-relevant sub-networks per token.',
          'Pairing algorithmic sparsity with carbon-intensity-aware checkpoint scheduling allows training clusters to follow surplus renewable generation.',
        ],
      },
      {
        id: 'agenda',
        heading: '3. Research Agenda for Transparent Compute Reporting',
        paragraphs: [
          'We propose reporting joules-per-verified-task alongside accuracy benchmarks so efficiency gains are evaluated transparently across hardware generations.',
        ],
      },
    ],
    figures: [
      {
        id: 'fig-01',
        number: 'Figure 1',
        caption:
          'Energy breakdown across dense vs. sparse photonic co-designed inference stacks (Conceptual Demo).',
        altText: 'Chart comparing memory, interconnect, and compute energy shares.',
        diagramType: 'chart',
      },
    ],
    tables: [
      {
        id: 'tbl-01',
        number: 'Table 1',
        caption:
          'Co-design levers and estimated system-level impact pathways (Perspective Synthesis).',
        headers: ['Intervention Layer', 'Primary Bottleneck Addressed', 'Reporting Metric'],
        rows: [
          ['Co-Packaged Photonics', 'Inter-node electrical I/O dissipation', 'fJ/bit transmitted'],
          ['Conditional Sparse Routing', 'Dense parameter activation cost', 'Active FLOPs/token'],
          ['Grid-Aware Scheduling', 'Marginal grid carbon intensity', 'gCO2e / training run'],
        ],
      },
    ],
    supplementary: [
      {
        id: 'sup-01',
        title: 'Standardized Compute Energy Disclosure Worksheet',
        format: 'CSV',
        sizeLabel: '95 KB (Demo)',
        description: 'Template for reporting hardware TDP, PUE, and grid intensity assumptions.',
      },
    ],
    references: [
      'Morimoto, K. (2025). Energy bounds of optical vs. electrical rack interconnects. Electronics, Photonics & Microsystem Letters (Demo), 6(4), 70–79.',
      'Valverde, T. (2025). Data-center water footprint accounting in arid basins. Frontiers in Environmental & Earth Systems (Demo), 10(2), 115–130.',
      'Linwood, C. (2025). Accuracy-efficiency frontiers in sparse routing models. Reviews in Artificial Intelligence & Alignment (Demo), 5(3), 105–122.',
      'Kauffman, D. (2025). Renewable PPA matching for flexible compute loads. Management Science & Digital Governance (Demo), 10(3), 180–196.',
    ],
    metrics: {
      views: 3050,
      downloads: 1120,
      citations: 22,
      altmetricScore: 51,
      isSimulated: true,
      label: 'Simulated Editorial Metric (Demo)',
    },
  },
  {
    id: 'art-16',
    slug: 'short-comm-ebpf-kernel-telemetry-zero-trust-containers',
    title:
      'Sub-Microsecond Syscall Anomaly Telemetry via Ring-Buffered eBPF Probes in Zero-Trust Containers',
    articleType: 'Short Communication',
    journalSlug: 'xilvora-letters-software-distributed-systems',
    journalTitle: 'Xilvora Letters in Software & Distributed Systems',
    volume: 4,
    issue: 4,
    pages: '88–95',
    year: 2025,
    publishedDate: '2025-11-28',
    subjectSlugs: ['computer-science', 'information-technology'],
    accessModel: 'Open Access',
    license: 'CC BY 4.0',
    sampleDoi: '10.0000/demo.xilvora.2025.216',
    authors: [
      {
        authorSlug: 'dr-samuel-brennan',
        name: 'Dr. Samuel Brennan',
        affiliation: 'Northbridge Institute of Technology (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0014 (Demo)',
        isCorresponding: true,
      },
      {
        authorSlug: 'prof-henrik-lindstrom',
        name: 'Prof. Henrik Lindstrom',
        affiliation: 'Meridian Valley University (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0002 (Demo)',
      },
    ],
    abstract:
      'User-space container security agents incur costly context-switch penalties under high-throughput microservice workloads. We introduce a compact eBPF ring-buffer provenance filter that tracks namespace-crossing system calls with 0.42 us median hook latency and < 1.8% CPU overhead at 120,000 requests/s.',
    keywords: ['eBPF', 'Container Security', 'Zero-Trust', 'Kernel Telemetry'],
    history: {
      received: '2025-08-14',
      revised: '2025-10-03',
      accepted: '2025-11-01',
      published: '2025-11-28',
    },
    sections: [
      {
        id: 'design',
        heading: '1. In-Kernel Provenance Filtering',
        paragraphs: [
          'By summarizing routine benign syscall histograms in per-CPU eBPF maps and emitting ring-buffer events solely on policy transitions, telemetry volume drops by 94% without blind spots.',
        ],
      },
      {
        id: 'benchmarks',
        heading: '2. Microbenchmark Overhead',
        paragraphs: [
          'On Linux 6.8 test nodes running containerized gRPC workloads, median hook overhead remained 0.42 microseconds with zero dropped policy alerts.',
        ],
      },
      {
        id: 'summary',
        heading: '3. Summary',
        paragraphs: [
          'Lightweight eBPF pre-aggregation makes continuous zero-trust provenance practical on latency-sensitive edge nodes.',
        ],
      },
    ],
    figures: [
      {
        id: 'fig-01',
        number: 'Figure 1',
        caption: 'Per-CPU eBPF map pre-aggregation and ring-buffer alert pipeline.',
        altText:
          'Architecture diagram of kernel syscall hooks feeding ring buffer and policy engine.',
        diagramType: 'architecture',
      },
    ],
    tables: [
      {
        id: 'tbl-01',
        number: 'Table 1',
        caption: 'CPU and p99 request latency impact at 120k RPS (Demo Benchmark).',
        headers: ['Telemetry Mode', 'CPU Overhead (%)', 'p99 App Latency (ms)', 'Event Loss'],
        rows: [
          ['No Instrumentation', '0.0%', '3.10', 'N/A'],
          ['User-Space Sidecar Audit', '9.4%', '4.85', '0.6%'],
          ['Ring-Buffered eBPF (Proposed)', '1.7%', '3.22', '0.0%'],
        ],
      },
    ],
    supplementary: [
      {
        id: 'sup-01',
        title: 'eBPF Verifier-Safe C Source & Benchmark Harness',
        format: 'C / SH',
        sizeLabel: '210 KB (Demo)',
        description: 'Minimal CO-RE eBPF probe source and synthetic gRPC load script.',
      },
    ],
    references: [
      'Brennan, S. (2025). Low-overhead kernel observability for zero-trust meshes. Xilvora Letters in Software & Distributed Systems (Demo), 4(1), 10–18.',
      'Lindstrom, H. (2024). Sandboxed microservice isolation boundaries. Information Systems & Resilient Infrastructure (Demo), 11(3), 101–116.',
      'Vasquez, H. (2024). Audit log retention policies in public cloud deployments. Social Policy, Ethics & Technological Change (Demo), 6(1), 40–54.',
    ],
    metrics: {
      views: 1630,
      downloads: 580,
      citations: 10,
      altmetricScore: 17,
      isSimulated: true,
      label: 'Simulated Editorial Metric (Demo)',
    },
  },
  {
    id: 'art-17',
    slug: 'systematic-review-architected-lattice-metamaterials-damping',
    title:
      'Energy Dissipation in Architected Lattice Metamaterials: A Systematic Review of Additive Topologies',
    articleType: 'Systematic Review',
    journalSlug: 'bulletin-materials-chemical-engineering',
    journalTitle: 'Bulletin of Materials and Chemical Engineering',
    volume: 9,
    issue: 6,
    pages: '340–369',
    year: 2024,
    publishedDate: '2024-12-10',
    subjectSlugs: ['materials-science', 'engineering'],
    accessModel: 'Open Access',
    license: 'CC BY 4.0',
    sampleDoi: '10.0000/demo.xilvora.2024.317',
    authors: [
      {
        authorSlug: 'prof-beatrice-conti',
        name: 'Prof. Beatrice Conti',
        affiliation: 'Aurelia Polytechnic University (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0013 (Demo)',
        isCorresponding: true,
      },
      {
        authorSlug: 'dr-mireille-laurent',
        name: 'Dr. Mireille Laurent',
        affiliation: 'Kestrel Quantum & Photonics Lab (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0007 (Demo)',
      },
    ],
    abstract:
      'Architected periodic lattices offer programmable stiffness-to-weight ratios and broadband mechanical damping for aerospace and seismic isolation. This systematic review synthesizes 68 experimental studies comparing octet-truss, triply periodic minimal surface (TPMS), and multistable snapping lattices fabricated via polymer and metal additive manufacturing.',
    keywords: [
      'Mechanical Metamaterials',
      'Systematic Review',
      'Lattice Structures',
      'Energy Damping',
    ],
    history: {
      received: '2024-06-05',
      revised: '2024-09-18',
      accepted: '2024-11-04',
      published: '2024-12-10',
    },
    sections: [
      {
        id: 'introduction',
        heading: '1. Programmable Mechanical Response',
        paragraphs: [
          'Unlike monolithic foams, architected lattices decouple bulk modulus from energy-absorption plateau stress through unit-cell geometry.',
        ],
      },
      {
        id: 'taxonomy',
        heading: '2. Comparative Synthesis Across Unit-Cell Families',
        paragraphs: [
          'Across normalized relative densities (0.10–0.30), gyroid TPMS lattices exhibit smoother stress plateaus with 34% lower peak deceleration spikes than stretch-dominated octet trusses.',
        ],
      },
      {
        id: 'defects',
        heading: '3. Manufacturing Defect Sensitivity',
        paragraphs: [
          'Powder-bed surface roughness and micro-porosity disproportionately degrade thin-strut buckling thresholds, underscoring the value of in-situ melt-pool monitoring.',
        ],
      },
    ],
    figures: [
      {
        id: 'fig-01',
        number: 'Figure 1',
        caption:
          'Specific energy absorption vs. relative density across lattice unit-cell families.',
        altText: 'Matrix comparison of octet, gyroid TPMS, and multistable lattices.',
        diagramType: 'matrix',
      },
    ],
    tables: [
      {
        id: 'tbl-01',
        number: 'Table 1',
        caption: 'Normalized mechanical metrics across 68 synthesized studies (Demo Corpus).',
        headers: [
          'Lattice Topology',
          'Deformation Mode',
          'Specific Energy Absorption',
          'Cyclic Recoverability',
        ],
        rows: [
          ['Octet-Truss', 'Stretch-dominated', 'High peak / sharp drop', 'Low (plastic hinge)'],
          ['Gyroid TPMS', 'Bending-sheet hybrid', 'Smooth plateau', 'Moderate'],
          ['Multistable Curved', 'Snap-through', 'High cyclic damping', 'High (>90%)'],
        ],
      },
    ],
    supplementary: [
      {
        id: 'sup-01',
        title: 'Extracted Lattice Study Metadata & Ashby Plot CSV',
        format: 'CSV',
        sizeLabel: '390 KB (Demo)',
        description: 'Normalized density, parent alloy/polymer, and plateau stress values.',
      },
    ],
    references: [
      'Conti, B. (2024). Cyclic fatigue in additively manufactured gyroid cores. Bulletin of Materials and Chemical Engineering (Demo), 9(1), 18–35.',
      'Laurent, M. (2024). Bio-derived photopolymers for high-resolution stereolithography. Kestrel Materials Reports (Demo), 10.0000/demo.xilvora.2024.305.',
      'Al-Mansoor, N. (2024). Compliant metamaterial fingertips for robotic grippers. Journal of Advanced Robotics and Mechatronics (Demo), 12(2), 77–92.',
      'Deshmukh, A. (2023). Homogenized viscoelastic models for periodic lattices. Annals of Applied Mathematics and Computation (Demo), 13(4), 215–232.',
    ],
    metrics: {
      views: 2740,
      downloads: 980,
      citations: 29,
      altmetricScore: 33,
      isSimulated: true,
      label: 'Simulated Editorial Metric (Demo)',
    },
    specialIssueSlug: 'circular-materials-green-catalysis',
  },
  {
    id: 'art-18',
    slug: 'review-neuromorphic-in-memory-computing-spiking-arrays',
    title:
      'In-Memory Neuromorphic Crossbar Arrays for Edge Event-Based Sensing: A State-of-the-Art Review',
    articleType: 'Review Article',
    journalSlug: 'electronics-photonics-microsystem-letters',
    journalTitle: 'Electronics, Photonics & Microsystem Letters',
    volume: 6,
    issue: 4,
    pages: '110–131',
    year: 2025,
    publishedDate: '2025-10-25',
    subjectSlugs: ['electronics', 'computer-science', 'artificial-intelligence'],
    accessModel: 'Open Access',
    license: 'CC BY 4.0',
    sampleDoi: '10.0000/demo.xilvora.2025.218',
    authors: [
      {
        authorSlug: 'prof-kenji-morimoto',
        name: 'Prof. Kenji Morimoto',
        affiliation: 'Aurelia Polytechnic University (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0004 (Demo)',
        isCorresponding: true,
      },
      {
        authorSlug: 'dr-nadia-al-mansoor',
        name: 'Dr. Nadia Al-Mansoor',
        affiliation: 'Vespera Center for Robotics & Automation (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0003 (Demo)',
      },
    ],
    abstract:
      'Event-driven vision and tactile sensors output sparse asynchronous spike trains that are poorly matched to synchronous von Neumann memory hierarchies. This review surveys resistive-RAM, ferroelectric-FET, and charge-trap in-memory crossbar architectures designed for milliwatt-budget edge inference, analyzing device-variation mitigation and spike-timing calibration.',
    keywords: [
      'Neuromorphic Computing',
      'In-Memory Crossbar',
      'Spiking Neural Networks',
      'Review Article',
    ],
    history: {
      received: '2025-04-20',
      revised: '2025-08-08',
      accepted: '2025-09-29',
      published: '2025-10-25',
    },
    sections: [
      {
        id: 'introduction',
        heading: '1. Event-Based Edge Processing Needs',
        paragraphs: [
          'Autonomous drones and wearable health patches operate under strict milliwatt power envelopes where DRAM movement dominates system energy.',
        ],
      },
      {
        id: 'devices',
        heading: '2. Emerging Non-Volatile Memory Synapses',
        paragraphs: [
          'We contrast filamentary oxide RRAM, conductive-bridge cells, and HfO2-based ferroelectric transistors across endurance, retention, and conductance linearity.',
        ],
      },
      {
        id: 'architectures',
        heading: '3. Variation-Aware Training & Mixed-Signal Peripherals',
        paragraphs: [
          'ADC peripheral overhead often consumes >60% of crossbar tile area; spike-domain time-to-first-spike encoding reduces converter complexity by 4x.',
        ],
      },
    ],
    figures: [
      {
        id: 'fig-01',
        number: 'Figure 1',
        caption:
          'Crossbar tile architecture pairing event-camera spikes with analog in-memory accumulate.',
        altText:
          'Architecture diagram of event sensor feeding resistive crossbar array and spike decoder.',
        diagramType: 'architecture',
      },
    ],
    tables: [
      {
        id: 'tbl-01',
        number: 'Table 1',
        caption:
          'Device technology trade-offs for neuromorphic inference tiles (Literature Synthesis).',
        headers: [
          'Synapse Device',
          'Write Endurance',
          'Conductance Levels',
          'Tile Energy Efficiency',
        ],
        rows: [
          ['SRAM Digital Bitcell', '>10^15', 'Exact binary', 'Baseline (volatile)'],
          ['Oxide RRAM', '10^6–10^8', '16–32 noisy', 'High (non-volatile)'],
          ['Ferroelectric FET', '10^9–10^11', '32–64', 'Very High (low write current)'],
        ],
      },
    ],
    supplementary: [
      {
        id: 'sup-01',
        title: 'Crossbar Tile Area & Energy Scaling Summary',
        format: 'CSV',
        sizeLabel: '260 KB (Demo)',
        description: 'Comparative summary of published neuromorphic prototype metrics.',
      },
    ],
    references: [
      'Morimoto, K. (2024). Peripheral ADC overhead reduction in analog neural tiles. Electronics, Photonics & Microsystem Letters (Demo), 5(3), 55–63.',
      'Al-Mansoor, N. (2025). Event-driven tactile spike encoding for prosthetic hands. Journal of Advanced Robotics and Mechatronics (Demo), 13(2), 92–106.',
      'Laurent, M. (2024). Hafnium-zirconium oxide thin films for ferroelectric gates. Bulletin of Materials and Chemical Engineering (Demo), 9(3), 144–158.',
      'Linwood, C. (2024). Hardware-aware noise injection during spiking network training. Computational Intelligence & Autonomous Systems (Demo), 7(4), 190–205.',
    ],
    metrics: {
      views: 2420,
      downloads: 860,
      citations: 20,
      altmetricScore: 28,
      isSimulated: true,
      label: 'Simulated Editorial Metric (Demo)',
    },
  },
  {
    id: 'art-19',
    slug: 'perspective-shared-autonomy-ergonomics-cooperative-assembly',
    title:
      'Perspective: Designing Shared-Autonomy Interfaces That Preserve Operator Agency in Manufacturing',
    articleType: 'Perspective',
    journalSlug: 'journal-advanced-robotics-mechatronics',
    journalTitle: 'Journal of Advanced Robotics and Mechatronics',
    volume: 13,
    issue: 4,
    pages: '240–254',
    year: 2025,
    publishedDate: '2025-11-06',
    subjectSlugs: ['robotics', 'social-sciences', 'business-and-management'],
    accessModel: 'Hybrid OA',
    license: 'CC BY 4.0',
    sampleDoi: '10.0000/demo.xilvora.2025.219',
    authors: [
      {
        authorSlug: 'dr-oliver-hartmann',
        name: 'Dr. Oliver Hartmann',
        affiliation: 'Vespera Center for Robotics & Automation (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0016 (Demo)',
        isCorresponding: true,
      },
      {
        authorSlug: 'dr-nadia-al-mansoor',
        name: 'Dr. Nadia Al-Mansoor',
        affiliation: 'Vespera Center for Robotics & Automation (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0003 (Demo)',
      },
    ],
    abstract:
      'Industrial cobot deployments frequently treat human operators as passive error-recovery handlers, eroding situational awareness and increasing musculoskeletal strain during repetitive handoffs. This perspective outlines an ergonomic shared-autonomy design framework centered on predictable motion legibility, operator-paced cadence, and transparent authority handover.',
    keywords: [
      'Perspective',
      'Shared Autonomy',
      'Human-Robot Interaction',
      'Industrial Ergonomics',
    ],
    history: {
      received: '2025-06-11',
      revised: '2025-09-04',
      accepted: '2025-10-12',
      published: '2025-11-06',
    },
    sections: [
      {
        id: 'agency',
        heading: '1. The Automation Irony in Cooperative Cells',
        paragraphs: [
          'When robotic cells automate easy cycle segments while leaving irregular wire-harnessing or inspection tasks to humans, cognitive load concentrates rather than declines.',
        ],
      },
      {
        id: 'principles',
        heading: '2. Three Shared-Autonomy Design Principles',
        paragraphs: [
          'First, trajectory legibility cues must communicate intended reach envelopes before physical motion begins. Second, impedance compliance should yield smoothly to operator nudges. Third, productivity metrics must weight ergonomic strain alongside cycle time.',
        ],
      },
      {
        id: 'adoption',
        heading: '3. Co-Design with Shop-Floor Technicians',
        paragraphs: [
          'Early participatory prototyping with technicians improves cell acceptance and reduces unplanned safety stops.',
        ],
      },
    ],
    figures: [
      {
        id: 'fig-01',
        number: 'Figure 1',
        caption:
          'Authority-sharing spectrum across manual, assistive, and supervisory cobot modes.',
        altText: 'Matrix mapping operator agency against robotic task autonomy levels.',
        diagramType: 'matrix',
      },
    ],
    tables: [
      {
        id: 'tbl-01',
        number: 'Table 1',
        caption: 'Ergonomic and operational evaluation metrics for cooperative cells.',
        headers: ['Metric Domain', 'Conventional Cell Focus', 'Human-Centered Shared Autonomy'],
        rows: [
          ['Pacing Control', 'Fixed robot takt clock', 'Operator-adaptive cadence'],
          ['Trajectory Cueing', 'Minimal / warning buzzer', 'Intent-legible arc + light strip'],
          ['Error Recovery', 'Full cell halt & reset', 'Local compliant guidance'],
        ],
      },
    ],
    supplementary: [
      {
        id: 'sup-01',
        title: 'Cooperative Workstation Ergonomic Assessment Checklist',
        format: 'PDF',
        sizeLabel: '310 KB (Demo)',
        description: 'Structured observation protocol for industrial engineering teams.',
      },
    ],
    references: [
      'Hartmann, O. (2024). Operator workload in mixed-initiative assembly lines. Journal of Advanced Robotics and Mechatronics (Demo), 12(3), 140–155.',
      'Al-Mansoor, N. (2025). Legible motion planning for physical human-robot teaming. Computational Intelligence & Autonomous Systems (Demo), 8(1), 33–48.',
      'Kauffman, D. (2025). Workforce skill retention in automated manufacturing plants. Management Science & Digital Governance (Demo), 10(2), 88–104.',
      'Vasquez, H. (2024). Participatory workplace technology governance. Social Policy, Ethics & Technological Change (Demo), 6(3), 75–89.',
    ],
    metrics: {
      views: 1690,
      downloads: 520,
      citations: 11,
      altmetricScore: 25,
      isSimulated: true,
      label: 'Simulated Editorial Metric (Demo)',
    },
  },
  {
    id: 'art-20',
    slug: 'short-comm-microfluidic-paper-assays-point-of-care-triage',
    title: 'Multiplexed Paper-Based Microfluidic Assays for Rapid Point-of-Care Fever Triage',
    articleType: 'Short Communication',
    journalSlug: 'health-informatics-clinical-medicine',
    journalTitle: 'Health Informatics & Clinical Medicine Review',
    volume: 6,
    issue: 4,
    pages: '201–209',
    year: 2024,
    publishedDate: '2024-11-22',
    subjectSlugs: ['medical-and-health-sciences', 'chemistry'],
    accessModel: 'Open Access',
    license: 'CC BY 4.0',
    sampleDoi: '10.0000/demo.xilvora.2024.320',
    authors: [
      {
        authorSlug: 'dr-farah-khoury',
        name: 'Dr. Farah Khoury',
        affiliation: 'Cedarwood Medical Research Center (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0015 (Demo)',
        isCorresponding: true,
      },
      {
        authorSlug: 'dr-amara-osei',
        name: 'Dr. Amara Osei',
        affiliation: 'Cedarwood Medical Research Center (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0005 (Demo)',
      },
    ],
    abstract:
      'Differentiating bacterial from viral febrile illness in decentralized clinics remains constrained by cold-chain reagent requirements. We report a wax-patterned cellulose microfluidic strip paired with smartphone-calibrated colorimetric readout that completes three biomarker panels in 12 minutes without external pumps.',
    keywords: [
      'Microfluidics',
      'Point-of-Care Diagnostics',
      'Colorimetric Assay',
      'Short Communication',
    ],
    history: {
      received: '2024-07-15',
      revised: '2024-09-12',
      accepted: '2024-10-21',
      published: '2024-11-22',
    },
    sections: [
      {
        id: 'fabrication',
        heading: '1. Capillary Channel Geometry',
        paragraphs: [
          'Hydrophobic wax barriers printed onto chromatography paper route a 35 uL finger-prick plasma sample across three parallel reaction zones with timed delay valves.',
        ],
      },
      {
        id: 'validation',
        heading: '2. Analytical Sensitivity & Ambient Light Calibration',
        paragraphs: [
          'An on-strip neutral gray fiducial compensates for clinic lighting variance, achieving 94.0% analytical concordance with laboratory ELISA reference assays in simulated validation panels.',
        ],
      },
    ],
    figures: [
      {
        id: 'fig-01',
        number: 'Figure 1',
        caption:
          'Three-zone capillary flow strip layout with neutral-gray colorimetric reference pad.',
        altText:
          'Diagram of paper microfluidic channels branching from sample inlet to three test zones.',
        diagramType: 'architecture',
      },
    ],
    tables: [
      {
        id: 'tbl-01',
        number: 'Table 1',
        caption: 'Analytical concordance across 120 simulated validation samples.',
        headers: ['Target Biomarker', 'Limit of Detection (Demo)', 'Concordance vs. Reference (%)'],
        rows: [
          ['Panel Marker A', '1.5 ng/mL', '95.0%'],
          ['Panel Marker B', '0.8 ng/mL', '93.3%'],
          ['Panel Marker C', '2.2 ng/mL', '93.8%'],
        ],
      },
    ],
    supplementary: [
      {
        id: 'sup-01',
        title: 'Wax-Barrier Vector Mask & Calibration Script',
        format: 'SVG / PY',
        sizeLabel: '190 KB (Demo)',
        description: 'Open-hardware channel geometry and RGB color-normalization code.',
      },
    ],
    references: [
      'Khoury, F. (2024). Capillary delay valves in cellulose diagnostic strips. Bulletin of Materials and Chemical Engineering (Demo), 9(2), 80–91.',
      'Osei, A. (2024). Clinical workflow integration of decentralized triage tools. Health Informatics & Clinical Medicine Review (Demo), 6(2), 65–78.',
      'Laurent, M. (2023). Nanoparticle conjugate stability without refrigeration. Kestrel Materials Reports (Demo), 10.0000/demo.xilvora.2023.140.',
    ],
    metrics: {
      views: 2110,
      downloads: 830,
      citations: 15,
      altmetricScore: 30,
      isSimulated: true,
      label: 'Simulated Editorial Metric (Demo)',
    },
    specialIssueSlug: 'equitable-clinical-decision-support',
  },
  {
    id: 'art-21',
    slug: 'review-acoustic-biodiversity-sensing-urban-wetlands',
    title:
      'Passive Acoustic Monitoring for Urban Wetland Biodiversity Assessment: A Methodological Review',
    articleType: 'Review Article',
    journalSlug: 'frontiers-environmental-earth-systems',
    journalTitle: 'Frontiers in Environmental & Earth Systems',
    volume: 9,
    issue: 3,
    pages: '175–199',
    year: 2024,
    publishedDate: '2024-09-17',
    subjectSlugs: ['environmental-science', 'data-science'],
    accessModel: 'Open Access',
    license: 'CC BY 4.0',
    sampleDoi: '10.0000/demo.xilvora.2024.321',
    authors: [
      {
        authorSlug: 'prof-tomas-valverde',
        name: 'Prof. Tomas Valverde',
        affiliation: 'Solstice Institute for Earth Systems (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0006 (Demo)',
        isCorresponding: true,
      },
      {
        authorSlug: 'dr-mei-ling-choy',
        name: 'Dr. Mei-Ling Choy',
        affiliation: 'Meridian Valley University (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0011 (Demo)',
      },
    ],
    abstract:
      'Constructed urban wetlands serve dual flood-retention and ecological-corridor functions, yet anthropogenic traffic noise confounds automated bioacoustic species classifiers. We review sensor-array placement protocols, domain-adaptation spectrogram classifiers, and acoustic index calibration across 52 restoration monitoring programs.',
    keywords: ['Bioacoustics', 'Urban Ecology', 'Review Article', 'Biodiversity Monitoring'],
    history: {
      received: '2024-03-18',
      revised: '2024-06-29',
      accepted: '2024-08-15',
      published: '2024-09-17',
    },
    sections: [
      {
        id: 'overview',
        heading: '1. Acoustic Ecology in Fragmented Landscapes',
        paragraphs: [
          'Continuous solar-powered audio recorders capture nocturnal amphibian and migratory avian choruses inaccessible to daytime point-count surveys.',
        ],
      },
      {
        id: 'denoising',
        heading: '2. Anthropogenic Noise Masking & Classifier Calibration',
        paragraphs: [
          'Low-frequency road-traffic masking below 1.2 kHz systematically biases broad-band acoustic complexity indices unless compensated with site-matched background baselines.',
        ],
      },
      {
        id: 'standards',
        heading: '3. Open Metadata & Community Verification',
        paragraphs: [
          'Publishing standardized spectrogram validation clips enables multi-city biodiversity synthesis across restoration projects.',
        ],
      },
    ],
    figures: [
      {
        id: 'fig-01',
        number: 'Figure 1',
        caption:
          'Frequency partitioning of traffic noise vs. target wetland amphibian and avian calls.',
        altText: 'Chart showing spectral overlap across 0.2 to 8 kHz bands.',
        diagramType: 'chart',
      },
    ],
    tables: [
      {
        id: 'tbl-01',
        number: 'Table 1',
        caption: 'Recommended sampling schedules by restoration monitoring objective.',
        headers: ['Target Taxa', 'Duty Cycle', 'Sample Rate', 'Calibration Control'],
        rows: [
          [
            'Nocturnal Amphibians',
            '1 min / 10 min dusk–dawn',
            '48 kHz',
            'Road-distance paired mic',
          ],
          ['Dawn Avian Chorus', 'Continuous 05:00–09:00', '48 kHz', 'Human-verified 5% audit'],
        ],
      },
    ],
    supplementary: [
      {
        id: 'sup-01',
        title: 'Bioacoustic Deployment Metadata Schema',
        format: 'JSON',
        sizeLabel: '75 KB (Demo)',
        description: 'Standardized field site and microphone gain metadata template.',
      },
    ],
    references: [
      'Valverde, T. (2023). Acoustic indicators of riparian corridor connectivity. Frontiers in Environmental & Earth Systems (Demo), 8(2), 90–109.',
      'Choy, M.-L. (2024). Domain-adaptive calibration for environmental audio classifiers. Data Science & Statistical Computing Quarterly (Demo), 10(1), 66–84.',
      'Vasquez, H. (2024). Community citizen-science verification in urban parks. Social Policy, Ethics & Technological Change (Demo), 6(2), 110–125.',
    ],
    metrics: {
      views: 2040,
      downloads: 790,
      citations: 16,
      altmetricScore: 26,
      isSimulated: true,
      label: 'Simulated Editorial Metric (Demo)',
    },
  },
  {
    id: 'art-22',
    slug: 'editorial-open-metadata-standards-scholarly-stewardship',
    title: 'Editorial: Open Bibliographic Metadata and Sustainable Knowledge Infrastructure',
    articleType: 'Editorial',
    journalSlug: 'management-science-digital-governance',
    journalTitle: 'Management Science & Digital Governance',
    volume: 12,
    issue: 1,
    pages: '1–6',
    year: 2026,
    publishedDate: '2026-01-09',
    subjectSlugs: ['business-and-management', 'social-sciences', 'data-science'],
    accessModel: 'Open Access',
    license: 'CC BY 4.0',
    sampleDoi: '10.0000/demo.xilvora.2026.122',
    authors: [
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
    abstract:
      'Transparent research assessment depends on open, machine-readable bibliographic metadata, persistent author identifiers, and library-interoperable holdings feeds. This editorial introduces Xilvora Ink’s demonstration commitment to open citation metadata, clear funding provenance, and zero-lock-in institutional archiving.',
    keywords: ['Editorial', 'Open Metadata', 'Scholarly Publishing', 'Library Infrastructure'],
    history: {
      received: '2025-12-08',
      revised: '2025-12-22',
      accepted: '2025-12-30',
      published: '2026-01-09',
    },
    sections: [
      {
        id: 'stewardship',
        heading: '1. Metadata as Public Research Infrastructure',
        paragraphs: [
          'When citation graphs and holdings records remain locked behind proprietary paywalls, university libraries and science-policy analysts lose visibility into regional research collaboration.',
        ],
      },
      {
        id: 'standards',
        heading: '2. Interoperable Exports for Libraries & Authors',
        paragraphs: [
          'Our demonstration platform models clean BibTeX/RIS export alongside sample MARC21 and KBART institutional feeds so librarians and researchers can inspect open interoperability workflows firsthand.',
        ],
      },
    ],
    figures: [
      {
        id: 'fig-01',
        number: 'Figure 1',
        caption:
          'Open bibliographic metadata flow connecting manuscripts, persistent demo identifiers, and library catalogs.',
        altText: 'Network diagram connecting articles, sample DOIs, ORCIDs, and library feeds.',
        diagramType: 'network',
      },
    ],
    tables: [
      {
        id: 'tbl-01',
        number: 'Table 1',
        caption: 'Core metadata interoperability formats modeled in the Xilvora Ink prototype.',
        headers: ['Metadata Layer', 'Prototype Format', 'Primary Consumer'],
        rows: [
          ['Citation Export', 'APA / MLA / Chicago / IEEE / BibTeX / RIS', 'Researchers & Authors'],
          ['Library Holdings', 'Sample MARC21 / KBART TSV', 'Academic Librarians'],
          ['Author Identity', 'Sample ORCID (Demo Format)', 'Editorial & Discovery'],
        ],
      },
    ],
    supplementary: [
      {
        id: 'sup-01',
        title: 'Xilvora Ink Demonstration Metadata Charter',
        format: 'PDF',
        sizeLabel: '160 KB (Demo)',
        description: 'Summary of identifier integrity and zero-fabrication commitments.',
      },
    ],
    references: [
      'Kauffman, D. (2025). Institutional economics of open-metadata repositories. Management Science & Digital Governance (Demo), 11(4), 250–266.',
      'Vasquez, H. (2025). Public-interest governance for scholarly discovery platforms. Social Policy, Ethics & Technological Change (Demo), 7(3), 180–194.',
    ],
    metrics: {
      views: 1470,
      downloads: 495,
      citations: 7,
      altmetricScore: 18,
      isSimulated: true,
      label: 'Simulated Editorial Metric (Demo)',
    },
    specialIssueSlug: 'decarbonized-supply-chains-governance',
  },
];
