import type { ProposalCategory, ProposalDocumentSlotConfig } from '@xilvoraink/contracts';

export interface ProposalTemplateFile {
  id: string;
  category: ProposalCategory;
  title: string;
  description: string;
  fileName: string;
  mimeType: string;
  content: string;
}

export interface CategoryGuidelineContent {
  slug: 'books' | 'journals' | 'conference-proceedings';
  category: ProposalCategory;
  eyebrow: string;
  title: string;
  subtitle: string;
  submitPath: string;
  landingPath: string;
  overview: string;
  eligibility: string[];
  requiredInformation: string[];
  requiredDocuments: string[];
  formattingInstructions: string[];
  evaluationCriteria: { criterion: string; weightNote: string; description: string }[];
  workflowSteps: { stage: string; detail: string }[];
  checklist: string[];
  faqs: { id: string; title: string; content: string }[];
  topicsExplained: { heading: string; summary: string }[];
}

export const DOCUMENT_SLOTS_BY_CATEGORY: Record<
  ProposalCategory,
  ProposalDocumentSlotConfig[]
> = {
  book: [
    {
      key: 'detailed_proposal',
      label: 'Detailed Book Proposal',
      description: 'Structured narrative overview, rationale, and scholarly positioning.',
      required: true,
      acceptedExtensions: ['.pdf', '.docx', '.doc'],
      maxSizeMb: 15,
    },
    {
      key: 'sample_chapter',
      label: 'Sample Chapter(s)',
      description: 'One or more completed draft chapters demonstrating writing clarity and rigor.',
      required: true,
      acceptedExtensions: ['.pdf', '.docx', '.doc'],
      maxSizeMb: 25,
    },
    {
      key: 'toc_document',
      label: 'Table of Contents',
      description: 'Annotated chapter-by-chapter outline (DOCX, PDF, XLSX, or CSV).',
      required: true,
      acceptedExtensions: ['.pdf', '.docx', '.xlsx', '.csv'],
      maxSizeMb: 10,
    },
    {
      key: 'author_cv',
      label: 'Author / Editor CV(s)',
      description: 'Academic curriculum vitae highlighting relevant publications and courses.',
      required: true,
      acceptedExtensions: ['.pdf', '.docx'],
      maxSizeMb: 10,
    },
    {
      key: 'chapter_abstracts',
      label: 'Chapter Abstracts (Edited Volumes)',
      description: 'Planned abstracts and contributor confirmations for multi-author volumes.',
      required: false,
      acceptedExtensions: ['.pdf', '.docx', '.xlsx', '.csv'],
      maxSizeMb: 15,
    },
    {
      key: 'figures_illustrations',
      label: 'Representative Figures & Illustrations',
      description: 'Sample technical diagrams, charts, or high-resolution image proofs.',
      required: false,
      acceptedExtensions: ['.pdf', '.zip', '.png', '.jpg', '.jpeg', '.svg'],
      maxSizeMb: 30,
    },
    {
      key: 'permissions_info',
      label: 'Third-Party Permissions Log',
      description: 'Documentation of cleared rights or reuse requests for external figures/tables.',
      required: false,
      acceptedExtensions: ['.pdf', '.docx', '.xlsx', '.csv'],
      maxSizeMb: 10,
    },
    {
      key: 'supplementary_materials',
      label: 'Supplementary Materials (Code / Datasets)',
      description: 'Archive or documentation of companion notebooks, datasets, or problem sets.',
      required: false,
      acceptedExtensions: ['.zip', '.pdf', '.csv'],
      maxSizeMb: 50,
    },
  ],
  journal: [
    {
      key: 'journal_proposal_doc',
      label: 'Complete New Journal Proposal Dossier',
      description: 'Comprehensive proposal document detailing rationale, positioning, and leadership.',
      required: true,
      acceptedExtensions: ['.pdf', '.docx', '.doc'],
      maxSizeMb: 20,
    },
    {
      key: 'aims_scope_doc',
      label: 'Aims & Scope Charter',
      description: 'Formal statement of scientific disciplines, article types, and exclusion boundaries.',
      required: true,
      acceptedExtensions: ['.pdf', '.docx'],
      maxSizeMb: 10,
    },
    {
      key: 'editorial_board_sheet',
      label: 'Proposed Editorial Board Roster',
      description: 'Spreadsheet or formatted dossier of committed EIC, Associate, and Advisory Editors.',
      required: true,
      acceptedExtensions: ['.xlsx', '.csv', '.pdf', '.docx'],
      maxSizeMb: 10,
    },
    {
      key: 'eic_cv',
      label: 'Editor-in-Chief Curriculum Vitae',
      description: 'Full academic CV documenting editorial service, h-index context, and domain leadership.',
      required: true,
      acceptedExtensions: ['.pdf', '.docx'],
      maxSizeMb: 10,
    },
    {
      key: 'sample_articles',
      label: 'Sample Planned / Seed Articles',
      description: 'Illustrative abstracts or commissioned launch manuscripts showing target quality.',
      required: false,
      acceptedExtensions: ['.pdf', '.docx', '.zip'],
      maxSizeMb: 30,
    },
    {
      key: 'editorial_policy_doc',
      label: 'Proposed Editorial Policy',
      description: 'Governance rules for editor succession, special issues, and conflicts of interest.',
      required: false,
      acceptedExtensions: ['.pdf', '.docx'],
      maxSizeMb: 10,
    },
    {
      key: 'peer_review_policy_doc',
      label: 'Proposed Peer Review Policy',
      description: 'Reviewer assignment criteria, turnaround targets, and decision escalation workflows.',
      required: false,
      acceptedExtensions: ['.pdf', '.docx'],
      maxSizeMb: 10,
    },
    {
      key: 'ethics_policy_doc',
      label: 'Publication Ethics & Misconduct Policy',
      description: 'COPE-aligned framework covering authorship, plagiarism checks, and retractions.',
      required: false,
      acceptedExtensions: ['.pdf', '.docx'],
      maxSizeMb: 10,
    },
    {
      key: 'sustainability_plan',
      label: 'Financial & Sustainability Plan',
      description: 'Projected Year 1–3 submission pipeline, waiver reserve, and society/institutional backing.',
      required: false,
      acceptedExtensions: ['.pdf', '.docx', '.xlsx'],
      maxSizeMb: 10,
    },
    {
      key: 'institutional_support_letter',
      label: 'Institutional / Society Support Letter',
      description: 'Signed endorsement letter where university or learned society sponsorship applies.',
      required: false,
      acceptedExtensions: ['.pdf', '.docx'],
      maxSizeMb: 10,
    },
  ],
  conference: [
    {
      key: 'detailed_conference_proposal',
      label: 'Detailed Conference Proceedings Proposal',
      description: 'Full conference background, scientific mission, and partnership rationale.',
      required: true,
      acceptedExtensions: ['.pdf', '.docx', '.doc'],
      maxSizeMb: 20,
    },
    {
      key: 'conference_brochure',
      label: 'Conference Brochure / Flyer',
      description: 'Official announcement prospectus with venue, keynote speakers, and schedule.',
      required: false,
      acceptedExtensions: ['.pdf', '.png', '.jpg', '.jpeg'],
      maxSizeMb: 15,
    },
    {
      key: 'call_for_papers_doc',
      label: 'Official Call for Papers (CFP)',
      description: 'Published CFP text with submission deadlines, paper length rules, and tracks.',
      required: true,
      acceptedExtensions: ['.pdf', '.docx'],
      maxSizeMb: 10,
    },
    {
      key: 'website_info_doc',
      label: 'Conference Website & Organizing Overview',
      description: 'Verification printout or archived domain summary confirming organizing ownership.',
      required: false,
      acceptedExtensions: ['.pdf', '.docx', '.png'],
      maxSizeMb: 10,
    },
    {
      key: 'technical_program_doc',
      label: 'Preliminary Technical Program',
      description: 'Draft track schedule, workshop sessions, and keynote structure.',
      required: false,
      acceptedExtensions: ['.pdf', '.docx', '.xlsx'],
      maxSizeMb: 15,
    },
    {
      key: 'organizing_committee_list',
      label: 'Organizing Committee Roster',
      description: 'List of General, Program, Publication, and Local Arrangements Chairs with affiliations.',
      required: true,
      acceptedExtensions: ['.xlsx', '.csv', '.pdf', '.docx'],
      maxSizeMb: 10,
    },
    {
      key: 'program_committee_list',
      label: 'Technical Program Committee (TPC) List',
      description: 'Spreadsheet of confirmed external reviewers and their institutional domains.',
      required: true,
      acceptedExtensions: ['.xlsx', '.csv', '.pdf', '.docx'],
      maxSizeMb: 10,
    },
    {
      key: 'conference_review_guidelines',
      label: 'Peer Review & Acceptance Policy',
      description: 'Documentation showing reviewer count per paper, rubric criteria, and conflict guards.',
      required: true,
      acceptedExtensions: ['.pdf', '.docx'],
      maxSizeMb: 10,
    },
    {
      key: 'conference_ethics_policy',
      label: 'Conference Ethics & Plagiarism Policy',
      description: 'Screening procedure for similarity checks, self-plagiarism, and dual submission.',
      required: false,
      acceptedExtensions: ['.pdf', '.docx'],
      maxSizeMb: 10,
    },
    {
      key: 'previous_proceedings_doc',
      label: 'Previous Proceedings Archive (If Recurring)',
      description: 'Sample TOC or editorial report from prior conference editions.',
      required: false,
      acceptedExtensions: ['.pdf', '.zip', '.docx'],
      maxSizeMb: 35,
    },
    {
      key: 'sample_accepted_papers',
      label: 'Sample Papers / Templates',
      description: 'Illustrative accepted manuscripts or anonymized sample camera-ready papers.',
      required: false,
      acceptedExtensions: ['.pdf', '.zip'],
      maxSizeMb: 35,
    },
    {
      key: 'sponsorship_info',
      label: 'Sponsorship & Grant Documentation',
      description: 'Disclosure of academic, society, or non-commercial institutional sponsors.',
      required: false,
      acceptedExtensions: ['.pdf', '.docx'],
      maxSizeMb: 10,
    },
    {
      key: 'institutional_endorsement',
      label: 'Institutional Host Letter',
      description: 'Official letter from host university department or scholarly society.',
      required: false,
      acceptedExtensions: ['.pdf', '.docx'],
      maxSizeMb: 10,
    },
  ],
};

