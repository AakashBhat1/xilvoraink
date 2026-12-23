export interface PolicyDocument {
  key: 'privacy' | 'terms' | 'cookies' | 'retraction' | 'copyright' | 'peer-review';
  path: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  metaDescription: string;
  lastReviewed: string;
  sections: {
    id: string;
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }[];
}

export const POLICY_DOCUMENTS: Record<PolicyDocument['key'], PolicyDocument> = {
  privacy: {
    key: 'privacy',
    path: '/policies/privacy',
    eyebrow: 'Legal & Privacy Policy',
    title: 'Privacy Policy (Client-Side Demonstration)',
    subtitle:
      'Transparent explanation of local browser storage used for saved libraries, reading preferences, demo accounts, and cart state.',
    metaDescription:
      'Xilvora Ink privacy policy explaining local browser persistence and non-transmitting demonstration workflows.',
    lastReviewed: '2026-04-01 (Demo)',
    sections: [
      {
        id: 'local-only',
        heading: '1. Zero Backend Data Transmission',
        paragraphs: [
          'This Xilvora Ink frontend platform operates exclusively in your web browser. Form entries—including manuscript submission previews, contact inquiries, newsletter subscriptions, demo sign-in credentials, and simulated checkout steps—are never transmitted to an external server or stored on remote databases.',
        ],
      },
      {
        id: 'local-storage',
        heading: '2. What Is Stored Locally',
        paragraphs: [
          'When you interact with site features, the following non-sensitive demonstration records are saved in browser localStorage:',
        ],
        bullets: [
          'Saved articles, books, chapters, and reading history.',
          'Reading accessibility preferences (text size and dyslexia-friendly spacing).',
          'Demo shopping cart line items, promo code, and simulated order receipts.',
          'Manuscript submission drafts and demo sign-in session state.',
          'Cookie preference selections.',
        ],
      },
      {
        id: 'clearing-data',
        heading: '3. Clearing Your Local State',
        paragraphs: [
          'You may clear saved items, search history, cart items, or sign out of the demonstration account at any time from your Account, Saved Library, or browser developer tools.',
        ],
      },
    ],
  },
  terms: {
    key: 'terms',
    path: '/policies/terms',
    eyebrow: 'Terms & Conditions',
    title: 'Terms of Use & Demonstration Integrity Charter',
    subtitle:
      'Usage terms governing demonstration bibliographic records, simulated checkout workflows, and open-access licensing illustrations.',
    metaDescription:
      'Terms of use and scholarly demonstration integrity rules for Xilvora Ink.',
    lastReviewed: '2026-04-01 (Demo)',
    sections: [
      {
        id: 'demo-nature',
        heading: '1. Demonstration Platform Scope',
        paragraphs: [
          'Xilvora Ink is a frontend scholarly publishing demonstration. All journals, articles, books, chapters, conference proceedings, DOIs (prefixed 10.0000/demo.xilvora...), ISSNs, ISBNs, editorial appointments, institutional affiliations, and pricing placeholders are illustrative sample records.',
        ],
      },
      {
        id: 'no-live-transactions',
        heading: '2. Simulated Submissions & Orders',
        paragraphs: [
          'Submitting a manuscript via /submit or completing simulated checkout via /checkout produces client-side confirmation receipts for UX evaluation only. No real peer review is initiated and no payment is processed.',
        ],
      },
    ],
  },
  cookies: {
    key: 'cookies',
    path: '/policies/cookies',
    eyebrow: 'Cookie & Storage Policy',
    title: 'Cookie & Local Storage Policy',
    subtitle:
      'Granular transparency and user control over essential and optional demonstration preferences.',
    metaDescription:
      'Manage essential and demonstration analytics/personalization storage preferences on Xilvora Ink.',
    lastReviewed: '2026-04-01 (Demo)',
    sections: [
      {
        id: 'essential-storage',
        heading: '1. Essential Local Storage',
        paragraphs: [
          'Essential storage preserves your saved publications, reading accessibility settings, cart state, and cookie consent choice across page reloads. No third-party ad-tech or cross-site tracking cookies are loaded.',
        ],
      },
      {
        id: 'optional-toggles',
        heading: '2. Optional Demonstration Toggles',
        paragraphs: [
          'Analytics (Demo) and Personalization (Demo) toggles inside the Cookie Preferences modal model standard publishing consent workflows without activating external telemetry.',
        ],
      },
    ],
  },
  retraction: {
    key: 'retraction',
    path: '/policies/retraction',
    eyebrow: 'Research Integrity',
    title: 'Corrections, Expressions of Concern & Retraction Policy',
    subtitle:
      'COPE-aligned editorial procedures for maintaining the accuracy and permanence of the scholarly record.',
    metaDescription:
      'Xilvora Ink policy on errata, expressions of concern, retractions, and post-publication record stewardship.',
    lastReviewed: '2026-04-01 (Demo)',
    sections: [
      {
        id: 'corrections',
        heading: '1. Publisher Corrections & Author Errata',
        paragraphs: [
          'When minor factual, typographical, or bibliographic errors are identified after publication that do not invalidate scientific conclusions, Xilvora Ink issues a linked Correction Notice citing the original sample DOI.',
        ],
      },
      {
        id: 'retractions',
        heading: '2. Criteria for Retraction',
        paragraphs: [
          'Retractions are considered when clear evidence indicates unreliable findings resulting from major honest error or research misconduct (data fabrication, image manipulation, duplicate publication, or unattributed plagiarism).',
        ],
        bullets: [
          'Retracted articles remain accessible with a prominent watermark and linked retraction statement to preserve the bibliographic record.',
          'Expressions of Concern are issued during complex institutional investigations.',
        ],
      },
    ],
  },
  copyright: {
    key: 'copyright',
    path: '/policies/copyright',
    eyebrow: 'Licensing & Rights',
    title: 'Copyright, Open Access Licensing & Self-Archiving Policy',
    subtitle:
      'Author copyright retention, Creative Commons CC BY 4.0 standards, and Green OA repository self-archiving rights.',
    metaDescription:
      'Copyright retention, Creative Commons licensing, and repository self-archiving guidelines at Xilvora Ink.',
    lastReviewed: '2026-04-01 (Demo)',
    sections: [
      {
        id: 'author-retention',
        heading: '1. Author Copyright Retention',
        paragraphs: [
          'For all Open Access articles and monographs, authors retain copyright and grant Xilvora Ink a non-exclusive license to publish and disseminate the Version of Record.',
        ],
      },
      {
        id: 'cc-licenses',
        heading: '2. Creative Commons Standards',
        paragraphs: [
          'Gold Open Access publications default to CC BY 4.0, enabling unrestricted reuse, text and data mining, and adaptation with full scholarly attribution. CC BY-NC-ND 4.0 is available when required by institutional or funder mandates.',
        ],
      },
      {
        id: 'green-oa',
        heading: '3. Immediate Repository Self-Archiving',
        paragraphs: [
          'Authors may deposit preprints prior to submission and archive the Accepted Author Manuscript in institutional or subject repositories immediately upon acceptance with zero embargo.',
        ],
      },
    ],
  },
  'peer-review': {
    key: 'peer-review',
    path: '/policies/peer-review',
    eyebrow: 'Editorial Governance',
    title: 'Peer Review Policy, Models & Editorial Appeals',
    subtitle:
      'Double-blind, single-anonymous, and transparent peer-review standards ensuring objective evaluation.',
    metaDescription:
      'Detailed peer review policy, reviewer expectations, decision categories, and editorial appeals process.',
    lastReviewed: '2026-04-01 (Demo)',
    sections: [
      {
        id: 'models',
        heading: '1. Peer Review Models',
        paragraphs: [
          'Each Xilvora Ink journal explicitly publishes its peer-review model (Double-Blind, Single-Anonymous, or Transparent Peer Review) on its Aims & Scope page. Every research submission is evaluated by at least two independent domain specialists.',
        ],
      },
      {
        id: 'decisions-appeals',
        heading: '2. Editorial Decisions & Appeals',
        paragraphs: [
          'Decision categories include Accept, Minor Revision, Major Revision, Transfer Offer, and Reject. Authors wishing to appeal a decision may submit a point-by-point scientific rebuttal to the Editor-in-Chief, who evaluates the appeal independently or assigns an adjudicating Associate Editor.',
        ],
      },
    ],
  },
};

