import type { AcademicEvent } from '@xilvoraink/contracts';

/** Whether an event has ended is worked out by the database, so it is not part of the seed. */
export type AcademicEventSeed = Omit<AcademicEvent, 'hasEnded'> & { startsAt: string; endsAt: string };

export const ACADEMIC_EVENTS: AcademicEventSeed[] = [
  {
    id: 'evt-01',
    slug: 'symposium-mechanistic-interpretability-2026',
    title: 'Annual Symposium on Mechanistic Interpretability & AI Auditing (Demo)',
    eventType: 'Symposium',
    dateLabel: 'October 14–16, 2026',
    startsAt: '2026-10-14T07:00:00Z',
    endsAt: '2026-10-16T16:00:00Z',
    location: 'ETH Campus Lecture Hall & Online Stream (Demonstration)',
    format: 'Hybrid',
    subjectSlugs: ['computer-science', 'artificial-intelligence', 'law-policy'],
    summary:
      'Three-day scholarly symposium bringing together machine learning researchers, legal scholars, and standards auditors to evaluate reproducible interpretability protocols.',
    speakers: ['Dr. Clara Linwood', 'Dr. Mei-Ling Choy', 'Prof. Samuel Brennan'],
    registrationOpen: true,
  },
  {
    id: 'evt-02',
    slug: 'author-workshop-open-artifacts-latex',
    title: 'Author Workshop: Reproducible Artifacts, Data Availability & LaTeX Preparation',
    eventType: 'Author Workshop',
    dateLabel: 'November 4, 2026 · 14:00 UTC',
    startsAt: '2026-11-04T14:00:00Z',
    endsAt: '2026-11-04T15:30:00Z',
    location: 'Online Interactive Session',
    format: 'Virtual',
    subjectSlugs: ['data-science', 'mathematics', 'engineering'],
    summary:
      'Hands-on editorial clinic covering structured abstracts, JATS XML readiness, code-capsule verification, and APC waiver eligibility for early-career researchers.',
    speakers: ['Prof. Arjun Deshmukh', 'Xilvora Ink Managing Editors'],
    registrationOpen: true,
  },
  {
    id: 'evt-03',
    slug: 'librarian-forum-counter-r5-kbart',
    title: 'University Library Forum: COUNTER R5.1 Analytics & Evidence-Based Acquisition',
    eventType: 'Editorial Forum',
    dateLabel: 'November 19, 2026 · 15:30 UTC',
    startsAt: '2026-11-19T15:30:00Z',
    endsAt: '2026-11-19T17:00:00Z',
    location: 'Virtual Consortia Briefing',
    format: 'Virtual',
    subjectSlugs: ['information-technology', 'humanities', 'business'],
    summary:
      'Practical walkthrough for acquisitions librarians and consortia negotiators on COUNTER TR_B1/TR_J1 metrics, KBART Phase II holdings, and Read & Publish agreements.',
    speakers: ['Xilvora Library Partnerships Desk (Demo)'],
    registrationOpen: true,
  },
  {
    id: 'evt-04',
    slug: 'webinar-clinical-ai-subgroup-equity',
    title: 'Translational Medicine Webinar: Subgroup Calibration in Clinical Diagnostics',
    eventType: 'Webinar',
    dateLabel: 'December 3, 2026 · 16:00 UTC',
    startsAt: '2026-12-03T16:00:00Z',
    endsAt: '2026-12-03T17:00:00Z',
    location: 'Online Broadcast',
    format: 'Virtual',
    subjectSlugs: ['medicine', 'medical-and-health-sciences', 'life-sciences'],
    summary:
      'Panel discussion examining multi-site clinical dataset validation, equitable risk calibration, and transparent reporting checklists.',
    speakers: ['Dr. Amara Osei', 'Dr. Farah Khoury'],
    registrationOpen: true,
  },
];