export const PROPOSAL_GUIDELINES: Record<
  CategoryGuidelineContent['slug'],
  CategoryGuidelineContent
> = {
  books: {
    slug: 'books',
    category: 'book',
    eyebrow: 'Configurable Proposed Guidelines · Books',
    title: 'Book & Edited Volume Proposal Guidelines',
    subtitle:
      'Proposed author and editor guidelines for preparing monograph, edited volume, textbook, and technical handbook submissions on Xilvora Ink.',
    submitPath: '/submit-proposal/book',
    landingPath: '/publish-with-us/books',
    overview:
      'These configurable publisher guidelines explain the information, sample material, market positioning, and ethics disclosures typically evaluated during scholarly book commissioning. They represent proposed Xilvora Ink prototype standards rather than official requirements of any external press.',
    eligibility: [
      'Individual scholars, co-author teams, or volume editors affiliated with universities, research labs, or recognized professional practice.',
      'Monographs synthesizing original sustained scholarship; edited collections with cohesive chapter curation; or advanced undergraduate/graduate textbooks.',
      'Manuscripts may be uncompleted at proposal stage, provided an executive synopsis, full Table of Contents, and at least one representative sample chapter are submitted.',
    ],
    requiredInformation: [
      'Working book title, subtitle, classification (monograph, edited volume, textbook, handbook, etc.), and target delivery date.',
      'Verified contributor roster with institutional affiliations, ORCID identifiers, biographies, and explicit designation of a Corresponding Author/Editor.',
      'Academic rationale covering research gap, learning outcomes, competing titles, and target course or library relevance.',
      'Chapter-by-chapter Table of Contents with word-count estimates and contributor assignments.',
    ],
    requiredDocuments: [
      'Detailed Book Proposal Narrative (PDF/DOCX)',
      'One Sample Chapter demonstrating prose, equations/figures, and citation style (PDF/DOCX)',
      'Annotated Table of Contents (PDF/DOCX/XLSX/CSV)',
      'Academic CV(s) of Lead Author(s) or Volume Editor(s)',
    ],
    formattingInstructions: [
      'Submit sample chapters cleanly double-spaced or in single-column LaTeX/Word format; production typesetting occurs only after formal acceptance and delivery.',
      'Ensure vector graphics (SVG/PDF) or 300+ DPI PNG/TIFF illustrations are noted for final delivery.',
      'Use consistent academic referencing (IEEE, APA 7, or numbered Vancouver) throughout your sample chapter.',
    ],
    evaluationCriteria: [
      {
        criterion: 'Academic Novelty & Depth',
        weightNote: 'Core Assessment',
        description: 'Rigorous contribution to theory, methodology, or state-of-the-art synthesis.',
      },
      {
        criterion: 'Chapter Cohesion & Structure',
        weightNote: 'Core Assessment',
        description: 'Logical progression across chapters and avoidance of uneven edited-volume overlaps.',
      },
      {
        criterion: 'Author / Editor Track Record',
        weightNote: 'Editorial Review',
        description: 'Demonstrated subject authority and capacity to deliver on schedule.',
      },
      {
        criterion: 'Audience & Market Differentiation',
        weightNote: 'Commissioning Review',
        description: 'Clear distinction from competing monographs or course texts worldwide.',
      },
    ],
    workflowSteps: [
      { stage: '1. Proposal Intake', detail: 'Technical completeness check on outline, contributors, and sample chapter.' },
      { stage: '2. Commissioning Screening', detail: 'Subject Editor evaluates scope fit and portfolio overlap.' },
      { stage: '3. External Referee Review', detail: 'Anonymized or attributed peer assessment of proposal and sample material.' },
      { stage: '4. Decision & Contracting', detail: 'Publication decisions and formal contracts remain strictly subject to publisher approval.' },
    ],
    checklist: [
      'Verify word count and chapter counts are realistic.',
      'Upload at least one completed sample chapter.',
      'Confirm permission obligations for any adapted third-party tables or figures.',
      'Disclose any simultaneous consideration or AI-assisted writing tools.',
    ],
    topicsExplained: [
      {
        heading: 'Book Proposal Preparation & Scope',
        summary: 'Define the book identity early—research monographs prioritize novel inquiry, whereas textbooks emphasize pedagogy, problem sets, and syllabi fit.',
      },
      {
        heading: 'Market & Competing Literature',
        summary: 'List 3–5 existing titles by major publishers and clarify specifically what methodological updates, datasets, or curricular gaps your book supplies.',
      },
      {
        heading: 'Permissions, Copyright & Ethics',
        summary: 'Authors/editors remain responsible for securing reproduction licenses for previously published charts, photographs, or extended excerpts prior to final delivery.',
      },
      {
        heading: 'Image Quality & Supplementary Code',
        summary: 'Indicate whether figures require print color or can be published grayscale in print and full color online, and note open GitHub/Zenodo repositories where applicable.',
      },
    ],
    faqs: [
      {
        id: 'book-faq-1',
        title: 'Do I need a complete manuscript before submitting a book proposal?',
        content: 'No. Typically 1–2 representative sample chapters alongside a complete chapter-by-chapter Table of Contents and proposal narrative are sufficient for commissioning evaluation.',
      },
      {
        id: 'book-faq-2',
        title: 'Does submitting a book proposal guarantee contract issuance?',
        content: 'No. All proposals undergo initial screening and editorial/external assessment, and formal acceptance is never guaranteed prior to written contract execution.',
      },
    ],
  },

  journals: {
    slug: 'journals',
    category: 'journal',
    eyebrow: 'Configurable Proposed Guidelines · Journals',
    title: 'New Journal & Transfer Proposal Guidelines',
    subtitle:
      'Proposed standards for scholarly societies, editorial boards, and institutions proposing to launch or transfer a peer-reviewed journal.',
    submitPath: '/submit-proposal/journal',
    landingPath: '/publish-with-us/journals',
    overview:
      'Launching or transferring an academic journal requires multi-year editorial commitment, geographically balanced peer-review governance, sustainable submission volume, and rigorous COPE-aligned ethics policies. These guidelines reflect configurable proposed Xilvora Ink evaluation criteria.',
    eligibility: [
      'Established scholars, learned societies, university consortiums, or existing society journals seeking a publishing partner or platform migration.',
      'Proposals must nominate a committed Editor-in-Chief and initial Associate/Advisory Editorial Board spanning multiple independent institutions.',
      'Proposed periodicals must articulate an enduring research niche distinct from existing saturation.',
    ],
    requiredInformation: [
      'Proposed title, ISO abbreviation, frequency, launch timeline, and publication model (Open Access, Hybrid, Subscription, or TBD).',
      'Detailed Aims & Scope, accepted article types, and competitive positioning relative to active journals.',
      'Nominated Editor-in-Chief and initial Editorial Board roster with institutional diversity and prior editorial credentials.',
      'Proposed peer-review model, COPE-aligned misconduct framework, plagiarism screening, and optional financial sustainability notes.',
    ],
    requiredDocuments: [
      'Comprehensive New Journal Proposal Dossier',
      'Aims & Scope Statement',
      'Proposed Editorial Board Spreadsheet (CSV/XLSX/DOCX)',
      'Editor-in-Chief Academic CV',
      'Proposed Peer Review, Ethics & Sustainability Policies (recommended)',
    ],
    formattingInstructions: [
      'Import board spreadsheets with standard columns (Name, Designation, Institution, Country, Email, Role, ORCID) or enter members interactively.',
      'Clearly separate proposed journal governance workflows from formal publisher-approved legal policies.',
      'Identify desired database indexing goals strictly as long-term aspirations—never as promised outcomes.',
    ],
    evaluationCriteria: [
      {
        criterion: 'Scope & Unmet Scholarly Demand',
        weightNote: 'Core Assessment',
        description: 'Demonstrated interdisciplinary or emerging field need backed by active research output.',
      },
      {
        criterion: 'Editorial Leadership Strength',
        weightNote: 'Core Assessment',
        description: 'Credibility, breadth, and international diversity of EIC and Associate Editors.',
      },
      {
        criterion: 'Integrity & Peer Review Governance',
        weightNote: 'Compliance Check',
        description: 'Clear conflict-of-interest barriers, similarity screening, and appeals handling.',
      },
      {
        criterion: '5-Year Sustainability & Volume',
        weightNote: 'Publishing Committee',
        description: 'Realistic pipeline for annual submissions, issue regularity, and institutional/APC funding.',
      },
    ],
    workflowSteps: [
      { stage: '1. Portfolio Screening', detail: 'Check for title conflicts, board completeness, and ethical charter alignment.' },
      { stage: '2. Editorial & Market Feasibility', detail: 'Portfolio directors assess submission supply and competitive saturation.' },
      { stage: '3. External Advisor Review', detail: 'Senior discipline advisors review scope, board diversity, and inaugural issue readiness.' },
      { stage: '4. Publishing Board Approval & Contracting', detail: 'Launch requires formal Board sign-off and signed Editor-in-Chief / Society agreement.' },
    ],
    checklist: [
      'Obtain written or email consent from every named Editorial Board candidate prior to listing.',
      'Specify realistic annual submission and publication targets for Years 1–3.',
      'Do not cite third-party database indexing (Scopus, Web of Science, PubMed) as guaranteed upon launch.',
    ],
    topicsExplained: [
      {
        heading: 'Editorial Board & EIC Qualifications',
        summary: 'Strong proposals demonstrate geographically distributed Associate Editors rather than concentration inside a single department or institution.',
      },
      {
        heading: 'Peer Review, Integrity & Retractions',
        summary: 'Detail referee minimums, COPE flowchart escalation for fabricated data or citation manipulation, and transparent correction mechanisms.',
      },
      {
        heading: 'Frequency, Sustainability & Open Access',
        summary: 'Explain whether articles publish continuously as accepted or in scheduled quarterly/bimonthly issues, along with APC waiver provisions.',
      },
    ],
    faqs: [
      {
        id: 'jour-faq-1',
        title: 'Can you guarantee Scopus or Web of Science indexing after launch?',
        content: 'No. External bibliographic databases evaluate journals independently years after regular publication history. Any indexing goal listed in a proposal is strictly aspirational.',
      },
      {
        id: 'jour-faq-2',
        title: 'Must proposed APC structures be finalized during submission?',
        content: 'No. Financial and Open Access parameters in Step 7 are configurable and discussed formally with publishing directors during editorial evaluation.',
      },
    ],
  },

  'conference-proceedings': {
    slug: 'conference-proceedings',
    category: 'conference',
    eyebrow: 'Configurable Proposed Guidelines · Conferences',
    title: 'Conference Proceedings Partnership Guidelines',
    subtitle:
      'Proposed evaluation standards for conference General Chairs, Program Chairs, and societies seeking peer-reviewed proceedings publication.',
    submitPath: '/submit-proposal/conference',
    landingPath: '/publish-with-us/conference-proceedings',
    overview:
      'Scholarly conference proceedings carry permanent archival value when backed by transparent peer review, credible organizing committees, and rigorous plagiarism screening. These configurable Xilvora Ink guidelines do not claim equivalence with IEEE Xplore, SpringerLink, or any external indexing service.',
    eligibility: [
      'International or national academic conferences, technical symposia, workshops, or society colloquia hosted by accredited universities or learned societies.',
      'Must implement formal independent peer review (minimum 2 reviewers per paper recommended) conducted prior to acceptance notifications.',
      'Both recurring conferences (with prior edition links) and rigorously structured first-edition events may apply.',
    ],
    requiredInformation: [
      'Conference title, acronym, edition, dates, venue/mode, submission/notification/camera-ready timeline, and host institution.',
      'Named General Chair, Program Chair, Publication Chair, Technical Tracks, and Program Committee size/affiliations.',
      'Peer-review methodology, plagiarism detection software/process, expected submissions vs. accepted count (supplied only by organizers—never fabricated), and volume page estimates.',
    ],
    requiredDocuments: [
      'Detailed Conference Proposal Narrative',
      'Official Call for Papers (CFP)',
      'Organizing Committee & Technical Program Committee (TPC) Rosters',
      'Written Peer Review & Acceptance Guidelines',
      'Previous Proceedings / Sample Papers (if recurring or available)',
    ],
    formattingInstructions: [
      'Supply realistic conference timelines permitting at least 6–8 weeks between submission deadline and camera-ready collection.',
      'Collect verified author consent and publication agreements before transmitting final camera-ready packages.',
      'Ensure camera-ready templates enforce uniform margins, legible figures, complete references, and author ORCID metadata.',
    ],
    evaluationCriteria: [
      {
        criterion: 'Event & Organizer Legitimacy',
        weightNote: 'Core Assessment',
        description: 'Verification of host institution, committee credentials, and absence of predatory conference patterns.',
      },
      {
        criterion: 'Peer Review Rigor & Plagiarism Controls',
        weightNote: 'Core Assessment',
        description: 'Multi-reviewer ratio, conflict-of-interest isolation, and documented similarity screening.',
      },
      {
        criterion: 'Technical Track Coherence & Quality',
        weightNote: 'Editorial Review',
        description: 'Clear thematic focus and realistic volume length / acceptance discipline.',
      },
      {
        criterion: 'Production Readiness',
        weightNote: 'Technical Check',
        description: 'Schedule feasibility, camera-ready workflow, and permissions governance.',
      },
    ],
    workflowSteps: [
      { stage: '1. Event Legitimacy & Screening', detail: 'Validate organizing institution, domain, committee rosters, and timeline.' },
      { stage: '2. Editorial & Technical Quality Assessment', detail: 'Evaluate review rubric, TPC breadth, and sample paper standards.' },
      { stage: '3. Conditional Partnership / Decision', detail: 'Partnership acceptance remains subject to formal agreement and post-conference quality audit.' },
      { stage: '4. Camera-Ready Inspection & Publication', detail: 'Publisher retains right to withhold individual papers failing quality or similarity checks.' },
    ],
    checklist: [
      'Confirm at least 2 independent external reviewers per submission.',
      'Upload both Organizing Committee and Technical Program Committee rosters.',
      'Avoid claiming guaranteed Scopus, Web of Science, or IEEE Xplore inclusion on conference websites prior to formal eligibility.',
    ],
    topicsExplained: [
      {
        heading: 'Acceptance Rate Reporting',
        summary: 'Organizers supply historical or anticipated acceptance figures solely as organizer estimates; Xilvora Ink never fabricates acceptance percentages.',
      },
      {
        heading: 'Plagiarism Screening & Quality Audits',
        summary: 'Even after a proceedings agreement is signed, individual manuscripts failing similarity checks, language clarity, or review verification may be excluded.',
      },
    ],
    faqs: [
      {
        id: 'conf-faq-1',
        title: 'Does an approved conference proposal guarantee inclusion in Scopus or IEEE Xplore?',
        content: 'No. Indexing in external databases or partner platforms is determined independently by those services under their own evaluation criteria. No indexing outcome is guaranteed.',
      },
      {
        id: 'conf-faq-2',
        title: 'Can first-edition conferences submit a proceedings proposal?',
        content: 'Yes. Step 4 (Previous Conference History) is optional for first-edition conferences; simply ensure organizing institutional endorsement and TPC rosters are strong.',
      },
    ],
  },
};

