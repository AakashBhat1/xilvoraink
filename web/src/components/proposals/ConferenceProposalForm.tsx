import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Save,
} from 'lucide-react';
import { useCatalogues } from '../../api/catalogue';
import { DOCUMENT_SLOTS_BY_CATEGORY } from '../../data/proposalGuidelines';
import {
  CONFERENCE_STEP_FIELDS,
  conferenceProposalSchema,
} from '@xilvoraink/contracts';
import type { ConferenceProposalData } from '@xilvoraink/contracts';
import { useProposalStore } from '../../store/useProposalStore';
import { useToast } from '../../context/ToastContext';
import { downloadProposalSummaryFile } from '../../services/proposalService';
import { ProposalStepper, type StepDefinition } from './ProposalStepper';
import { ProposalProgress } from './ProposalProgress';
import { TechnicalTrackBuilder } from './TechnicalTrackBuilder';
import { ConferenceCommitteeManager } from './ConferenceCommitteeManager';
import { DocumentUploader } from './DocumentUploader';
import { DeclarationChecklist } from './DeclarationChecklist';
import { ProposalPreview } from './ProposalPreview';
import {
  INPUT_CLASS,
  ProposalField,
  ProposalFormSection,
  TEXTAREA_CLASS,
} from './ProposalFieldControls';

const CONFERENCE_STEPS: StepDefinition[] = [
  { number: 1, title: 'Conference Details', description: 'Title, acronym, edition, dates & location' },
  { number: 2, title: 'Organizer Information', description: 'Host institution, Chairs & official contact' },
  { number: 3, title: 'Academic Profile & Tracks', description: 'Overview, scope & technical tracks' },
  { number: 4, title: 'Previous History', description: 'Prior editions archive (optional for 1st edition)' },
  { number: 5, title: 'Submission & Peer Review', description: 'Reviewers per paper, TPC & plagiarism process' },
  { number: 6, title: 'Proceedings Publication', description: 'Volume title, format, pages & target release' },
  { number: 7, title: 'Quality & Ethics', description: 'Integrity, AI disclosure & copyright consent' },
  { number: 8, title: 'Conference Committee', description: 'Program Chairs, Track Chairs & TPC roster' },
  { number: 9, title: 'Supporting Documents', description: 'CFP, committees, review policy & sample papers' },
  { number: 10, title: 'Final Review & Submit', description: 'Declarations, summary download & submit' },
];

function createDefaultConferenceData(): ConferenceProposalData {
  return {
    fullConferenceName: '',
    conferenceAcronym: '',
    editionNumber: '1st Edition',
    conferenceCategoryType: 'International Conference',
    conferenceTheme: '',
    mainSubject: 'artificial-intelligence',
    secondarySubjects: '',
    conferenceWebsite: '',
    conferenceStartDate: '2026-11-12',
    conferenceEndDate: '2026-11-14',
    submissionDeadline: '2026-07-15',
    notificationDate: '2026-09-01',
    cameraReadyDate: '2026-09-30',
    conferenceLocation: '',
    country: '',
    conferenceMode: 'Hybrid',
    conferenceFrequency: 'Annual',
    organizingInstitution: '',
    department: '',
    conferenceChair: '',
    generalChair: '',
    programChair: '',
    publicationChair: '',
    conferenceSecretary: '',
    officialEmail: '',
    institutionalWebsite: '',
    contactNumber: '',
    organizerCountry: '',
    conferenceOverview: '',
    objectives: '',
    scope: '',
    researchThemes: '',
    technicalTracks: [
      {
        id: 'trk-init-1',
        trackTitle: 'Track 1: Core Systems & Foundations',
        description: '',
        researchAreas: '',
        trackChair: '',
      },
    ],
    expectedParticipants: 180,
    targetAudience: '',
    academicSignificance: '',
    expectedInternationalParticipation: '',
    previousEditions: '',
    previousLocations: '',
    previousPublicationPartners: '',
    previousProceedingsTitles: '',
    previousIdentifiersNote: '',
    previousAttendance: '',
    previousAcceptedPapers: '',
    previousPublicationLinks: '',
    expectedSubmissions: 100,
    expectedAcceptedPapers: 35,
    expectedAcceptanceRateInput: '',
    expectedAttendees: 180,
    peerReviewMethod: 'Double-Blind Peer Review',
    minimumReviewersPerPaper: 2,
    reviewerSelectionProcess: '',
    plagiarismScreeningMethod: '',
    conflictOfInterestManagement: '',
    programCommitteeSize: 30,
    cameraReadyProcess: '',
    reviewPlatformDetails: '',
    reviewPolicyNotes: '',
    proposedProceedingsTitle: '',
    proceedingsType: 'Conference Proceedings',
    otherProceedingsTypeSpecify: '',
    proposedPublicationFormat: 'Digital and Print',
    estimatedPapersCount: 35,
    estimatedTotalPages: 380,
    numberOfVolumes: 1,
    expectedPublicationDate: '2026-12-15',
    proposedEditorialStructure: '',
    publicationLanguage: 'English',
    subjectClassification: '',
    peerReviewGuidelines: '',
    publicationEthicsStatement: '',
    plagiarismScreeningProcess: '',
    researchIntegrityGuidelines: '',
    copyrightCollectionProcess: '',
    authorConsentProcess: '',
    permissionsManagement: '',
    aiUseDisclosurePolicy: '',
    conflictOfInterestDeclaration: '',
    retractionAndCorrectionProcedures: '',
    committeeMembers: [
      {
        id: 'cc-init-1',
        name: '',
        institution: '',
        country: '',
        designation: '',
        officialEmail: '',
        role: 'General Chair',
        biography: '',
      },
      {
        id: 'cc-init-2',
        name: '',
        institution: '',
        country: '',
        designation: '',
        officialEmail: '',
        role: 'Program Chair',
        biography: '',
      },
    ],
    documents: [],
    declarations: {
      publisherIndependentAssessmentAccepted: false,
      accuracyConfirmed: false,
      plagiarismAndEthicsCommitted: false,
      noIndexingGuaranteeAcknowledged: false,
      privacyConsentConfirmed: false,
    },
  };
}