export interface FaqEntry {
  id: string;
  category: 'Authors' | 'Peer Review' | 'Open Access & APCs' | 'Librarians' | 'Orders & Account';
  title: string;
  content: string;
}

export const PLATFORM_FAQS: FaqEntry[] = [
  {
    id: 'faq-1',
    category: 'Peer Review',
    title: 'How long does peer review typically take?',
    content:
      'Across our demonstration journal portfolio, the illustrative average time to first editorial decision is 21–28 days after initial technical screening.',
  },
  {
    id: 'faq-2',
    category: 'Authors',
    title: 'Can I submit a manuscript that has already been posted as a preprint?',
    content:
      'Yes. Xilvora Ink encourages researchers to share preprints on recognized servers such as arXiv, bioRxiv, medRxiv, or SSRN prior to or alongside formal submission.',
  },
  {
    id: 'faq-3',
    category: 'Authors',
    title: 'What file formats are accepted for initial manuscript submission?',
    content:
      'Initial submissions support format-free PDFs, Microsoft Word (.docx), or LaTeX source archives (.zip/.tex). Production source files are requested only upon revision or acceptance.',
  },
  {
    id: 'faq-4',
    category: 'Open Access & APCs',
    title: 'How do APC waivers and institutional transformative agreements work?',
    content:
      'Authors affiliated with Research4Life / low-income institutions or partner Read & Publish universities receive automatic waivers or full coverage in the demonstration APC calculator (/authors and /apc).',
  },
  {
    id: 'faq-5',
    category: 'Librarians',
    title: 'Are MARC21, KBART Phase II, and COUNTER R5.1 reports supported?',
    content:
      'Yes. The Librarian & Institutional Hub (/librarians) demonstrates weekly UTF-8 MARC21 downloads, tab-delimited KBART holdings, and COUNTER Release 5.1 executive summaries.',
  },
  {
    id: 'faq-6',
    category: 'Orders & Account',
    title: 'Are payments and manuscript submissions on this site live?',
    content:
      'No. All manuscript submissions (/submit), contact inquiries (/contact), demo sign-in (/login), and book purchases (/cart and /checkout) operate strictly as client-side demonstrations persisted to your browser localStorage.',
  },
];
