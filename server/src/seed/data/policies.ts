import type { FaqEntry, PolicyDocument } from '@xilvoraink/contracts';

export const POLICY_DOCUMENTS: Record<PolicyDocument['key'], PolicyDocument> = {
  privacy: {
    key: 'privacy',
    path: '/policies/privacy',
    eyebrow: 'Legal & Privacy Policy',
    title: 'Privacy Policy',
    subtitle: 'What Xilvora Ink stores about you, where it is kept and how you control it.',
    metaDescription:
      'What Xilvora Ink stores about account holders and visitors, and how to control it.',
    lastReviewed: '2026-12-27',
    sections: [
      {
        id: 'what-we-store',
        heading: '1. What We Store When You Have an Account',
        paragraphs: [
          'If you create an account, these details are stored on our server:',
        ],
        bullets: [
          'Your name, email address, institution, ORCID iD and what you say you do.',
          'Your password, only in a scrambled form that cannot be turned back into the password.',
          'Publications you save and up to 15 you viewed recently.',
          'Devices you are signed in on: browser type, network (IP) address and time of last use.',
          'A security log of changes such as a new password.',
        ],
      },
      {
        id: 'what-you-send',
        heading: '2. What You Send Us',
        paragraphs: [
          'These are stored on our server so that our staff can answer you:',
        ],
        bullets: [
          'Orders: the books, prices, your name, email address, institution, address and how you plan to pay. We never ask for card numbers.',
          'Messages from the contact and library forms: your name, email address, institution and what you wrote.',
          'Newsletter: your email address and discipline. You are subscribed only after you confirm by email, and every newsletter has a link that removes both. A request that is not confirmed is removed 30 days after its email was sent.',
          'Emails we sent you: your address and the subject line, for 30 days.',
        ],
      },
      {
        id: 'without-account',
        heading: '3. What Stays in Your Browser',
        paragraphs: [
          'Without an account, saved publications, recently viewed items, searches and your cart stay in this browser. Signing in does not add them to your account unless you agree.',
          'These always stay in your browser and are removed when you sign out: your cart, recent searches, and drafts and test submissions of manuscripts and proposals. Manuscript submissions and proposals are not sent to us yet.',
        ],
      },
      {
        id: 'services',
        heading: '4. Services We Use',
        paragraphs: [
          'Pages reach you through Cloudflare, which sees your network address. Fonts are loaded from Google. An email delivery service receives your address and the text of the emails we send you. If our forms ask Cloudflare to check that you are not a robot, Cloudflare also sees technical details of your browser. We do not use advertising or analytics trackers.',
        ],
      },
      {
        id: 'your-control',
        heading: '5. Your Choices',
        paragraphs: [
          'On the Account page you can change your details, sign out other devices and remove saved publications. Signing out removes your personal details from the browser you used.',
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
      'Usage terms governing demonstration bibliographic records, book orders, and open-access licensing illustrations.',
    metaDescription: 'Terms of use and scholarly demonstration integrity rules for Xilvora Ink.',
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
        heading: '2. Orders & Submissions',
        paragraphs: [
          'Book orders placed through /checkout are saved by us and are awaiting payment. This website takes no payment. We contact you to agree on payment, delivery and taxes before anything is sent, and we may cancel an order that we cannot supply. Submitting a manuscript via /submit is still a preview: it is not sent to us and starts no peer review.',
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
      'What is needed to run the site, and what you can turn off.',
    metaDescription:
      'Cookies and browser storage used by Xilvora Ink, and how to change your choices.',
    lastReviewed: '2026-04-01 (Demo)',
    sections: [
      {
        id: 'essential-storage',
        heading: '1. Essential Cookies & Storage',
        paragraphs: [
          'When you sign in, we set one cookie that keeps you signed in, and a second one for up to 5 minutes if you use two-factor sign-in. Browser storage keeps your reading settings, cart, cookie choice and, without an account, your saved list. No advertising or tracking cookies are loaded.',
        ],
      },
      {
        id: 'optional-toggles',
        heading: '2. Optional Choices',
        paragraphs: [
          'Personalization remembers your recent searches and recently viewed publications. Turn it off and neither is recorded. Analytics is a preference for the future: no usage data is collected today.',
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
    title: 'Can I order books and submit manuscripts here?',
    content:
      'You can order books after signing in. We save your order and contact you about payment and delivery, because the site takes no payment itself. Messages through the contact page also reach us. Manuscript submissions (/submit) are still a preview and are not sent to us.',
  },
];