export function ConferenceProposalForm() {
  const [allSubjects] = useCatalogues('subjects');
  const prefersReducedMotion = useReducedMotion();
  const { showToast } = useToast();

  const conferenceDraft = useProposalStore((s) => s.conferenceDraft);
  const saveConferenceDraft = useProposalStore((s) => s.saveConferenceDraft);
  const clearConferenceDraft = useProposalStore((s) => s.clearConferenceDraft);
  const submitConferenceProposal = useProposalStore(
    (s) => s.submitConferenceProposal,
  );

  const [step, setStep] = useState<number>(conferenceDraft?.step ?? 1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [submittedRefId, setSubmittedRefId] = useState<string | null>(null);

  const form = useForm<ConferenceProposalData>({
    resolver: zodResolver(conferenceProposalSchema) as never,
    defaultValues: conferenceDraft?.data ?? createDefaultConferenceData(),
    mode: 'onBlur',
  });

  const {
    register,
    watch,
    setValue,
    getValues,
    trigger,
    reset,
    formState: { errors },
  } = form;

  const watched = watch();
  const activeStepDef =
    CONFERENCE_STEPS.find((s) => s.number === step) ?? CONFERENCE_STEPS[0];

  const handleSaveDraft = () => {
    saveConferenceDraft(step, getValues());
    showToast({
      variant: 'success',
      title: 'Conference Proposal Draft Saved',
      message: `Saved locally at Step ${step}.`,
    });
  };

  const handleReset = () => {
    clearConferenceDraft();
    reset(createDefaultConferenceData());
    setStep(1);
    setCompletedSteps([]);
  };

  const goNext = async () => {
    const fields =
      CONFERENCE_STEP_FIELDS[step] as Array<keyof ConferenceProposalData>;
    const valid = fields ? await trigger(fields) : true;
    if (!valid) {
      showToast({
        variant: 'error',
        title: 'Incomplete Conference Step Fields',
        message: 'Resolve validation highlights before proceeding.',
      });
      return;
    }
    setCompletedSteps((p) => (p.includes(step) ? p : [...p, step]));
    const next = Math.min(10, step + 1);
    setStep(next);
    saveConferenceDraft(next, getValues());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goPrevious = () => {
    setStep((s) => Math.max(1, s - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDownloadSummary = () => {
    const vals = getValues();
    downloadProposalSummaryFile({
      referenceId: submittedRefId ?? 'CONF-DRAFT-PREVIEW',
      category: 'conference',
      title: vals.fullConferenceName || 'Draft Conference Proposal',
      proposerName: vals.conferenceChair || 'Organizer',
      proposerEmail: vals.officialEmail || '',
      submittedAt: new Date().toISOString(),
      lastUpdatedAt: new Date().toISOString(),
      status: 'Draft',
      editorialDepartment: 'Conference Proceedings & Symposia Desk (Demo)',
      currentStage: `Draft Preview (Step ${step})`,
      pendingRequirements: [],
      assignedReviewers: [],
      statusHistory: [],
      comments: [],
      decisions: [],
      reviews: [],
      isSimulated: true,
      data: vals,
    });
  };

  const handleFinalSubmit = async () => {
    const valid = await trigger();
    if (!valid) {
      showToast({
        variant: 'error',
        title: 'Validation Incomplete',
        message: 'Check earlier steps before submitting.',
      });
      return;
    }
    const refId = submitConferenceProposal(getValues());
    setSubmittedRefId(refId);
    showToast({
      variant: 'success',
      title: `Conference Proposal Logged: ${refId}`,
      message: 'Stored locally in your proposal tracker.',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (submittedRefId) {
    return (
      <div className="mx-auto max-w-3xl rounded-card border border-border bg-page p-8 shadow-ambient sm:p-10">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-lime text-ink">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-2xl font-bold text-ink sm:text-3xl">
          Conference Proceedings Proposal Submitted (Demo)
        </h2>
        <p className="mt-2 font-editorial text-base text-charcoal">
          Assigned reference ID:{' '}
          <strong className="font-mono text-ink">{submittedRefId}</strong>.
        </p>
        <div className="mt-5 rounded-card border border-border bg-surface p-4 text-xs leading-relaxed text-charcoal">
          Notice: Publication partnership and external indexing (IEEE Xplore, SpringerLink, Scopus, Web of Science) are never guaranteed and remain subject to independent editorial &amp; post-conference quality audit.
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to={`/proposal-tracking/${submittedRefId}`}
            className="inline-flex min-h-[44px] items-center rounded-full bg-lime px-6 py-2.5 text-sm font-bold text-ink hover:bg-lime-hover"
          >
            Track Proposal {submittedRefId} →
          </Link>
          <Link
            to="/publish-with-us"
            className="inline-flex min-h-[44px] items-center rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-ink hover:border-ink"
          >
            Back to Publish With Us
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="lg:hidden">
        <ProposalProgress
          currentStep={step}
          totalSteps={10}
          stepTitle={activeStepDef.title}
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-[280px_1fr] lg:items-start">
        <aside className="hidden space-y-4 lg:sticky lg:top-[116px] lg:block">
          <div className="rounded-card border border-border bg-surface p-4">
            <ProposalStepper
              steps={CONFERENCE_STEPS}
              currentStep={step}
              completedSteps={completedSteps}
              onStepSelect={(n) => setStep(n)}
            />
          </div>
          <div className="rounded-card border border-border bg-page p-4 text-[11px] leading-relaxed text-muted">
            Does not imply automatic acceptance or indexing in Scopus, Web of Science, IEEE Xplore, or SpringerLink.
          </div>
        </aside>

        <form
          onSubmit={(e) => e.preventDefault()}
          className="min-w-0 rounded-card border border-border bg-page p-5 shadow-ambient sm:p-8"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <span className="rounded-full bg-surface-soft px-3 py-1 text-xs font-bold text-ink">
              Conference Proceedings Proposal · Step {step} of 10
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSaveDraft}
                className="inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-1.5 text-xs font-semibold text-ink hover:border-ink"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Save Draft</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium text-muted hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
            >
              {step === 1 && (
                <ProposalFormSection
                  title="Step 1 — Conference Details & Schedule"
                  subtitle="Provide conference naming, event type, dates, submission milestones, and attendance format."
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <ProposalField
                        label="Full Conference Name"
                        required
                        error={errors.fullConferenceName?.message}
                      >
                        <input
                          {...register('fullConferenceName')}
                          placeholder="e.g., International Symposium on Resilient Autonomous Systems"
                          className={INPUT_CLASS}
                        />
                      </ProposalField>
                    </div>

                    <ProposalField
                      label="Conference Acronym"
                      required
                      error={errors.conferenceAcronym?.message}
                    >
                      <input
                        {...register('conferenceAcronym')}
                        placeholder="e.g., ISRAS 2026"
                        className={INPUT_CLASS}
                      />
                    </ProposalField>

                    <ProposalField
                      label="Edition Number"
                      required
                      error={errors.editionNumber?.message}
                    >
                      <input
                        {...register('editionNumber')}
                        placeholder="e.g., 4th Edition"
                        className={INPUT_CLASS}
                      />
                    </ProposalField>

                    <ProposalField
                      label="Conference Classification"
                      required
                      error={errors.conferenceCategoryType?.message}
                    >
                      <select
                        {...register('conferenceCategoryType')}
                        className={INPUT_CLASS}
                      >
                        {[
                          'International Conference',
                          'National Conference',
                          'Academic Symposium',
                          'Technical Workshop',
                          'Research Colloquium',
                          'Recurring Conference Series',
                          'Institutionally Organized Event',
                        ].map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </ProposalField>

                    <ProposalField
                      label="Conference Mode & Frequency"
                      required
                    >
                      <div className="grid grid-cols-2 gap-2">
                        <select {...register('conferenceMode')} className={INPUT_CLASS}>
                          <option value="Physical">Physical</option>
                          <option value="Virtual">Virtual</option>
                          <option value="Hybrid">Hybrid</option>
                        </select>
                        <select {...register('conferenceFrequency')} className={INPUT_CLASS}>
                          <option value="First Edition">First Edition</option>
                          <option value="Annual">Annual</option>
                          <option value="Biannual">Biannual</option>
                          <option value="Recurring">Recurring</option>
                          <option value="One-Time Event">One-Time Event</option>
                        </select>
                      </div>
                    </ProposalField>

                    <div className="sm:col-span-2">
                      <ProposalField
                        label="Conference Theme"
                        required
                        error={errors.conferenceTheme?.message}
                      >
                        <input {...register('conferenceTheme')} className={INPUT_CLASS} />
                      </ProposalField>
                    </div>

                    <ProposalField
                      label="Main Subject Discipline"
                      required
                      error={errors.mainSubject?.message}
                    >
                      <select {...register('mainSubject')} className={INPUT_CLASS}>
                        {allSubjects.map((s) => (
                          <option key={s.slug} value={s.slug}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </ProposalField>

                    <ProposalField label="Conference Website (If Live)">
                      <input
                        {...register('conferenceWebsite')}
                        placeholder="https://conference.university.edu"
                        className={INPUT_CLASS}
                      />
                    </ProposalField>

                    <ProposalField
                      label="Conference Location / City"
                      required
                      error={errors.conferenceLocation?.message}
                    >
                      <input {...register('conferenceLocation')} className={INPUT_CLASS} />
                    </ProposalField>

                    <ProposalField
                      label="Host Country"
                      required
                      error={errors.country?.message}
                    >
                      <input {...register('country')} className={INPUT_CLASS} />
                    </ProposalField>

                    <ProposalField
                      label="Conference Start Date"
                      required
                      error={errors.conferenceStartDate?.message}
                    >
                      <input type="date" {...register('conferenceStartDate')} className={INPUT_CLASS} />
                    </ProposalField>

                    <ProposalField
                      label="Conference End Date"
                      required
                      error={errors.conferenceEndDate?.message}
                    >
                      <input type="date" {...register('conferenceEndDate')} className={INPUT_CLASS} />
                    </ProposalField>

                    <ProposalField
                      label="Paper Submission Deadline"
                      required
                      error={errors.submissionDeadline?.message}
                    >
                      <input type="date" {...register('submissionDeadline')} className={INPUT_CLASS} />
                    </ProposalField>

                    <div className="grid grid-cols-2 gap-2">
                      <ProposalField
                        label="Notification Date"
                        required
                        error={errors.notificationDate?.message}
                      >
                        <input type="date" {...register('notificationDate')} className={INPUT_CLASS} />
                      </ProposalField>
                      <ProposalField
                        label="Camera-Ready Date"
                        required
                        error={errors.cameraReadyDate?.message}
                      >
                        <input type="date" {...register('cameraReadyDate')} className={INPUT_CLASS} />
                      </ProposalField>
                    </div>
                  </div>
                </ProposalFormSection>
              )}

              {step === 2 && (
                <ProposalFormSection
                  title="Step 2 — Organizing Institution & Chairs"
                  subtitle="Provide verified university or learned society details and executive leadership contacts."
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <ProposalField
                      label="Organizing Institution"
                      required
                      error={errors.organizingInstitution?.message}
                    >
                      <input {...register('organizingInstitution')} className={INPUT_CLASS} />
                    </ProposalField>
                    <ProposalField
                      label="Department / Host Faculty"
                      required
                      error={errors.department?.message}
                    >
                      <input {...register('department')} className={INPUT_CLASS} />
                    </ProposalField>
                    <ProposalField
                      label="Conference Chair"
                      required
                      error={errors.conferenceChair?.message}
                    >
                      <input {...register('conferenceChair')} className={INPUT_CLASS} />
                    </ProposalField>
                    <ProposalField
                      label="General Chair"
                      required
                      error={errors.generalChair?.message}
                    >
                      <input {...register('generalChair')} className={INPUT_CLASS} />
                    </ProposalField>
                    <ProposalField
                      label="Program Chair"
                      required
                      error={errors.programChair?.message}
                    >
                      <input {...register('programChair')} className={INPUT_CLASS} />
                    </ProposalField>
                    <ProposalField
                      label="Publication Chair"
                      required
                      error={errors.publicationChair?.message}
                    >
                      <input {...register('publicationChair')} className={INPUT_CLASS} />
                    </ProposalField>
                    <ProposalField label="Conference Secretary (Optional)">
                      <input {...register('conferenceSecretary')} className={INPUT_CLASS} />
                    </ProposalField>
                    <ProposalField
                      label="Official Institutional Email"
                      required
                      error={errors.officialEmail?.message}
                    >
                      <input type="email" {...register('officialEmail')} className={INPUT_CLASS} />
                    </ProposalField>
                    <ProposalField
                      label="Contact Number"
                      required
                      error={errors.contactNumber?.message}
                    >
                      <input {...register('contactNumber')} className={INPUT_CLASS} />
                    </ProposalField>
                    <ProposalField
                      label="Organizer Country"
                      required
                      error={errors.organizerCountry?.message}
                    >
                      <input {...register('organizerCountry')} className={INPUT_CLASS} />
                    </ProposalField>
                    <div className="sm:col-span-2">
                      <ProposalField label="Institutional Host Website">
                        <input {...register('institutionalWebsite')} className={INPUT_CLASS} />
                      </ProposalField>
                    </div>
                  </div>
                </ProposalFormSection>
              )}

              {step === 3 && (
                <ProposalFormSection
                  title="Step 3 — Academic Profile & Technical Tracks"
                  subtitle="Define conference scope, themes, expected international participation, and structured technical tracks."
                >
                  <div className="space-y-5">
                    <ProposalField
                      label="Conference Overview"
                      required
                      error={errors.conferenceOverview?.message}
                    >
                      <textarea rows={3} {...register('conferenceOverview')} className={TEXTAREA_CLASS} />
                    </ProposalField>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <ProposalField
                        label="Scientific Objectives"
                        required
                        error={errors.objectives?.message}
                      >
                        <textarea rows={3} {...register('objectives')} className={TEXTAREA_CLASS} />
                      </ProposalField>
                      <ProposalField
                        label="Scope & Call for Papers Boundaries"
                        required
                        error={errors.scope?.message}
                      >
                        <textarea rows={3} {...register('scope')} className={TEXTAREA_CLASS} />
                      </ProposalField>
                      <ProposalField
                        label="Research Themes"
                        required
                        error={errors.researchThemes?.message}
                      >
                        <input {...register('researchThemes')} className={INPUT_CLASS} />
                      </ProposalField>
                      <ProposalField
                        label="Expected Total Participants"
                        required
                        error={errors.expectedParticipants?.message}
                      >
                        <input type="number" {...register('expectedParticipants')} className={INPUT_CLASS} />
                      </ProposalField>
                      <ProposalField
                        label="Target Audience"
                        required
                        error={errors.targetAudience?.message}
                      >
                        <input {...register('targetAudience')} className={INPUT_CLASS} />
                      </ProposalField>
                      <ProposalField
                        label="Expected International Participation"
                        required
                        error={errors.expectedInternationalParticipation?.message}
                      >
                        <input {...register('expectedInternationalParticipation')} className={INPUT_CLASS} />
                      </ProposalField>
                      <div className="sm:col-span-2">
                        <ProposalField
                          label="Academic Significance"
                          required
                          error={errors.academicSignificance?.message}
                        >
                          <textarea rows={2} {...register('academicSignificance')} className={TEXTAREA_CLASS} />
                        </ProposalField>
                      </div>
                    </div>

                    <div className="border-t border-border pt-5">
                      <TechnicalTrackBuilder
                        tracks={watched.technicalTracks}
                        onChange={(next) =>
                          setValue('technicalTracks', next, { shouldValidate: true })
                        }
                        errorMessage={
                          errors.technicalTracks?.message ||
                          errors.technicalTracks?.root?.message
                        }
                      />
                    </div>
                  </div>
                </ProposalFormSection>
              )}

              {step === 4 && (
                <ProposalFormSection
                  title="Step 4 — Previous Conference History"
                  subtitle={
                    watched.conferenceFrequency === 'First Edition'
                      ? 'Marked as First Edition: prior edition fields are optional and may be skipped.'
                      : 'For recurring conferences, summarize prior editions, locations, and published proceedings links.'
                  }
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <ProposalField label="Previous Conference Editions">
                      <input {...register('previousEditions')} placeholder="e.g., 1st–5th Editions (2021–2025)" className={INPUT_CLASS} />
                    </ProposalField>
                    <ProposalField label="Previous Locations">
                      <input {...register('previousLocations')} className={INPUT_CLASS} />
                    </ProposalField>
                    <ProposalField label="Previous Publication Partners">
                      <input {...register('previousPublicationPartners')} className={INPUT_CLASS} />
                    </ProposalField>
                    <ProposalField label="Previous Proceedings Titles">
                      <input {...register('previousProceedingsTitles')} className={INPUT_CLASS} />
                    </ProposalField>
                    <ProposalField label="Previous ISBN / ISSN / DOI (Organizer Supplied)">
                      <input {...register('previousIdentifiersNote')} className={INPUT_CLASS} />
                    </ProposalField>
                    <ProposalField label="Previous Attendance & Accepted Papers">
                      <input {...register('previousAcceptedPapers')} placeholder="e.g., 215 attendees / 42 papers (2025)" className={INPUT_CLASS} />
                    </ProposalField>
                    <div className="sm:col-span-2">
                      <ProposalField label="Previous Publication Archive Links">
                        <input {...register('previousPublicationLinks')} className={INPUT_CLASS} />
                      </ProposalField>
                    </div>
                  </div>
                </ProposalFormSection>
              )}

              {step === 5 && (
                <ProposalFormSection
                  title="Step 5 — Paper Submission & Peer Review Rigor"
                  subtitle="Specify review methodology, minimum referees per paper, plagiarism checks, and organizer acceptance estimates."
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <ProposalField
                      label="Expected Submissions"
                      required
                      error={errors.expectedSubmissions?.message}
                    >
                      <input type="number" {...register('expectedSubmissions')} className={INPUT_CLASS} />
                    </ProposalField>
                    <ProposalField
                      label="Expected Accepted Papers"
                      required
                      error={errors.expectedAcceptedPapers?.message}
                    >
                      <input type="number" {...register('expectedAcceptedPapers')} className={INPUT_CLASS} />
                    </ProposalField>
                    <ProposalField
                      label="Organizer Acceptance Rate Estimate (Leave blank if undetermined)"
                      helper="Must come directly from organizer projections — never fabricated."
                    >
                      <input {...register('expectedAcceptanceRateInput')} placeholder="e.g., ~30–35% organizer estimate" className={INPUT_CLASS} />
                    </ProposalField>
                    <ProposalField
                      label="Program Committee Size"
                      required
                      error={errors.programCommitteeSize?.message}
                    >
                      <input type="number" {...register('programCommitteeSize')} className={INPUT_CLASS} />
                    </ProposalField>
                    <ProposalField
                      label="Peer Review Method"
                      required
                      error={errors.peerReviewMethod?.message}
                    >
                      <select {...register('peerReviewMethod')} className={INPUT_CLASS}>
                        <option value="Double-Blind Peer Review">Double-Blind Peer Review</option>
                        <option value="Single-Blind Peer Review">Single-Blind Peer Review</option>
                        <option value="Program Committee Evaluation">Program Committee Evaluation</option>
                      </select>
                    </ProposalField>
                    <ProposalField
                      label="Minimum Reviewers per Paper"
                      required
                      error={errors.minimumReviewersPerPaper?.message}
                    >
                      <input type="number" min={2} {...register('minimumReviewersPerPaper')} className={INPUT_CLASS} />
                    </ProposalField>
                    <ProposalField
                      label="Reviewer Selection Process"
                      required
                      error={errors.reviewerSelectionProcess?.message}
                    >
                      <textarea rows={2} {...register('reviewerSelectionProcess')} className={TEXTAREA_CLASS} />
                    </ProposalField>
                    <ProposalField
                      label="Plagiarism Screening Method"
                      required
                      error={errors.plagiarismScreeningMethod?.message}
                    >
                      <textarea rows={2} {...register('plagiarismScreeningMethod')} className={TEXTAREA_CLASS} />
                    </ProposalField>
                    <ProposalField
                      label="Conflict of Interest Management"
                      required
                      error={errors.conflictOfInterestManagement?.message}
                    >
                      <textarea rows={2} {...register('conflictOfInterestManagement')} className={TEXTAREA_CLASS} />
                    </ProposalField>
                    <ProposalField
                      label="Camera-Ready Paper Verification Process"
                      required
                      error={errors.cameraReadyProcess?.message}
                    >
                      <textarea rows={2} {...register('cameraReadyProcess')} className={TEXTAREA_CLASS} />
                    </ProposalField>
                    <ProposalField label="Review Platform (e.g., CMT, EasyChair, HotCRP)">
                      <input {...register('reviewPlatformDetails')} className={INPUT_CLASS} />
                    </ProposalField>
                    <ProposalField label="Review Policy Notes">
                      <input {...register('reviewPolicyNotes')} className={INPUT_CLASS} />
                    </ProposalField>
                  </div>
                </ProposalFormSection>
              )}

              {step === 6 && (
                <ProposalFormSection
                  title="Step 6 — Proposed Proceedings Publication"
                  subtitle="Outline proceedings volume specifications, type, formats, volume estimates, and publication timeline."
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <ProposalField
                        label="Proposed Proceedings Title"
                        required
                        error={errors.proposedProceedingsTitle?.message}
                      >
                        <input {...register('proposedProceedingsTitle')} className={INPUT_CLASS} />
                      </ProposalField>
                    </div>
                    <ProposalField
                      label="Proceedings Type"
                      required
                      error={errors.proceedingsType?.message}
                    >
                      <select {...register('proceedingsType')} className={INPUT_CLASS}>
                        {[
                          'Conference Proceedings',
                          'Edited Proceedings Volume',
                          'Selected Extended Papers',
                          'Special Issue Proposal',
                          'Conference Book Series',
                          'Other',
                        ].map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </ProposalField>
                    <ProposalField
                      label="Proposed Publication Format"
                      required
                      error={errors.proposedPublicationFormat?.message}
                    >
                      <select {...register('proposedPublicationFormat')} className={INPUT_CLASS}>
                        <option value="Digital and Print">Digital and Print</option>
                        <option value="Digital">Digital Only</option>
                        <option value="Print">Print</option>
                      </select>
                    </ProposalField>

                    {watched.proceedingsType === 'Other' && (
                      <div className="sm:col-span-2">
                        <ProposalField label="Specify Proceedings Structure">
                          <input {...register('otherProceedingsTypeSpecify')} className={INPUT_CLASS} />
                        </ProposalField>
                      </div>
                    )}

                    <div className="grid grid-cols-3 gap-2 sm:col-span-2">
                      <ProposalField label="Est. Papers" required error={errors.estimatedPapersCount?.message}>
                        <input type="number" {...register('estimatedPapersCount')} className={INPUT_CLASS} />
                      </ProposalField>
                      <ProposalField label="Est. Pages" required error={errors.estimatedTotalPages?.message}>
                        <input type="number" {...register('estimatedTotalPages')} className={INPUT_CLASS} />
                      </ProposalField>
                      <ProposalField label="Volumes" required error={errors.numberOfVolumes?.message}>
                        <input type="number" min={1} {...register('numberOfVolumes')} className={INPUT_CLASS} />
                      </ProposalField>
                    </div>

                    <ProposalField
                      label="Expected Publication Date"
                      required
                      error={errors.expectedPublicationDate?.message}
                    >
                      <input type="date" {...register('expectedPublicationDate')} className={INPUT_CLASS} />
                    </ProposalField>
                    <ProposalField
                      label="Publication Language"
                      required
                      error={errors.publicationLanguage?.message}
                    >
                      <input {...register('publicationLanguage')} className={INPUT_CLASS} />
                    </ProposalField>
                    <ProposalField
                      label="Subject Classification"
                      required
                      error={errors.subjectClassification?.message}
                    >
                      <input {...register('subjectClassification')} className={INPUT_CLASS} />
                    </ProposalField>
                    <ProposalField
                      label="Proposed Editorial Structure"
                      required
                      error={errors.proposedEditorialStructure?.message}
                    >
                      <input {...register('proposedEditorialStructure')} className={INPUT_CLASS} />
                    </ProposalField>
                  </div>
                </ProposalFormSection>
              )}

              {step === 7 && (
                <ProposalFormSection
                  title="Step 7 — Publication Quality, Ethics & Integrity"
                  subtitle="Detail quality assurance controls. The publisher reserves independent audit rights prior to publication."
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <ProposalField label="Peer Review Guidelines" required error={errors.peerReviewGuidelines?.message}>
                      <textarea rows={2} {...register('peerReviewGuidelines')} className={TEXTAREA_CLASS} />
                    </ProposalField>
                    <ProposalField label="Publication Ethics Statement" required error={errors.publicationEthicsStatement?.message}>
                      <textarea rows={2} {...register('publicationEthicsStatement')} className={TEXTAREA_CLASS} />
                    </ProposalField>
                    <ProposalField label="Plagiarism Screening Process" required error={errors.plagiarismScreeningProcess?.message}>
                      <textarea rows={2} {...register('plagiarismScreeningProcess')} className={TEXTAREA_CLASS} />
                    </ProposalField>
                    <ProposalField label="Research Integrity Guidelines" required error={errors.researchIntegrityGuidelines?.message}>
                      <textarea rows={2} {...register('researchIntegrityGuidelines')} className={TEXTAREA_CLASS} />
                    </ProposalField>
                    <ProposalField label="Copyright Collection Process" required error={errors.copyrightCollectionProcess?.message}>
                      <textarea rows={2} {...register('copyrightCollectionProcess')} className={TEXTAREA_CLASS} />
                    </ProposalField>
                    <ProposalField label="Author Consent Process" required error={errors.authorConsentProcess?.message}>
                      <textarea rows={2} {...register('authorConsentProcess')} className={TEXTAREA_CLASS} />
                    </ProposalField>
                    <ProposalField label="Permissions Management" required error={errors.permissionsManagement?.message}>
                      <input {...register('permissionsManagement')} className={INPUT_CLASS} />
                    </ProposalField>
                    <ProposalField label="AI Use Disclosure Policy" required error={errors.aiUseDisclosurePolicy?.message}>
                      <input {...register('aiUseDisclosurePolicy')} className={INPUT_CLASS} />
                    </ProposalField>
                    <ProposalField label="Conflict of Interest Declaration" required error={errors.conflictOfInterestDeclaration?.message}>
                      <input {...register('conflictOfInterestDeclaration')} className={INPUT_CLASS} />
                    </ProposalField>
                    <ProposalField label="Retraction & Correction Procedures" required error={errors.retractionAndCorrectionProcedures?.message}>
                      <input {...register('retractionAndCorrectionProcedures')} className={INPUT_CLASS} />
                    </ProposalField>
                  </div>
                </ProposalFormSection>
              )}

              {step === 8 && (
                <ProposalFormSection
                  title="Step 8 — Organizing & Program Committee"
                  subtitle="List General Chairs, Program Chairs, Publication Chairs, Track Chairs, and TPC/Advisory members."
                >
                  <ConferenceCommitteeManager
                    members={watched.committeeMembers}
                    onChange={(next) =>
                      setValue('committeeMembers', next, { shouldValidate: true })
                    }
                    errorMessage={
                      errors.committeeMembers?.message ||
                      errors.committeeMembers?.root?.message
                    }
                  />
                </ProposalFormSection>
              )}

              {step === 9 && (
                <ProposalFormSection
                  title="Step 9 — Supporting Documents"
                  subtitle="Upload Conference Proposal, Brochure, Official CFP, Committee Rosters, Review Policy, and sample papers."
                >
                  <DocumentUploader
                    slots={DOCUMENT_SLOTS_BY_CATEGORY.conference}
                    documents={watched.documents}
                    onChange={(next) => setValue('documents', next)}
                  />
                </ProposalFormSection>
              )}

              {step === 10 && (
                <div className="space-y-8">
                  <ProposalFormSection
                    title="Step 10 — Declarations & Final Review"
                    subtitle="Confirm independent technical/editorial assessment rights, non-guarantee disclosures, and preview submission."
                  >
                    <DeclarationChecklist
                      items={[
                        {
                          key: 'publisherIndependentAssessmentAccepted',
                          label: 'Independent Technical & Editorial Assessment Right',
                          helperText: 'Acknowledge that the publisher performs independent quality screening and retains rights to decline substandard volumes or papers.',
                          checked: watched.declarations.publisherIndependentAssessmentAccepted,
                          onChange: (v) =>
                            setValue('declarations.publisherIndependentAssessmentAccepted', v, {
                              shouldValidate: true,
                            }),
                          error: errors.declarations?.publisherIndependentAssessmentAccepted?.message,
                        },
                        {
                          key: 'accuracyConfirmed',
                          label: 'Accuracy of Conference & Committee Information',
                          checked: watched.declarations.accuracyConfirmed,
                          onChange: (v) =>
                            setValue('declarations.accuracyConfirmed', v, {
                              shouldValidate: true,
                            }),
                          error: errors.declarations?.accuracyConfirmed?.message,
                        },
                        {
                          key: 'plagiarismAndEthicsCommitted',
                          label: 'Plagiarism Screening & Publication Ethics Commitment',
                          checked: watched.declarations.plagiarismAndEthicsCommitted,
                          onChange: (v) =>
                            setValue('declarations.plagiarismAndEthicsCommitted', v, {
                              shouldValidate: true,
                            }),
                          error: errors.declarations?.plagiarismAndEthicsCommitted?.message,
                        },
                        {
                          key: 'noIndexingGuaranteeAcknowledged',
                          label: 'No Guarantee of IEEE Xplore, SpringerLink, Scopus, or Web of Science Inclusion',
                          helperText: 'Publication partnership and indexing eligibility depend strictly on formal agreement and external indexing board evaluation.',
                          checked: watched.declarations.noIndexingGuaranteeAcknowledged,
                          onChange: (v) =>
                            setValue('declarations.noIndexingGuaranteeAcknowledged', v, {
                              shouldValidate: true,
                            }),
                          error: errors.declarations?.noIndexingGuaranteeAcknowledged?.message,
                        },
                        {
                          key: 'privacyConsentConfirmed',
                          label: 'Privacy & Local Demonstration Data Consent',
                          checked: watched.declarations.privacyConsentConfirmed,
                          onChange: (v) =>
                            setValue('declarations.privacyConsentConfirmed', v, {
                              shouldValidate: true,
                            }),
                          error: errors.declarations?.privacyConsentConfirmed?.message,
                        },
                      ]}
                    />
                  </ProposalFormSection>

                  <ProposalPreview
                    categoryLabel="Conference Proceedings Proposal"
                    proposalTitle={`${watched.fullConferenceName} (${watched.conferenceAcronym})`}
                    onEditStep={(s) => setStep(s)}
                    onSaveDraft={handleSaveDraft}
                    onDownloadSummary={handleDownloadSummary}
                    onSubmitFinal={handleFinalSubmit}
                    sections={[
                      {
                        stepNumber: 1,
                        title: 'Conference Details',
                        entries: [
                          { label: 'Event', value: `${watched.fullConferenceName} (${watched.conferenceAcronym})` },
                          { label: 'Mode & Frequency', value: `${watched.conferenceMode} · ${watched.conferenceFrequency}` },
                          { label: 'Dates', value: `${watched.conferenceStartDate} to ${watched.conferenceEndDate}` },
                          { label: 'Location', value: `${watched.conferenceLocation}, ${watched.country}` },
                        ],
                      },
                      {
                        stepNumber: 2,
                        title: 'Organizer Information',
                        entries: [
                          { label: 'Institution', value: `${watched.organizingInstitution} (${watched.department})` },
                          { label: 'Chairs', value: `General: ${watched.generalChair} · Program: ${watched.programChair}` },
                        ],
                      },
                      {
                        stepNumber: 3,
                        title: 'Technical Tracks',
                        entries: watched.technicalTracks.map((t, i) => ({
                          label: `Track ${i + 1}`,
                          value: `${t.trackTitle} (${t.trackChair})`,
                        })),
                      },
                      {
                        stepNumber: 5,
                        title: 'Review Protocol',
                        entries: [
                          { label: 'Method', value: `${watched.peerReviewMethod} (Min ${watched.minimumReviewersPerPaper} reviewers/paper)` },
                          { label: 'TPC Size', value: String(watched.programCommitteeSize) },
                        ],
                      },
                      {
                        stepNumber: 9,
                        title: 'Supporting Documents',
                        entries:
                          watched.documents.length > 0
                            ? watched.documents.map((d) => ({
                                label: d.slotLabel,
                                value: d.fileName,
                              }))
                            : [{ label: 'Attachments', value: 'None attached' }],
                      },
                    ]}
                  />
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6">
            <button
              type="button"
              onClick={goPrevious}
              disabled={step === 1}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-border px-5 py-2 text-sm font-semibold text-ink hover:border-ink disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Previous</span>
            </button>

            {step < 10 && (
              <button
                type="button"
                onClick={goNext}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-lime px-6 py-2 text-sm font-bold text-ink hover:bg-lime-hover"
              >
                <span>{step === 9 ? 'Review & Declarations' : 'Save & Continue'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
