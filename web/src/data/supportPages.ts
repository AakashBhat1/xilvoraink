import type { SupportPageData, SupportPageKey } from '../types/publishing';

export const SUPPORT_PAGES: Record<SupportPageKey, SupportPageData> = {
  careers: {
    key: 'careers',
    path: '/careers',
    eyebrow: 'Careers at Xilvora Ink (Demonstration)',
    title: 'Editorial, Technology & Scholarly Publishing Careers',
    subtitle:
      'Explore representative roles across peer-review operations, XML/LaTeX production, open-research policy, and accessible web engineering.',
    metaDescription:
      'Overview of demonstration editorial, library partnership, and publishing technology career tracks at Xilvora Ink.',
    sections: [
      {
        id: 'mission-culture',
        heading: 'Purpose-Driven Scholarly Stewardship',
        paragraphs: [
          'Xilvora Ink brings together managing editors, research integrity specialists, bibliographic metadata engineers, and academic library liaisons committed to clear, reproducible scholarship.',
          'All listings and career pathways shown on this page represent demonstration illustrations of scholarly publishing roles—no live recruitment backend or application portal is active.',
        ],
      },
      {
        id: 'tracks',
        heading: 'Illustrative Career Tracks (Demo)',
        paragraphs: [
          'Our demonstration organization is structured around four collaborative publishing disciplines:',
        ],
        bullets: [
          'Journal Publishing & Peer-Review Operations — Managing Editor, Associate Acquisition Editor, Special Issues Coordinator.',
          'Research Integrity & Ethics — Publication Ethics Analyst, Reproducibility & Artifact Specialist.',
          'Digital Production & Metadata — XML/JATS Production Engineer, MARC21/KBART Interoperability Specialist.',
          'Platform & Accessibility Engineering — Frontend Accessibility Developer, Search & Discovery Engineer.',
        ],
      },
      {
        id: 'work-principles',
        heading: 'Collaborative & Accessible Workplace Principles',
        paragraphs: [
          'Teams operate with transparent documentation, constructive cross-disciplinary peer feedback, and support for continuous academic and technical learning.',
        ],
      },
    ],
    faqs: [
      {
        id: 'careers-faq-1',
        title: 'Are these active job postings?',
        content:
          'No. Xilvora Ink is a frontend scholarly publishing demonstration. These role descriptions illustrate typical academic publishing career paths.',
      },
      {
        id: 'careers-faq-2',
        title: 'How can academic editors or peer reviewers get involved?',
        content:
          'Researchers can explore our Editors & Societies Portal (/editors) and Reviewers Portal (/reviewers) to inspect editorial governance and review criteria.',
      },
    ],
    cta: { label: 'Contact Editorial Office (Demo)', to: '/contact' },
  },

  press: {
    key: 'press',
    path: '/press',
    eyebrow: 'Press & Media Relations (Demo)',
    title: 'Press Office, Review Copies & Brand Guidelines',
    subtitle:
      'Resources for science journalists, institutional communications teams, and conference media partners.',
    metaDescription:
      'Press contacts, demonstration media kit summary, and review-copy request guidelines for Xilvora Ink.',
    sections: [
      {
        id: 'media-inquiries',
        heading: 'Media & Review Copy Requests (Demonstration)',
        paragraphs: [
          'Science journalists, policy analysts, and university press officers covering peer-reviewed findings or upcoming monographs may route demonstration inquiries through our Contact page.',
          'Demonstration Press Desk Contact: press@demo.xilvora.ink (placeholder address — no live email routing is connected in this frontend prototype).',
        ],
        bullets: [
          'Embargoed manuscript briefings are strictly illustrative and do not reflect live press releases.',
          'Journalists should cite the Sample DOI (10.0000/demo.xilvora...) when referencing prototype records.',
          'Institutional review-copy requests for books can also be previewed via the Librarian & Institutional Hub.',
        ],
      },
      {
        id: 'brand-assets',
        heading: 'Editorial Identity & Typography Overview',
        paragraphs: [
          'Xilvora Ink’s visual identity pairs pure paper-white surfaces (#FFFFFF and #F7F7F7) with deep charcoal ink (#050505), high-contrast electric lime highlights (#D8FD34), Outfit UI typography, and Newsreader serif scholarly titles and abstracts.',
          'When citing Xilvora Ink in demonstration evaluations, please include the platform tagline: "Knowledge, published beautifully."',
        ],
      },
    ],
    faqs: [
      {
        id: 'press-faq-1',
        title: 'Do Xilvora Ink articles carry real DOIs or impact factors?',
        content:
          'No. Every identifier uses the demonstration prefix 10.0000/demo.xilvora... and all journal impact factors are explicitly marked Not Assigned (Demo Dataset).',
      },
    ],
    cta: { label: 'Open Contact Form (Demo)', to: '/contact' },
  },

  help: {
    key: 'help',
    path: '/help',
    eyebrow: 'Help Center',
    title: 'Researcher, Reader & Librarian Help Center',
    subtitle:
      'Guides for searching the catalog, exporting citations, using reading accessibility controls, and navigating demonstration workflows.',
    metaDescription:
      'Help Center and frequently asked questions for discovering articles, exporting BibTeX/RIS citations, saving bookmarks, and using Xilvora Ink.',
    sections: [
      {
        id: 'discovery-guide',
        heading: 'Searching, Filtering & Exporting Citations',
        paragraphs: [
          'Use the global search bar in the header or the Advanced Search builder (/search) to query across Articles, Journals, Books, Book Chapters, Conference Proceedings, Authors, and Subjects.',
          'On any article, book, or chapter page, open the Citation block to copy APA, MLA, Chicago, IEEE, or BibTeX references or download client-side .bib and .ris files.',
        ],
      },
      {
        id: 'saved-and-demo-state',
        heading: 'Bookmarks, Reading Preferences & Local Browser Storage',
        paragraphs: [
          'Clicking Save on any publication card or detail view stores that reference in your browser’s LocalStorage so you can review it later on the Saved Reading List (/saved).',
          'Article detail pages include A / A+ text scaling and a dyslexia-friendly spacing toggle, as well as a floating Table of Contents outline on desktop viewports.',
        ],
      },
      {
        id: 'demo-boundaries',
        heading: 'Understanding Frontend Demonstration Mode',
        paragraphs: [
          'All forms (Manuscript Submission, Contact, Newsletter, Institutional Trial Inquiry, Sign In, and Book Cart) validate inputs and display immediate client-side confirmation previews without sending data to a backend server.',
        ],
      },
    ],
    faqs: [
      {
        id: 'help-faq-1',
        title: 'Why are prices, APC tiers, and metrics labeled "(Demo)"?',
        content:
          'To uphold strict scholarly data integrity, Xilvora Ink never fabricates real commercial prices, real DOIs/ISSNs/ISBNs, impact factors, or live indexing claims. Every metric and identifier is transparently marked as demonstration data.',
      },
      {
        id: 'help-faq-2',
        title: 'Where is my Saved Reading List or Demo Cart stored?',
        content:
          'Saved publications, recent viewing history, search history, cookie preferences, and demo cart items are stored locally in your own browser via LocalStorage and can be cleared anytime.',
      },
      {
        id: 'help-faq-3',
        title: 'How do librarians test MARC21 or KBART exports?',
        content:
          'Visit the Librarian Hub (/librarians) to inspect COUNTER R5.1 demonstration usage previews and download client-side generated sample MARC21 (.mrc) and KBART (.tsv) holdings files.',
      },
    ],
    cta: { label: 'Contact Support Desk (Demo)', to: '/contact' },
  },

  permissions: {
    key: 'permissions',
    path: '/permissions',
    eyebrow: 'Rights & Reuse',
    title: 'Permissions, Licensing & Copyright Guidance',
    subtitle:
      'Clear guidance on Creative Commons reuse, classroom coursepacks, text and data mining, and third-party figure permissions.',
    metaDescription:
      'Copyright, CC BY 4.0 Open Access licensing, and permissions request overview for Xilvora Ink publications.',
    sections: [
      {
        id: 'open-access-reuse',
        heading: 'Open Access Licensing (CC BY 4.0)',
        paragraphs: [
          'Open Access articles, chapters, and monographs in the Xilvora Ink demonstration catalog are labeled under Creative Commons Attribution 4.0 International (CC BY 4.0), allowing readers to copy, redistribute, and adapt material with proper attribution and Sample DOI citation.',
          'Authors retain copyright to their open-access manuscripts without embargo delays.',
        ],
      },
      {
        id: 'subscription-hybrid',
        heading: 'Subscription & Hybrid Reuse Requests (Demo Overview)',
        paragraphs: [
          'For demonstration titles marked Subscription or All Rights Reserved (Demo), classroom coursepack excerpts, translation inquiries, and figure reuse requests are illustrated via our Permissions inquiry topic on the Contact page.',
        ],
        bullets: [
          'Include the publication title, Sample DOI or Sample ISBN, and target figure/table numbers.',
          'Specify intended educational, non-commercial, or print redistribution context.',
          'Acknowledge demonstration-only status when referencing sample tables or figures.',
        ],
      },
    ],
    faqs: [
      {
        id: 'perm-faq-1',
        title: 'May I reuse CC BY 4.0 demonstration figures with attribution?',
        content:
          'Yes. Materials marked CC BY 4.0 permit reuse with attribution citing the author(s), title, Xilvora Ink, and the Sample DOI.',
      },
    ],
    cta: { label: 'Submit Permissions Inquiry (Demo)', to: '/contact' },
  },

  'privacy-policy': {
    key: 'privacy-policy',
    path: '/privacy-policy',
    eyebrow: 'Legal & Data Governance',
    title: 'Privacy Policy (Client-Side Demonstration)',
    subtitle:
      'How Xilvora Ink handles browser storage locally with zero server telemetry or third-party tracking.',
    metaDescription:
      'Privacy policy detailing strictly local browser storage and zero external server transmission on the Xilvora Ink demonstration platform.',
    sections: [
      {
        id: 'zero-server-collection',
        heading: '1. Strictly Client-Side Architecture',
        paragraphs: [
          'Xilvora Ink operates entirely in your browser as a frontend scholarly publishing demonstration. Form entries submitted through Manuscript Submission, Contact Us, Newsletter Signup, Institutional Trial Inquiry, or Demo Sign-In are NOT transmitted to any external server or database.',
          'We do not run third-party advertising trackers, cross-site profiling scripts, or external analytics telemetry.',
        ],
      },
      {
        id: 'local-storage-keys',
        heading: '2. Data Stored Locally in Your Browser',
        paragraphs: [
          'To provide interactive continuity across page reloads, Xilvora Ink stores only the following demonstration keys in your browser’s LocalStorage:',
        ],
        bullets: [
          'cookiePreferences — Your consent choices for Essential, Analytics (Demo), and Personalization (Demo) toggles.',
          'savedArticles — Publications you explicitly bookmark for your Saved Reading List (/saved).',
          'recentlyViewed — Up to 15 recently visited demonstration catalog items.',
          'searchHistory — Up to 10 recent search queries for autocomplete convenience.',
          'demoCart & demoAccount — Sample book cart quantities and signed-in demonstration profile state.',
        ],
      },
      {
        id: 'your-control',
        heading: '3. Managing or Deleting Your Local Data',
        paragraphs: [
          'You may clear Saved publications and Search History directly from /saved, sign out from /sign-in, update preferences on /cookie-policy, or clear site data in your browser settings at any time.',
        ],
      },
    ],
    cta: { label: 'Manage Cookie Preferences', to: '/cookie-policy' },
  },

  'terms-of-use': {
    key: 'terms-of-use',
    path: '/terms-of-use',
    eyebrow: 'Legal & Platform Notice',
    title: 'Terms of Use & Demonstration Integrity Notice',
    subtitle:
      'Conditions governing use of the Xilvora Ink scholarly publishing interface prototype and its demonstration dataset.',
    metaDescription:
      'Terms of use and scholarly demonstration disclaimer for Xilvora Ink.',
    sections: [
      {
        id: 'demo-nature',
        heading: '1. Frontend Demonstration Disclaimer',
        paragraphs: [
          'Xilvora Ink ("Xilvora") is a demonstration web application modeling an academic publishing platform. All journals, articles, books, conference proceedings, researcher profiles, affiliations, DOIs, ISSNs, ISBNs, ORCIDs, usage metrics, and sample prices are fictional demonstration records.',
          'Nothing on this platform constitutes a real peer-reviewed clinical, legal, engineering, or financial directive, nor does any form submission create a binding publishing contract or financial transaction.',
        ],
      },
      {
        id: 'identifier-integrity',
        heading: '2. Identifier & Metric Transparency',
        paragraphs: [
          'All DOIs use the reserved demonstration pattern 10.0000/demo.xilvora.YYYY.NNN, all ISSNs/ISBNs carry explicit (Demo) suffixes, and journal impact indicators are marked Not Assigned (Demo Dataset).',
        ],
      },
      {
        id: 'acceptable-use',
        heading: '3. Acceptable Use of Interface & Sample Exports',
        paragraphs: [
          'Users may freely browse, search, test citation exports, inspect sample MARC21/KBART files, and evaluate accessibility features. Please retain demonstration labels when citing or screenshotting prototype records.',
        ],
      },
    ],
    cta: { label: 'View Publication Ethics Charter', to: '/publication-ethics' },
  },

  accessibility: {
    key: 'accessibility',
    path: '/accessibility',
    eyebrow: 'Digital Accessibility',
    title: 'Accessibility Statement (WCAG 2.1 AA Alignment)',
    subtitle:
      'Our commitment to keyboard-navigable, screen-reader-friendly, and typography-adaptable scholarly reading.',
    metaDescription:
      'WCAG 2.1 AA accessibility statement, keyboard navigation guide, and reading preference tools on Xilvora Ink.',
    sections: [
      {
        id: 'standards',
        heading: 'Conformance Target & Semantic Architecture',
        paragraphs: [
          'Xilvora Ink is engineered to align with Web Content Accessibility Guidelines (WCAG) 2.1 Level AA across desktop, tablet, and mobile viewports.',
          'Key structural safeguards include a skip-to-main-content link on every route, a single unique H1 per page with sequential headings, accessible native <dialog> modals with focus trapping, high-contrast color tokens (#263746 text on #FFFFFF / #F5F7F9 surfaces), and 44px minimum interactive touch targets.',
        ],
      },
      {
        id: 'reading-tools',
        heading: 'Built-In Scholarly Reading Preferences',
        paragraphs: [
          'Every article detail view provides non-intrusive reading adjustments without requiring an account:',
        ],
        bullets: [
          'Text Size Toggle (A / A+) to scale body prose comfortably.',
          'Dyslexia-Friendly Mode adjusting letter spacing, word spacing, and line height.',
          'Keyboard-roving Tabs (ArrowLeft / ArrowRight / Home / End) across article, journal, and book sections.',
          'Reduced-Motion compliance respecting system prefers-reduced-motion settings.',
        ],
      },
      {
        id: 'feedback',
        heading: 'Reporting Accessibility Barriers',
        paragraphs: [
          'If you encounter a keyboard focus trap, missing label, or contrast issue while evaluating this platform, please share details via our Contact page.',
        ],
      },
    ],
    cta: { label: 'Send Accessibility Feedback (Demo)', to: '/contact' },
  },

  'cookie-policy': {
    key: 'cookie-policy',
    path: '/cookie-policy',
    eyebrow: 'Privacy & Preferences',
    title: 'Cookie & Local Storage Policy',
    subtitle:
      'Transparent overview of browser storage categories used by Xilvora Ink and controls to update your consent choices.',
    metaDescription:
      'Cookie and LocalStorage policy for Xilvora Ink with direct access to preference toggles.',
    sections: [
      {
        id: 'how-used',
        heading: 'How Xilvora Ink Uses Local Browser Storage',
        paragraphs: [
          'Rather than setting cross-site third-party tracking cookies, Xilvora Ink uses lightweight local browser storage strictly to remember your consent state, saved reading list, search history, and demonstration cart.',
        ],
      },
      {
        id: 'categories',
        heading: 'Preference Categories',
        paragraphs: [
          'You can customize optional demonstration preferences at any time using the Cookie Preferences modal:',
        ],
        bullets: [
          'Essential Storage (Always Active) — Preserves your consent selection, saved bookmarks, and demo cart continuity.',
          'Analytics (Demo Toggle) — Simulates user consent for aggregate catalog usage metrics; no external telemetry is sent.',
          'Personalization (Demo Toggle) — Enables remembering recently viewed items and recent search suggestions in your browser.',
        ],
      },
    ],
    cta: { label: 'Review Privacy Policy', to: '/privacy-policy' },
  },
};
