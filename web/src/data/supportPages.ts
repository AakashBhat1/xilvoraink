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
    cta: { label: 'Contact Editorial Office', to: '/contact' },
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
          'Science journalists, policy analysts, and university press officers covering peer-reviewed findings or upcoming monographs can write to us through our Contact page.',
          'Choose the topic Press & Media on the Contact page. Our staff answer by email.',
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
    cta: { label: 'Open Contact Form', to: '/contact' },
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
        heading: 'Saved Publications & Reading Preferences',
        paragraphs: [
          'Choose Save on any publication to find it again on the Saved Reading List (/saved). When you are signed in, the list is kept in your account and appears on every device. Without an account it stays in this browser.',
          'Article detail pages include A / A+ text scaling and a dyslexia-friendly spacing toggle, as well as a floating Table of Contents outline on desktop viewports.',
        ],
      },
      {
        id: 'demo-boundaries',
        heading: 'What Already Works',
        paragraphs: [
          'Accounts, saved publications, book orders, contact messages, library inquiries and the newsletter are real. Orders take no payment on the website; we contact you about it. Manuscript submissions and publishing proposals are still previews: they check what you enter but do not send it to us yet.',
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
        title: 'Where are my saved list, cart and orders stored?',
        content:
          'When you are signed in, saved publications, recently viewed items and your orders are kept in your account. Your cart, searches and cookie choice stay in this browser.',
      },
      {
        id: 'help-faq-3',
        title: 'How do librarians test MARC21 or KBART exports?',
        content:
          'Visit the Librarian Hub (/librarians) to inspect COUNTER R5.1 demonstration usage previews and download client-side generated sample MARC21 (.mrc) and KBART (.tsv) holdings files.',
      },
    ],
    cta: { label: 'Contact Support Desk', to: '/contact' },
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
    cta: { label: 'Submit Permissions Inquiry', to: '/contact' },
  },

  'privacy-policy': {
    key: 'privacy-policy',
    path: '/privacy-policy',
    eyebrow: 'Legal & Data Governance',
    title: 'Privacy Policy',
    subtitle: 'What Xilvora Ink stores about you, where it is kept and how you control it.',
    metaDescription:
      'What Xilvora Ink stores about account holders and visitors, and how to control it.',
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
          'Nothing on this platform constitutes a real peer-reviewed clinical, legal, engineering, or financial directive, nor does submitting a manuscript or proposal create a binding publishing contract. Book orders are saved and await payment; the website itself takes no payment.',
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
    cta: { label: 'Send Accessibility Feedback', to: '/contact' },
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
          'When you sign in, we set one cookie that keeps you signed in, and a second one for up to 5 minutes if you use two-factor sign-in. Your cookie choice, cart, searches and, without an account, your saved list are kept in browser storage. We set no advertising or tracking cookies.',
        ],
      },
      {
        id: 'categories',
        heading: 'Preference Categories',
        paragraphs: [
          'You can change your choices at any time using the Cookie Preferences modal:',
        ],
        bullets: [
          'Essential Storage (Always Active) — Keeps you signed in and preserves your cookie choice, saved list and cart.',
          'Analytics — A preference for the future; no usage data is collected today.',
          'Personalization — Remembers recently viewed items and recent searches. Turn it off and neither is recorded.',
        ],
      },
    ],
    cta: { label: 'Review Privacy Policy', to: '/privacy-policy' },
  },
};