export const PROPOSAL_TEMPLATES: ProposalTemplateFile[] = [
  // BOOKS (5 templates)
  {
    id: 'tpl-book-proposal',
    category: 'book',
    title: 'Book Proposal Template',
    description: 'Comprehensive narrative guide for Research Monographs, Textbooks, and Reference Works.',
    fileName: 'Xilvora-Ink-Book-Proposal-Template.txt',
    mimeType: 'text/plain;charset=utf-8',
    content: [
      'XILVORA INK — BOOK PROPOSAL TEMPLATE (PROPOSED GUIDELINES DEMO)',
      '==================================================================',
      'SECTION 1: BOOK METADATA',
      '- Proposed Title & Subtitle:',
      '- Book Type (Monograph / Textbook / Reference / Handbook):',
      '- Primary & Secondary Subject Disciplines:',
      '- Estimated Word Count / Pages / Chapters / Target Delivery Date:',
      '',
      'SECTION 2: LEAD AUTHOR(S) / VOLUME EDITOR(S)',
      '- Name, Academic Title, Department, Institution, Country, Official Email, ORCID:',
      '- Brief Biography (100–200 words highlighting prior publications):',
      '',
      'SECTION 3: EXECUTIVE SUMMARY & SCHOLARLY RATIONALE',
      '- Main research problem and originality compared with existing titles:',
      '- Intended primary/secondary readership & recommended courses:',
      '',
      'SECTION 4: ANNOTATED TABLE OF CONTENTS (ATTACH SPREADSHEET OR OUTLINE BELOW)',
      '- Ch. 1: Title | Author | ~Words | 1-paragraph summary',
      '',
      'SECTION 5: MARKET & COMPETING BOOKS',
      '- List 3–5 competing titles (Author, Publisher, Year) & how this book differs:',
      '',
      'Note: Submission does not guarantee acceptance. Agreements are subject to formal publisher review.',
    ].join('\n'),
  },
  {
    id: 'tpl-book-edited',
    category: 'book',
    title: 'Edited Volume Proposal Template',
    description: 'Tailored outline for multi-author edited collections highlighting chapter curation & contributor confirmations.',
    fileName: 'Xilvora-Ink-Edited-Volume-Proposal-Template.txt',
    mimeType: 'text/plain;charset=utf-8',
    content: [
      'XILVORA INK — EDITED VOLUME PROPOSAL TEMPLATE',
      '==============================================',
      '1. Volume Title & Unifying Editorial Theme',
      '2. Lead & Co-Editors (include prior edited-volume experience)',
      '3. Editorial Quality Plan (how consistency & peer review across contributed chapters will be managed)',
      '4. Chapter Roster (Chapter #, Title, Confirmed/Invited Contributors, Target Word Count, 100-word Abstract)',
      '5. Contributor Balance (geographical and institutional diversity)',
    ].join('\n'),
  },
  {
    id: 'tpl-book-sample-chapter',
    category: 'book',
    title: 'Sample Chapter Guidelines',
    description: 'Formatting, figure resolution, equation clarity, and citation instructions for sample chapter uploads.',
    fileName: 'Xilvora-Ink-Sample-Chapter-Guidelines.txt',
    mimeType: 'text/plain;charset=utf-8',
    content: [
      'XILVORA INK — SAMPLE CHAPTER PREPARATION GUIDELINES',
      '===================================================',
      '- Recommended length: 4,000 to 9,000 words (one representative core chapter; avoid submitting only a short Preface).',
      '- Include realistic section headings, equations, sample tables, and bibliography references.',
      '- Indicate all third-party figures requiring copyright permission with [PERMISSION NEEDED] markers.',
      '- Accepted upload formats: PDF or DOCX (max 25 MB).',
    ].join('\n'),
  },
  {
    id: 'tpl-book-cv',
    category: 'book',
    title: 'Author CV Template',
    description: 'Academic CV structure emphasizing publications, teaching experience, grants, and editorial service.',
    fileName: 'Xilvora-Ink-Author-CV-Template.txt',
    mimeType: 'text/plain;charset=utf-8',
    content: [
      'XILVORA INK — ACADEMIC AUTHOR / EDITOR CV TEMPLATE',
      '===================================================',
      'Full Name & Current Appointment:',
      'Department, Institution & Country:',
      'ORCID iD:',
      'Education (Degrees, Institutions, Years):',
      'Selected Books & Peer-Reviewed Articles (Last 5 Years):',
      'Courses Taught Relevant to This Proposal:',
      'Editorial Boards, Research Grants & Honors:',
    ].join('\n'),
  },
  {
    id: 'tpl-book-toc',
    category: 'book',
    title: 'Table of Contents Template (CSV)',
    description: 'Ready-to-import CSV spreadsheet that can also be uploaded directly inside Book Proposal Step 4.',
    fileName: 'Xilvora-Ink-Book-TOC-Template.csv',
    mimeType: 'text/csv;charset=utf-8',
    content: [
      'ChapterNumber,ChapterTitle,ChapterDescription,ChapterAuthor,EstimatedWordCount',
      '1,"Foundations and Motivation","Introduces core theoretical concepts, terminology, and historical context.","Dr. Jane Scholar",6500',
      '2,"Mathematical Formulations","Establishes formal notation and structural assumptions with worked examples.","Dr. Jane Scholar",7500',
      '3,"Empirical Case Studies & Benchmarks","Demonstrates reproducible workflows and comparative evaluation results.","Dr. Jane Scholar",8000',
    ].join('\n'),
  },

  // JOURNALS (5 templates)
  {
    id: 'tpl-journal-proposal',
    category: 'journal',
    title: 'New Journal Proposal Template',
    description: 'Complete master framework for proposing a new scholarly journal or society journal transfer.',
    fileName: 'Xilvora-Ink-New-Journal-Proposal-Template.txt',
    mimeType: 'text/plain;charset=utf-8',
    content: [
      'XILVORA INK — NEW JOURNAL PROPOSAL TEMPLATE',
      '===========================================',
      'PART A: Journal Title, Abbreviation, Frequency & Open Access Model',
      'PART B: Scientific Need, Research Gap & Competitive Landscape',
      'PART C: Proposed Editor-in-Chief & Geographically Balanced Editorial Board',
      'PART D: Peer Review Governance & COPE Ethics Commitment',
      'PART E: 3-Year Submission & Issue Pipeline Forecast',
      '',
      'Disclosure: Journal approval and long-term external indexing are never guaranteed.',
    ].join('\n'),
  },
  {
    id: 'tpl-journal-board',
    category: 'journal',
    title: 'Editorial Board Template (CSV)',
    description: 'Importable CSV roster formatted for direct upload into Journal Proposal Step 3.',
    fileName: 'Xilvora-Ink-Editorial-Board-Template.csv',
    mimeType: 'text/csv;charset=utf-8',
    content: [
      'FullName,Designation,Institution,Country,Email,ORCID,Role,ResearchAreas',
      '"Prof. Clara Linwood","Professor of ML","Northbridge Institute","United Kingdom","c.linwood@northbridge.example","0000-0000-0000-0001","Proposed Editor-in-Chief","Interpretable AI; Model Auditing"',
      '"Dr. Sanjay Kulkarni","Associate Professor","Western Engineering University","Canada","s.kulkarni@weu.example","0000-0000-0000-0014","Associate Editor","Trustworthy Systems; Formal Methods"',
      '"Prof. Mei-Ling Choy","Chair of Computing","Pacific Harbor Institute","Singapore","ml.choy@phi.example","0000-0000-0000-0008","Editorial Board Member","Multimodal Learning; Benchmarks"',
    ].join('\n'),
  },
  {
    id: 'tpl-journal-aims',
    category: 'journal',
    title: 'Aims and Scope Template',
    description: 'Checklist and structural draft for defining journal scope, article categories, and topical boundaries.',
    fileName: 'Xilvora-Ink-Aims-Scope-Template.txt',
    mimeType: 'text/plain;charset=utf-8',
    content: [
      'XILVORA INK — JOURNAL AIMS & SCOPE TEMPLATE',
      '============================================',
      '1. Core Mission Statement (100–150 words)',
      '2. Included Research Domains & Methodologies (5–10 bulleted themes)',
      '3. Accepted Article Types (Original Research, Review, Short Communication, Registered Report)',
      '4. Out-of-Scope Boundaries (clearly state topics not considered to reduce desk rejections)',
    ].join('\n'),
  },
  {
    id: 'tpl-journal-dev-plan',
    category: 'journal',
    title: 'Journal Development Plan',
    description: 'Operational roadmap covering Year 1–3 submission pipeline, commissioned special issues, and reviewer outreach.',
    fileName: 'Xilvora-Ink-Journal-Development-Plan.txt',
    mimeType: 'text/plain;charset=utf-8',
    content: [
      'XILVORA INK — JOURNAL DEVELOPMENT PLAN (3-YEAR ROADMAP)',
      '========================================================',
      'Year 1 Milestones: Inaugural Call for Papers, 2 curated Special Issues, 35+ expected submissions.',
      'Year 2 Milestones: Expanded international Associate Editor coverage, consistent issue cadence.',
      'Year 3 Milestones: Readiness audit for DOAJ / community transparency standards.',
    ].join('\n'),
  },
  {
    id: 'tpl-journal-policy',
    category: 'journal',
    title: 'Editorial Policy Template',
    description: 'Draft template covering peer-review anonymization, conflict-of-interest firewalls, and retraction standards.',
    fileName: 'Xilvora-Ink-Editorial-Policy-Template.txt',
    mimeType: 'text/plain;charset=utf-8',
    content: [
      'XILVORA INK — EDITORIAL & PEER REVIEW POLICY TEMPLATE',
      '======================================================',
      '- Peer Review Model: Double-Anonymized / Single-Anonymized (specify)',
      '- Conflict of Interest Guardrails: Submissions authored by editors are assigned to an independent handling editor.',
      '- Research Integrity: Mandatory similarity screening, ethics approval identifiers, and COPE retraction criteria.',
      'Note: Formal approved policy is established upon contract execution.',
    ].join('\n'),
  },

  // CONFERENCES (5 templates)
  {
    id: 'tpl-conf-proposal',
    category: 'conference',
    title: 'Conference Proceedings Proposal Template',
    description: 'Complete master template covering conference profile, organizer credentials, tracks, and review metrics.',
    fileName: 'Xilvora-Ink-Conference-Proceedings-Proposal.txt',
    mimeType: 'text/plain;charset=utf-8',
    content: [
      'XILVORA INK — CONFERENCE PROCEEDINGS PROPOSAL TEMPLATE',
      '=======================================================',
      '1. Event Title, Acronym, Edition, Venue & Official Domain',
      '2. Organizing Institution & General/Program/Publication Chairs',
      '3. Technical Tracks & Scope Overview',
      '4. Peer Review Protocol (minimum 2 reviewers/paper, TPC roster, similarity screening)',
      '5. Proceedings Volume Estimate (Papers, Pages, Target Date)',
      '',
      'Notice: Partnership approval and external database indexing are never guaranteed.',
    ].join('\n'),
  },
  {
    id: 'tpl-conf-cfp',
    category: 'conference',
    title: 'Call for Papers Template',
    description: 'Structured CFP announcement outline with tracks, critical dates, and ethical submission disclosures.',
    fileName: 'Xilvora-Ink-Conference-CFP-Template.txt',
    mimeType: 'text/plain;charset=utf-8',
    content: [
      'XILVORA INK — CONFERENCE CALL FOR PAPERS TEMPLATE',
      '==================================================',
      'Conference Title & Acronym:',
      'Dates & Location (Physical / Virtual / Hybrid):',
      'Technical Tracks & Topics of Interest:',
      'Important Dates (Submission Deadline / Notification / Camera-Ready):',
      'Peer Review & Originality Statement (No simultaneous submissions or fabricated data):',
    ].join('\n'),
  },
  {
    id: 'tpl-conf-committee',
    category: 'conference',
    title: 'Technical Committee Template (CSV)',
    description: 'Roster template capturing General/Program Chairs and Technical Program Committee reviewers.',
    fileName: 'Xilvora-Ink-Conference-Committee-Template.csv',
    mimeType: 'text/csv;charset=utf-8',
    content: [
      'Name,Role,Institution,Country,Designation,OfficialEmail',
      '"Prof. Tomas Valverde","General Chair","Andean Polytechnic Institute","Chile","Professor","t.valverde@api.example"',
      '"Dr. Amara Osei","Program Chair","Accra Medical Systems Center","Ghana","Senior Research Fellow","a.osei@amsc.example"',
      '"Prof. Henrik Lindstrom","Publication Chair","Meridian Valley University","Sweden","Chair of Systems","h.lindstrom@mvu.example"',
    ].join('\n'),
  },
  {
    id: 'tpl-conf-review',
    category: 'conference',
    title: 'Conference Review Policy Template',
    description: 'Written protocol governing double-blind/single-blind review criteria, plagiarism thresholds, and appeals.',
    fileName: 'Xilvora-Ink-Conference-Review-Policy.txt',
    mimeType: 'text/plain;charset=utf-8',
    content: [
      'XILVORA INK — CONFERENCE PEER REVIEW POLICY TEMPLATE',
      '=====================================================',
      '1. Review Assignment: Minimum 2 independent TPC referees per submission.',
      '2. Conflict of Interest Isolation: Same-institution and recent co-author conflicts masked prior to bidding.',
      '3. Similarity Check: Automated cross-check applied before review and prior to camera-ready acceptance.',
      '4. Publisher Audit Right: Publisher reserves the right to audit final review logs prior to publication.',
    ].join('\n'),
  },
  {
    id: 'tpl-conf-prep',
    category: 'conference',
    title: 'Proceedings Paper Preparation Guidelines',
    description: 'Camera-ready manuscript instructions covering two-column/one-column formatting, references, and consent.',
    fileName: 'Xilvora-Ink-Proceedings-Paper-Guidelines.txt',
    mimeType: 'text/plain;charset=utf-8',
    content: [
      'XILVORA INK — PROCEEDINGS PAPER PREPARATION GUIDELINES',
      '======================================================',
      '- Recommended paper length: 6–12 formatted pages for regular papers; 4 pages for short papers.',
      '- Every paper requires an Abstract (150–250 words), 4–6 Keywords, and complete Author ORCID metadata.',
      '- All accepted authors must sign publication license & originality forms prior to volume compilation.',
    ].join('\n'),
  },
];

export function downloadProposalTemplate(tpl: ProposalTemplateFile): void {
  const blob = new Blob([tpl.content], { type: tpl.mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = tpl.fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
