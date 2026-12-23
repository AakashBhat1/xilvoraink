import type { NewsItem } from '../types/publishing';

export const NEWS_ITEMS: NewsItem[] = [
  {
    id: 'news-01',
    slug: 'xilvora-ink-launches-open-artifact-verification-charter',
    title: 'Xilvora Ink Introduces Volume 6 Open Artifact & Transparent Review Charter',
    category: 'Editorial',
    publishedDate: '2026-04-10',
    author: 'Xilvora Ink Editorial Governance Office (Demo)',
    summary:
      'Updated editorial guidelines introduce standardized artifact manifests, opt-in transparent peer review summaries, and a dedicated negative-results track across flagship journals.',
    bodyParagraphs: [
      'Beginning with 2026 volumes, Xilvora Ink journals across artificial intelligence, distributed systems, and computational sciences are rolling out a structured Artifact Verification Charter designed to make empirical claims easier to inspect and replicate.',
      'Under this demonstration workflow, authors submit concise configuration manifests and data-availability statements alongside manuscripts. Where mutually agreed by authors and referees, anonymized peer-review synthesis notes may be published alongside the final record.',
      'In addition, our editorial boards reaffirm their commitment to welcoming rigorous null results and independent replication audits that strengthen cumulative scientific reliability.',
    ],
    relatedLinks: [
      { label: 'Read Peer Review Standards', to: '/peer-review' },
      { label: 'View Author Guidelines', to: '/authors/guidelines' },
      { label: 'Explore Editorial Board', to: '/editorial-board' },
    ],
  },
  {
    id: 'news-02',
    slug: 'expanded-diamond-and-waiver-support-for-open-access',
    title: 'Expanding Sample Waiver & Institutional Open-Access Modeling Across 15 Disciplines',
    category: 'Open Science',
    publishedDate: '2026-03-26',
    author: 'Xilvora Ink Open Research Program (Demo)',
    summary:
      'Updated demonstration APC estimator and open-access policy resources highlight zero-embargo CC BY 4.0 licensing and transparent waiver eligibility criteria.',
    bodyParagraphs: [
      'Equitable open-access publishing requires ensuring that publication models never exclude early-career scholars or under-resourced institutions from sharing peer-reviewed findings.',
      'Xilvora Ink has refreshed its interactive Sample APC & Waiver Estimator within the Author Hub and APC documentation pages, illustrating percentage-based demonstration waiver tiers and institutional agreement placeholders with zero live commercial fees.',
      'All Open Access articles and monographs in the demonstration catalog are modeled under Creative Commons Attribution (CC BY 4.0) licensing with zero embargo.',
    ],
    relatedLinks: [
      { label: 'Explore Open Access Policy', to: '/open-access' },
      { label: 'Open Sample APC Estimator', to: '/apc' },
      { label: 'Browse Open Access Articles', to: '/articles' },
    ],
  },
  {
    id: 'news-03',
    slug: 'counter-r5-and-kbart-demonstration-hub-for-librarians',
    title: 'New Librarian Hub Models COUNTER R5.1 Usage Previews and MARC21/KBART Exports',
    category: 'Platform Update',
    publishedDate: '2026-03-11',
    author: 'Xilvora Ink Library Partnerships Team (Demo)',
    summary:
      'Institutional librarians can inspect interactive acquisition models, preview simulated COUNTER R5.1 usage metrics, and generate client-side sample MARC21 and KBART holdings feeds.',
    bodyParagraphs: [
      'Academic libraries rely on clean, interoperable holdings metadata and standardized usage reporting to evaluate collection coverage and open-access participation.',
      'The new Librarian & Institutional Hub consolidates subject collection overviews, Evidence-Based Acquisition (EBA) pilot concepts, and one-click client-side demonstration downloads for MARC21 (.mrc) and KBART (.tsv) catalog feeds.',
      'All metrics and trial inquiry workflows operate strictly as frontend demonstrations without transmitting institutional data to external servers.',
    ],
    relatedLinks: [
      { label: 'Visit Librarian Hub', to: '/librarians' },
      { label: 'Browse All Journals A–Z', to: '/journals' },
      { label: 'Explore Book Series', to: '/series' },
    ],
  },
  {
    id: 'news-04',
    slug: 'special-issue-spotlight-equitable-clinical-ai-and-edge-consensus',
    title: 'Spring Special Issue Spotlight: Equitable Clinical AI & Resilient Edge Consensus',
    category: 'Community',
    publishedDate: '2026-02-24',
    author: 'Xilvora Ink Special Issues Desk (Demo)',
    summary:
      'Active thematic collections in Health Informatics and Distributed Systems are accepting manuscripts through Summer and Autumn 2026.',
    bodyParagraphs: [
      'Guest editors from Cedarwood Medical Research Center, Meridian Valley University, and Northbridge Institute of Technology (Demonstration Affiliations) have opened two high-interest thematic collections for 2026.',
      'The Equitable Clinical Decision Support special issue focuses on subgroup calibration audits and decentralized point-of-care diagnostics, while Resilient Edge Computing & Post-Quantum Distributed Consensus invites rapid communications on fault-tolerant replication and cryptographic agility.',
    ],
    relatedLinks: [
      { label: 'Browse Active Special Issues', to: '/special-issues' },
      { label: 'View Open Calls for Papers', to: '/call-for-papers' },
      { label: 'Submit a Manuscript (Demo)', to: '/submit' },
    ],
  },
  {
    id: 'news-05',
    slug: 'accessible-reading-preferences-and-dyslexia-friendly-typography',
    title: 'Platform Update: Personalized Reading Typography & Dyslexia-Friendly Spacing Mode',
    category: 'Platform Update',
    publishedDate: '2026-02-05',
    author: 'Xilvora Ink Digital Accessibility Team (Demo)',
    summary:
      'Article detail pages now include user-selectable text scaling, widened letter/line spacing, and keyboard-navigable floating outlines aligned with WCAG 2.1 AA.',
    bodyParagraphs: [
      'Long-form scholarly reading demands comfortable line lengths, high contrast, and adaptable typography. Every article detail view on Xilvora Ink now offers live text-size controls and a dyslexia-friendly spacing toggle alongside a structured Table of Contents.',
      'In addition, our semantic HTML tables, accessible native dialog modals, and keyboard-roving tabs ensure smooth navigation across desktop, tablet, and mobile viewports.',
    ],
    relatedLinks: [
      { label: 'Read Accessibility Statement', to: '/accessibility' },
      { label: 'Read a Sample Article', to: '/articles/sparse-autoencoder-auditing-multimodal-transformers' },
      { label: 'Visit Help Center', to: '/help' },
    ],
  },
  {
    id: 'news-06',
    slug: 'sustainability-commitments-and-environmental-research-collections',
    title: 'Advancing Sustainability Science: Circular Materials, Hydrology & Decarbonized Operations',
    category: 'Open Science',
    publishedDate: '2026-01-19',
    author: 'Xilvora Ink Sustainability & Heritage Desk (Demo)',
    summary:
      'Cross-disciplinary collections connect electrocatalysis, watershed InSAR monitoring, and Scope 3 supply-chain contracting under open-access dissemination.',
    bodyParagraphs: [
      'Complex climate and resource challenges rarely fit inside a single departmental boundary. Xilvora Ink’s cross-journal sustainability initiative links environmental earth-system science with materials chemistry, mechanical metamaterials, and operations management.',
      'Explore newly published conference proceedings from Singapore and open-access monographs examining circular materials, permeable urban cooling infrastructure, and incentive-compatible decarbonization contracts.',
    ],
    relatedLinks: [
      { label: 'Explore Environmental Science', to: '/subjects/environmental-science' },
      { label: 'Browse Conference Proceedings', to: '/proceedings' },
      { label: 'About Xilvora Ink', to: '/about' },
    ],
  },
  {
    id: 'news-07',
    slug: 'early-career-reviewer-mentorship-program-demonstration',
    title: 'Early-Career Reviewer Mentorship & Recognition Framework Announced',
    category: 'Community',
    publishedDate: '2025-12-12',
    author: 'Xilvora Ink Editorial Advisory Group (Demo)',
    summary:
      'New reviewer guidelines outline structured evaluation rubrics, constructive feedback norms, and co-review mentorship pathways for doctoral and postdoctoral researchers.',
    bodyParagraphs: [
      'Rigorous peer review relies on clear, constructive referee reports that help authors strengthen both methodology and clarity. Our updated Reviewers Portal introduces structured assessment checklists covering theoretical soundness, statistical calibration, and ethical disclosure.',
      'Senior Associate Editors across our 14 demonstration journals also model paired co-review mentorship to help early-career investigators build confidence in editorial evaluation.',
    ],
    relatedLinks: [
      { label: 'Visit Reviewers Portal', to: '/reviewers' },
      { label: 'View Publication Ethics', to: '/publication-ethics' },
      { label: 'Explore Editors & Societies', to: '/editors' },
    ],
  },
];

export function getNewsBySlug(slug: string): NewsItem | undefined {
  return NEWS_ITEMS.find((item) => item.slug === slug);
}
