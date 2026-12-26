import type { ConferenceProceedings } from '../types/publishing';

export const PROCEEDINGS: ConferenceProceedings[] = [
  {
    id: 'proc-01',
    slug: 'icai-audit-2026-zurich',
    title: 'Proceedings of the 4th International Conference on AI Auditing & Mechanistic Verification',
    acronym: 'ICAI-Audit 2026',
    conferenceName: 'International Conference on AI Auditing & Mechanistic Verification',
    location: 'Zurich, Switzerland',
    dates: '14–17 April 2026',
    year: 2026,
    subjectSlugs: ['artificial-intelligence', 'computer-science', 'data-science'],
    accessModel: 'Open Access',
    sampleIsbn: '978-0-000-20001-1 (Demo)',
    sampleDoi: '10.0000/demo.xilvora.2026.701',
    editors: [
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
    overview:
      'Collects peer-reviewed full conference papers and artifact-evaluated benchmarks presented at ICAI-Audit 2026 in Zurich, examining sparse dictionary diagnostics, conformal evaluation under shift, and civic model contestability.',
    papers: [
      {
        id: 'icai-01',
        title: 'Top-k Dictionary Stability Across Multimodal Checkpoint Epochs',
        authors: [
          {
            authorSlug: 'dr-clara-linwood',
            name: 'Dr. Clara Linwood',
            affiliation: 'Northbridge Institute of Technology (Demonstration Affiliation)',
            orcidDemo: '0000-0000-0000-0001 (Demo)',
          },
        ],
        pages: '1–14',
        sampleDoi: '10.0000/demo.xilvora.2026.7011',
        abstract:
          'Measures feature-alignment consistency of sparse autoencoders trained across intermediate pre-training checkpoints.',
        track: 'Mechanistic Interpretability',
      },
      {
        id: 'icai-02',
        title: 'Conformal Selective Abstention for Out-of-Distribution Vision-Language Queries',
        authors: [
          {
            authorSlug: 'dr-mei-ling-choy',
            name: 'Dr. Mei-Ling Choy',
            affiliation: 'Meridian Valley University (Demonstration Affiliation)',
            orcidDemo: '0000-0000-0000-0011 (Demo)',
          },
        ],
        pages: '15–28',
        sampleDoi: '10.0000/demo.xilvora.2026.7012',
        abstract:
          'Derives distribution-free abstention thresholds that bound hallucination rates on perturbed chart and document inputs.',
        track: 'Uncertainty & Calibration',
      },
      {
        id: 'icai-03',
        title: 'Civic Appeal Logs as Ground-Truth Probes for Municipal Screening Models',
        authors: [
          {
            authorSlug: 'dr-helena-vasquez',
            name: 'Dr. Helena Vasquez',
            affiliation: 'Alderbrook School of Economics & Policy (Demonstration Affiliation)',
            orcidDemo: '0000-0000-0000-0009 (Demo)',
          },
        ],
        pages: '29–42',
        sampleDoi: '10.0000/demo.xilvora.2026.7013',
        abstract:
          'Demonstrates how structured caseworker appeal records uncover subgroup boundary defects missed by synthetic fairness suites.',
        track: 'Socio-Technical Governance',
      },
      {
        id: 'icai-04',
        title: 'Reproducible Artifact Packaging for Multi-Seed Evaluation Harnesses',
        authors: [
          {
            authorSlug: 'prof-henrik-lindstrom',
            name: 'Prof. Henrik Lindstrom',
            affiliation: 'Meridian Valley University (Demonstration Affiliation)',
            orcidDemo: '0000-0000-0000-0002 (Demo)',
          },
        ],
        pages: '43–55',
        sampleDoi: '10.0000/demo.xilvora.2026.7014',
        abstract:
          'Proposes deterministic container manifests and seed-variance reporting schemas for conference benchmark tracks.',
        track: 'Evaluation Infrastructure',
      },
    ],
  },
  {
    id: 'proc-02',
    slug: 'symp-edge-consensus-2025-edinburgh',
    title: 'Proceedings of the Symposium on Resilient Edge Systems & Distributed Security',
    acronym: 'SERDS 2025',
    conferenceName: 'Symposium on Resilient Edge Systems & Distributed Security',
    location: 'Edinburgh, United Kingdom',
    dates: '18–20 November 2025',
    year: 2025,
    subjectSlugs: ['computer-science', 'information-technology', 'electronics'],
    accessModel: 'Open Access',
    sampleIsbn: '978-0-000-20002-8 (Demo)',
    sampleDoi: '10.0000/demo.xilvora.2025.702',
    editors: [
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
    overview:
      'Archival proceedings of SERDS 2025 held in Edinburgh, covering deterministic edge consensus, eBPF kernel observability, hardware attestation, and post-quantum substation networking.',
    papers: [
      {
        id: 'serds-01',
        title: 'Witness Pre-Voting Under Asymmetric Satellite Backhaul Jitter',
        authors: [
          {
            authorSlug: 'prof-henrik-lindstrom',
            name: 'Prof. Henrik Lindstrom',
            affiliation: 'Meridian Valley University (Demonstration Affiliation)',
            orcidDemo: '0000-0000-0000-0002 (Demo)',
          },
        ],
        pages: '1–12',
        sampleDoi: '10.0000/demo.xilvora.2025.7021',
        abstract:
          'Evaluates monotonic quorum leases across emulated high-jitter LEO satellite relays.',
        track: 'Distributed Consensus',
      },
      {
        id: 'serds-02',
        title: 'Zero-Copy Ring Buffers for Continuous eBPF Namespace Auditing',
        authors: [
          {
            authorSlug: 'dr-samuel-brennan',
            name: 'Dr. Samuel Brennan',
            affiliation: 'Northbridge Institute of Technology (Demonstration Affiliation)',
            orcidDemo: '0000-0000-0000-0014 (Demo)',
          },
        ],
        pages: '13–24',
        sampleDoi: '10.0000/demo.xilvora.2025.7022',
        abstract:
          'Measures verifier-safe per-CPU map aggregation under 120k RPS microservice loads.',
        track: 'Systems Security',
      },
      {
        id: 'serds-03',
        title: 'Hardware Root-of-Trust Attestation in Legacy Utility Gateways',
        authors: [
          {
            authorSlug: 'dr-samuel-brennan',
            name: 'Dr. Samuel Brennan',
            affiliation: 'Northbridge Institute of Technology (Demonstration Affiliation)',
            orcidDemo: '0000-0000-0000-0014 (Demo)',
          },
        ],
        pages: '25–37',
        sampleDoi: '10.0000/demo.xilvora.2025.7023',
        abstract:
          'Documents dual-stack hybrid ML-KEM certificate proxies on memory-constrained substations.',
        track: 'Critical Infrastructure',
      },
      {
        id: 'serds-04',
        title: 'Low-Latency Optical Sync Over Co-Packaged Edge Switches',
        authors: [
          {
            authorSlug: 'prof-kenji-morimoto',
            name: 'Prof. Kenji Morimoto',
            affiliation: 'Aurelia Polytechnic University (Demonstration Affiliation)',
            orcidDemo: '0000-0000-0000-0004 (Demo)',
          },
        ],
        pages: '38–49',
        sampleDoi: '10.0000/demo.xilvora.2025.7024',
        abstract:
          'Demonstrates sub-nanosecond hardware clock distribution across rack-scale optical links.',
        track: 'Edge Hardware',
      },
    ],
  },
  {
    id: 'proc-03',
    slug: 'icrtm-robotics-tokyo-2025',
    title: 'Proceedings of the International Conference on Compliant Robotics & Tactile Intelligence',
    acronym: 'ICRTI 2025',
    conferenceName: 'International Conference on Compliant Robotics & Tactile Intelligence',
    location: 'Tokyo, Japan',
    dates: '9–12 September 2025',
    year: 2025,
    subjectSlugs: ['robotics', 'engineering', 'electronics'],
    accessModel: 'Hybrid OA',
    sampleIsbn: '978-0-000-20003-5 (Demo)',
    sampleDoi: '10.0000/demo.xilvora.2025.703',
    editors: [
      {
        authorSlug: 'dr-nadia-al-mansoor',
        name: 'Dr. Nadia Al-Mansoor',
        affiliation: 'Vespera Center for Robotics & Automation (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0003 (Demo)',
        isCorresponding: true,
      },
      {
        authorSlug: 'prof-kenji-morimoto',
        name: 'Prof. Kenji Morimoto',
        affiliation: 'Aurelia Polytechnic University (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0004 (Demo)',
      },
    ],
    overview:
      'Presents hardware prototypes, control algorithms, and human-factors evaluations from ICRTI 2025 in Tokyo, advancing safe physical interaction in surgical, laboratory, and manufacturing robotics.',
    papers: [
      {
        id: 'icrti-01',
        title: 'Dual-Durometer Silicone Tactile Skins for Hydrogel Tissue Manipulation',
        authors: [
          {
            authorSlug: 'dr-nadia-al-mansoor',
            name: 'Dr. Nadia Al-Mansoor',
            affiliation: 'Vespera Center for Robotics & Automation (Demonstration Affiliation)',
            orcidDemo: '0000-0000-0000-0003 (Demo)',
          },
        ],
        pages: '1–13',
        sampleDoi: '10.0000/demo.xilvora.2025.7031',
        abstract:
          'Demonstrates 0.04 N normal-force resolution and closed-loop slip arrest on wet phantom substrates.',
        track: 'Tactile Sensing',
      },
      {
        id: 'icrti-02',
        title: 'Event-Camera Spike Fusion for High-Speed Compliant Grasping',
        authors: [
          {
            authorSlug: 'prof-kenji-morimoto',
            name: 'Prof. Kenji Morimoto',
            affiliation: 'Aurelia Polytechnic University (Demonstration Affiliation)',
            orcidDemo: '0000-0000-0000-0004 (Demo)',
          },
        ],
        pages: '14–26',
        sampleDoi: '10.0000/demo.xilvora.2025.7032',
        abstract:
          'Pairs neuromorphic crossbar inference tiles with millisecond-latency finger impedance modulation.',
        track: 'Neuromorphic Control',
      },
      {
        id: 'icrti-03',
        title: 'Operator-Adaptive Pacing in Cooperative Cable-Harness Assembly',
        authors: [
          {
            authorSlug: 'dr-oliver-hartmann',
            name: 'Dr. Oliver Hartmann',
            affiliation: 'Vespera Center for Robotics & Automation (Demonstration Affiliation)',
            orcidDemo: '0000-0000-0000-0016 (Demo)',
          },
        ],
        pages: '27–39',
        sampleDoi: '10.0000/demo.xilvora.2025.7033',
        abstract:
          'Reports shop-floor ergonomic strain reductions using intent-legible robotic approach arcs.',
        track: 'Human-Robot Teaming',
      },
      {
        id: 'icrti-04',
        title: 'Compliant Metamaterial Fingertips Printed via Multi-Material Stereolithography',
        authors: [
          {
            authorSlug: 'prof-beatrice-conti',
            name: 'Prof. Beatrice Conti',
            affiliation: 'Aurelia Polytechnic University (Demonstration Affiliation)',
            orcidDemo: '0000-0000-0000-0013 (Demo)',
          },
        ],
        pages: '40–52',
        sampleDoi: '10.0000/demo.xilvora.2025.7034',
        abstract:
          'Characterizes cyclic fatigue life of curved multistable lattice pads under 10,000 grasp cycles.',
        track: 'Soft Materials',
      },
    ],
  },
  {
    id: 'proc-04',
    slug: 'quant-math-phys-boston-2025',
    title: 'Proceedings of the Workshop on Quantum Error Correction & Geometric Numerics',
    acronym: 'WQGN 2025',
    conferenceName: 'Workshop on Quantum Error Correction & Geometric Numerics',
    location: 'Boston, MA, USA',
    dates: '4–6 June 2025',
    year: 2025,
    subjectSlugs: ['physics', 'mathematics', 'computer-science'],
    accessModel: 'Subscription',
    sampleIsbn: '978-0-000-20004-2 (Demo)',
    sampleDoi: '10.0000/demo.xilvora.2025.704',
    editors: [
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
    overview:
      'Documents technical contributions from WQGN 2025 in Boston, connecting homological qLDPC stabilizer codes, real-time syndrome decoding, and multisymplectic PDE discretization.',
    papers: [
      {
        id: 'wqgn-01',
        title: 'Balanced-Product qLDPC Codes with Low-Degree Bilayer Routing',
        authors: [
          {
            authorSlug: 'dr-lukas-novak',
            name: 'Dr. Lukas Novak',
            affiliation: 'Kestrel Quantum & Photonics Lab (Demonstration Affiliation)',
            orcidDemo: '0000-0000-0000-0012 (Demo)',
          },
        ],
        pages: '1–15',
        sampleDoi: '10.0000/demo.xilvora.2025.7041',
        abstract:
          'Presents weight-6 stabilizer layouts compatible with modular superconducting coupler planes.',
        track: 'Quantum Coding',
      },
      {
        id: 'wqgn-02',
        title: 'Variational Mortar Projections for Coupled Nonlinear Soliton Fields',
        authors: [
          {
            authorSlug: 'prof-arjun-deshmukh',
            name: 'Prof. Arjun Deshmukh',
            affiliation: 'Northbridge Institute of Technology (Demonstration Affiliation)',
            orcidDemo: '0000-0000-0000-0008 (Demo)',
          },
        ],
        pages: '16–30',
        sampleDoi: '10.0000/demo.xilvora.2025.7042',
        abstract:
          'Establishes exact discrete momentum conservation across adaptive refinement interfaces.',
        track: 'Geometric Numerics',
      },
      {
        id: 'wqgn-03',
        title: 'Cryogenic Barium-Titanate Ring Modulators for Qubit Syndrome Readout',
        authors: [
          {
            authorSlug: 'prof-kenji-morimoto',
            name: 'Prof. Kenji Morimoto',
            affiliation: 'Aurelia Polytechnic University (Demonstration Affiliation)',
            orcidDemo: '0000-0000-0000-0004 (Demo)',
          },
        ],
        pages: '31–42',
        sampleDoi: '10.0000/demo.xilvora.2025.7043',
        abstract:
          'Reports 4.2 K modulation efficiency and thermal dissipation budgets for multiplexed optical links.',
        track: 'Quantum Hardware',
      },
      {
        id: 'wqgn-04',
        title: 'Tensor-Network Contraction Bounds for Open Quantum Master Equations',
        authors: [
          {
            authorSlug: 'dr-lukas-novak',
            name: 'Dr. Lukas Novak',
            affiliation: 'Kestrel Quantum & Photonics Lab (Demonstration Affiliation)',
            orcidDemo: '0000-0000-0000-0012 (Demo)',
          },
        ],
        pages: '43–57',
        sampleDoi: '10.0000/demo.xilvora.2025.7044',
        abstract:
          'Analyzes bond-dimension truncation error under non-Markovian bath coupling.',
        track: 'Quantum Simulation',
      },
    ],
  },
  {
    id: 'proc-05',
    slug: 'clim-hydro-singapore-2025',
    title: 'Proceedings of the Asia-Pacific Conference on Climate Adaptation, Hydrology & Circular Materials',
    acronym: 'APCHM 2025',
    conferenceName: 'Asia-Pacific Conference on Climate Adaptation, Hydrology & Circular Materials',
    location: 'Singapore',
    dates: '12–15 August 2025',
    year: 2025,
    subjectSlugs: ['environmental-science', 'materials-science', 'chemistry', 'engineering'],
    accessModel: 'Open Access',
    sampleIsbn: '978-0-000-20005-9 (Demo)',
    sampleDoi: '10.0000/demo.xilvora.2025.705',
    editors: [
      {
        authorSlug: 'prof-tomas-valverde',
        name: 'Prof. Tomas Valverde',
        affiliation: 'Solstice Institute for Earth Systems (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0006 (Demo)',
        isCorresponding: true,
      },
      {
        authorSlug: 'dr-mireille-laurent',
        name: 'Dr. Mireille Laurent',
        affiliation: 'Kestrel Quantum & Photonics Lab (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0007 (Demo)',
      },
    ],
    overview:
      'Brings together environmental hydrologists, materials chemists, and urban infrastructure engineers from APCHM 2025 in Singapore to advance watershed sensing, permeable cooling pavements, and green electrocatalysis.',
    papers: [
      {
        id: 'apchm-01',
        title: 'Multi-Year InSAR Aquifer Compaction Inversion in Semi-Arid Deltas',
        authors: [
          {
            authorSlug: 'prof-tomas-valverde',
            name: 'Prof. Tomas Valverde',
            affiliation: 'Solstice Institute for Earth Systems (Demonstration Affiliation)',
            orcidDemo: '0000-0000-0000-0006 (Demo)',
          },
        ],
        pages: '1–16',
        sampleDoi: '10.0000/demo.xilvora.2025.7051',
        abstract:
          'Separates reversible seasonal poroelasticity from irreversible clay compaction using Bayesian state-space filtering.',
        track: 'Watershed Hydrology',
      },
      {
        id: 'apchm-02',
        title: 'Nitrogen-Doped Porous Carbon Membranes Under High-Current CO2 Electrolysis',
        authors: [
          {
            authorSlug: 'dr-mireille-laurent',
            name: 'Dr. Mireille Laurent',
            affiliation: 'Kestrel Quantum & Photonics Lab (Demonstration Affiliation)',
            orcidDemo: '0000-0000-0000-0007 (Demo)',
          },
        ],
        pages: '17–30',
        sampleDoi: '10.0000/demo.xilvora.2025.7052',
        abstract:
          'Identifies pyridinic proton-relay mechanisms sustaining >92% CO selectivity over 120 hours.',
        track: 'Green Catalysis',
      },
      {
        id: 'apchm-03',
        title: 'Evaporative Cooling Performance of Low-Carbon Geopolymer Permeable Pavements',
        authors: [
          {
            authorSlug: 'prof-beatrice-conti',
            name: 'Prof. Beatrice Conti',
            affiliation: 'Aurelia Polytechnic University (Demonstration Affiliation)',
            orcidDemo: '0000-0000-0000-0013 (Demo)',
          },
        ],
        pages: '31–44',
        sampleDoi: '10.0000/demo.xilvora.2025.7053',
        abstract:
          'Quantifies midday surface temperature reductions of 6.8 °C across urban test plots.',
        track: 'Urban Infrastructure',
      },
      {
        id: 'apchm-04',
        title: 'Conformal Flood-Stage Bounds Under Nonstationary Monsoon Regimes',
        authors: [
          {
            authorSlug: 'dr-mei-ling-choy',
            name: 'Dr. Mei-Ling Choy',
            affiliation: 'Meridian Valley University (Demonstration Affiliation)',
            orcidDemo: '0000-0000-0000-0011 (Demo)',
          },
        ],
        pages: '45–58',
        sampleDoi: '10.0000/demo.xilvora.2025.7054',
        abstract:
          'Applies exponentially weighted conformal trackers to real-time river gauge telemetry.',
        track: 'Environmental Data Science',
      },
    ],
  },
  {
    id: 'proc-06',
    slug: 'health-policy-toronto-2024',
    title: 'Proceedings of the International Forum on Clinical Informatics & Equitable Governance',
    acronym: 'IFCIEG 2024',
    conferenceName: 'International Forum on Clinical Informatics & Equitable Governance',
    location: 'Toronto, Canada',
    dates: '21–24 October 2024',
    year: 2024,
    subjectSlugs: ['medical-and-health-sciences', 'social-sciences', 'business-and-management'],
    accessModel: 'Open Access',
    sampleIsbn: '978-0-000-20006-6 (Demo)',
    sampleDoi: '10.0000/demo.xilvora.2024.706',
    editors: [
      {
        authorSlug: 'dr-amara-osei',
        name: 'Dr. Amara Osei',
        affiliation: 'Cedarwood Medical Research Center (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0005 (Demo)',
        isCorresponding: true,
      },
      {
        authorSlug: 'prof-daniel-kauffman',
        name: 'Prof. Daniel Kauffman',
        affiliation: 'Alderbrook School of Economics & Policy (Demonstration Affiliation)',
        orcidDemo: '0000-0000-0000-0010 (Demo)',
      },
    ],
    overview:
      'Contains peer-reviewed papers from IFCIEG 2024 in Toronto, addressing equitable clinical risk calibration, point-of-care microfluidic diagnostics, and resilient healthcare supply chains.',
    papers: [
      {
        id: 'ifcieg-01',
        title: 'Multi-Site Subgroup Calibration Auditing in Outpatient Triage Models',
        authors: [
          {
            authorSlug: 'dr-amara-osei',
            name: 'Dr. Amara Osei',
            affiliation: 'Cedarwood Medical Research Center (Demonstration Affiliation)',
            orcidDemo: '0000-0000-0000-0005 (Demo)',
          },
        ],
        pages: '1–15',
        sampleDoi: '10.0000/demo.xilvora.2024.7061',
        abstract:
          'Demonstrates federated isotonic recalibration across six community hospital networks.',
        track: 'Clinical Calibration',
      },
      {
        id: 'ifcieg-02',
        title: 'Smartphone-Calibrated Paper Microfluidics for Rural Fever Screening',
        authors: [
          {
            authorSlug: 'dr-farah-khoury',
            name: 'Dr. Farah Khoury',
            affiliation: 'Cedarwood Medical Research Center (Demonstration Affiliation)',
            orcidDemo: '0000-0000-0000-0015 (Demo)',
          },
        ],
        pages: '16–28',
        sampleDoi: '10.0000/demo.xilvora.2024.7062',
        abstract:
          'Reports 94% analytical concordance across ambient clinic lighting conditions.',
        track: 'Point-of-Care Diagnostics',
      },
      {
        id: 'ifcieg-03',
        title: 'Procurement Contracts for Resilient Medical Cold-Chain Logistics',
        authors: [
          {
            authorSlug: 'prof-daniel-kauffman',
            name: 'Prof. Daniel Kauffman',
            affiliation: 'Alderbrook School of Economics & Policy (Demonstration Affiliation)',
            orcidDemo: '0000-0000-0000-0010 (Demo)',
          },
        ],
        pages: '29–42',
        sampleDoi: '10.0000/demo.xilvora.2024.7063',
        abstract:
          'Models dual-sourcing and buffer capacity contracts under regional transport disruptions.',
        track: 'Health Operations',
      },
      {
        id: 'ifcieg-04',
        title: 'Participatory Oversight Frameworks for Hospital Scheduling Algorithms',
        authors: [
          {
            authorSlug: 'dr-helena-vasquez',
            name: 'Dr. Helena Vasquez',
            affiliation: 'Alderbrook School of Economics & Policy (Demonstration Affiliation)',
            orcidDemo: '0000-0000-0000-0009 (Demo)',
          },
        ],
        pages: '43–55',
        sampleDoi: '10.0000/demo.xilvora.2024.7064',
        abstract:
          'Examines nurse-and-patient co-governance panels in municipal clinic scheduling.',
        track: 'Health Policy',
      },
    ],
  },
];

export function getProceedingsBySlug(slug: string): ConferenceProceedings | undefined {
  return PROCEEDINGS.find((item) => item.slug === slug);
}
