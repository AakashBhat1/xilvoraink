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
  JOURNAL_STEP_FIELDS,
  journalProposalSchema,
} from '@xilvoraink/contracts';
import type {
  AcceptedManuscriptType,
  JournalProposalData,
} from '@xilvoraink/contracts';
import { useProposalStore } from '../../store/useProposalStore';
import { useToast } from '../../context/ToastContext';
import { downloadProposalSummaryFile } from '../../services/proposalService';
import { ProposalStepper, type StepDefinition } from './ProposalStepper';
import { ProposalProgress } from './ProposalProgress';
import { EditorialBoardManager } from './EditorialBoardManager';
import { DocumentUploader } from './DocumentUploader';
import { DeclarationChecklist } from './DeclarationChecklist';
import { ProposalPreview } from './ProposalPreview';
import {
  INPUT_CLASS,
  ProposalField,
  ProposalFormSection,
  TEXTAREA_CLASS,
} from './ProposalFieldControls';

const JOURNAL_STEPS: StepDefinition[] = [
  { number: 1, title: 'Journal Information', description: 'Title, abbreviation, frequency & launch window' },
  { number: 2, title: 'Scope & Objectives', description: 'Aims, manuscript types & community' },
  { number: 3, title: 'Editorial Leadership', description: 'Proposed EIC, Associate Editors & Board CSV' },
  { number: 4, title: 'Peer Review Model', description: 'Ethics, integrity & COI governance' },
  { number: 5, title: 'Operational Plan', description: 'Submission pipeline & Year 1–3 timeline' },
  { number: 6, title: 'Competitive Analysis', description: 'Existing venues, differentiation & aspirations' },
  { number: 7, title: 'Financial & OA Model', description: 'Configurable OA, waiver & sponsor notes' },
  { number: 8, title: 'Required Documents', description: 'Proposal dossier, board, EIC CV & policies' },
  { number: 9, title: 'Declarations & Review', description: 'Non-guarantee notices & final submit' },
];

const MANUSCRIPT_TYPES: AcceptedManuscriptType[] = [
  'Original Research Articles',
  'Review Articles',
  'Systematic Reviews',
  'Short Communications',
  'Case Studies',
  'Technical Notes',
  'Editorials',
  'Perspectives',
  'Letters',
  'Conference Special Issues',
];

function createDefaultJournalData(): JournalProposalData {
  return {
    proposedJournalTitle: '',
    alternativeJournalTitle: '',
    proposedAbbreviation: '',
    journalDescription: '',
    primarySubject: 'artificial-intelligence',
    secondarySubjects: '',
    keywords: '',
    publishingLanguage: 'English',
    publicationFrequency: 'Quarterly',
    publicationModel: 'Fully Open Access',
    proposedLaunchDate: '2027-01-15',
    aimsAndScope: '',
    researchAreas: '',
    scientificDisciplines: '',
    mainResearchThemes: '',
    intendedAudience: '',
    geographicalReach: 'Global',
    researchCommunityServed: '',
    acceptedManuscriptTypes: ['Original Research Articles', 'Review Articles'],
    uniqueContribution: '',
    noveltyComparedWithExisting: '',
    boardMembers: [
      {
        id: 'eb-init-1',
        fullName: '',
        academicDesignation: '',
        institution: '',
        country: '',
        officialEmail: '',
        orcid: '',
        researchAreas: '',
        academicBiography: '',
        proposedEditorialRole: 'Proposed Editor-in-Chief',
        relevantPublishingExperience: '',
      },
      {
        id: 'eb-init-2',
        fullName: '',
        academicDesignation: '',
        institution: '',
        country: '',
        officialEmail: '',
        orcid: '',
        researchAreas: '',
        academicBiography: '',
        proposedEditorialRole: 'Associate Editor',
        relevantPublishingExperience: '',
      },
    ],
    proposedPeerReviewModel: 'Double-Anonymized',
    otherPeerReviewSpecify: '',
    reviewerSelectionProcess: '',
    editorialDecisionProcess: '',
    conflictOfInterestManagement: '',
    researchEthicsFramework: '',
    plagiarismScreeningPolicy: '',
    retractionAndCorrectionPolicy: '',
    appealsAndComplaintsPolicy: '',
    dataAvailabilityPolicy: '',
    researchIntegrityPolicy: '',
    policyGovernanceAcknowledged: false,
    expectedSubmissionsPerYear: 80,
    expectedPublishedArticlesPerYear: 32,
    expectedIssuesPerYear: 4,
    estimatedEditorialWorkload: '',
    proposedPublicationTimeline: '',
    productionRequirements: '',
    editorialManagementResources: '',
    technicalRequirements: '',
    websiteRequirements: '',
    relatedExistingJournals: '',
    competingPublications: '',
    differentiation: '',
    researchGapAddressed: '',
    expectedAcademicImpact: '',
    intendedInternationalReach: '',
    targetResearchCommunities: '',
    supportingAcademicInstitutions: '',
    potentialSocietyPartnerships: '',
    aspirationalIndexingGoals: '',
    proposedOpenAccessModel: '',
    proposedApcStructure: '',
    fundingSources: '',
    institutionalSupport: '',
    societySponsorship: '',
    waiverAndDiscountPolicy: '',
    estimatedOperationalResources: '',
    documents: [],
    declarations: {
      informationAccuracyConfirmed: false,
      editorialBoardConsentConfirmed: false,
      competingInterestsDisclosed: false,
      publicationEthicsCommitment: false,
      copyrightLicensingAcknowledged: false,
      nonGuaranteeIndexingAcknowledged: false,
      privacyConsentConfirmed: false,
    },
  };
}

export function JournalProposalForm() {
  const [allSubjects] = useCatalogues('subjects');
  const prefersReducedMotion = useReducedMotion();
  const { showToast } = useToast();

  const journalDraft = useProposalStore((s) => s.journalDraft);
  const saveJournalDraft = useProposalStore((s) => s.saveJournalDraft);
  const clearJournalDraft = useProposalStore((s) => s.clearJournalDraft);
  const submitJournalProposal = useProposalStore((s) => s.submitJournalProposal);

  const [step, setStep] = useState<number>(journalDraft?.step ?? 1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [submittedRefId, setSubmittedRefId] = useState<string | null>(null);

  const form = useForm<JournalProposalData>({
    resolver: zodResolver(journalProposalSchema) as never,
    defaultValues: journalDraft?.data ?? createDefaultJournalData(),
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
  const activeStepDef = JOURNAL_STEPS.find((s) => s.number === step) ?? JOURNAL_STEPS[0];

  const handleSaveDraft = () => {
    saveJournalDraft(step, getValues());
    showToast({
      variant: 'success',
      title: 'Journal Proposal Draft Saved',
      message: `Saved locally at Step ${step}.`,
    });
  };

  const handleReset = () => {
    clearJournalDraft();
    reset(createDefaultJournalData());
    setStep(1);
    setCompletedSteps([]);
  };

  const goNext = async () => {
    const fields = JOURNAL_STEP_FIELDS[step] as Array<keyof JournalProposalData>;
    const valid = fields ? await trigger(fields) : true;
    if (!valid) {
      showToast({
        variant: 'error',
        title: 'Incomplete Journal Step Fields',
        message: 'Check validation prompts before proceeding.',
      });
      return;
    }
    setCompletedSteps((p) => (p.includes(step) ? p : [...p, step]));
    const next = Math.min(9, step + 1);
    setStep(next);
    saveJournalDraft(next, getValues());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goPrevious = () => {
    setStep((s) => Math.max(1, s - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDownloadSummary = () => {
    const vals = getValues();
    downloadProposalSummaryFile({
      referenceId: submittedRefId ?? 'JOUR-DRAFT-PREVIEW',
      category: 'journal',
      title: vals.proposedJournalTitle || 'Draft Journal Proposal',
      proposerName: vals.boardMembers[0]?.fullName || 'Proposed EIC',
      proposerEmail: vals.boardMembers[0]?.officialEmail || '',
      submittedAt: new Date().toISOString(),
      lastUpdatedAt: new Date().toISOString(),
      status: 'Draft',
      editorialDepartment: 'Journals Portfolio & Strategy Board (Demo)',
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
        title: 'Validation Required',
        message: 'Please complete required journal fields across earlier steps.',
      });
      return;
    }
    const refId = submitJournalProposal(getValues());
    setSubmittedRefId(refId);
    showToast({
      variant: 'success',
      title: `Journal Proposal Logged: ${refId}`,
      message: 'Recorded locally in demonstration proposal tracking.',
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
          New Journal Proposal Submitted (Demo)
        </h2>
        <p className="mt-2 font-editorial text-base text-charcoal">
          Assigned reference ID:{' '}
          <strong className="font-mono text-ink">{submittedRefId}</strong>.
        </p>
        <div className="mt-5 rounded-card border border-border bg-surface p-4 text-xs leading-relaxed text-charcoal">
          Notice: New journal launches undergo rigorous strategic, editorial leadership, and financial feasibility assessment. Neither launch approval nor future database indexing (Scopus, Web of Science, PubMed) is ever guaranteed.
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
          totalSteps={9}
          stepTitle={activeStepDef.title}
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-[280px_1fr] lg:items-start">
        <aside className="hidden space-y-4 lg:sticky lg:top-[116px] lg:block">
          <div className="rounded-card border border-border bg-surface p-4">
            <ProposalStepper
              steps={JOURNAL_STEPS}
              currentStep={step}
              completedSteps={completedSteps}
              onStepSelect={(n) => setStep(n)}
            />
          </div>
          <div className="rounded-card border border-border bg-page p-4 text-[11px] leading-relaxed text-muted">
            Journal approvals require formal Publishing Board review. Indexing in third-party databases is never guaranteed.
          </div>
        </aside>

        <form
          onSubmit={(e) => e.preventDefault()}
          className="min-w-0 rounded-card border border-border bg-page p-5 shadow-ambient sm:p-8"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <span className="rounded-full bg-surface-soft px-3 py-1 text-xs font-bold text-ink">
              Journal Launch Proposal · Step {step} of 9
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
                  title="Step 1 — Proposed Journal Information"
                  subtitle="Establish journal naming, abbreviation, subject classification, publishing cadence, and access model."
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <ProposalField
                        label="Proposed Journal Title"
                        required
                        error={errors.proposedJournalTitle?.message}
                      >
                        <input
                          {...register('proposedJournalTitle')}
                          placeholder="e.g., Journal of Verifiable Clinical Systems"
                          className={INPUT_CLASS}
                        />
                      </ProposalField>
                    </div>

                    <ProposalField label="Alternative Title (Optional)">
                      <input
                        {...register('alternativeJournalTitle')}
                        className={INPUT_CLASS}
                      />
                    </ProposalField>

                    <ProposalField
                      label="Proposed ISO Abbreviation"
                      required
                      error={errors.proposedAbbreviation?.message}
                    >
                      <input
                        {...register('proposedAbbreviation')}
                        placeholder="e.g., J. Verif. Clin. Syst."
                        className={INPUT_CLASS}
                      />
                    </ProposalField>

                    <div className="sm:col-span-2">
                      <ProposalField
                        label="Journal Summary Description"
                        required
                        error={errors.journalDescription?.message}
                      >
                        <textarea
                          rows={3}
                          {...register('journalDescription')}
                          className={TEXTAREA_CLASS}
                        />
                      </ProposalField>
                    </div>

                    <ProposalField
                      label="Primary Subject Discipline"
                      required
                      error={errors.primarySubject?.message}
                    >
                      <select {...register('primarySubject')} className={INPUT_CLASS}>
                        {allSubjects.map((s) => (
                          <option key={s.slug} value={s.slug}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </ProposalField>

                    <ProposalField label="Secondary Subjects">
                      <input
                        {...register('secondarySubjects')}
                        className={INPUT_CLASS}
                      />
                    </ProposalField>

                    <ProposalField
                      label="Publication Frequency"
                      required
                      error={errors.publicationFrequency?.message}
                    >
                      <select
                        {...register('publicationFrequency')}
                        className={INPUT_CLASS}
                      >
                        {[
                          'Monthly',
                          'Bi-monthly',
                          'Quarterly',
                          'Three Issues per Year',
                          'Biannual',
                          'Annual',
                          'Continuous Publication',
                        ].map((f) => (
                          <option key={f} value={f}>
                            {f}
                          </option>
                        ))}
                      </select>
                    </ProposalField>

                    <ProposalField
                      label="Proposed Publication Model"
                      required
                      error={errors.publicationModel?.message}
                    >
                      <select
                        {...register('publicationModel')}
                        className={INPUT_CLASS}
                      >
                        <option value="Fully Open Access">Fully Open Access</option>
                        <option value="Subscription">Subscription</option>
                        <option value="Hybrid">Hybrid</option>
                        <option value="To Be Determined">To Be Determined</option>
                      </select>
                    </ProposalField>

                    <ProposalField
                      label="Publishing Language"
                      required
                      error={errors.publishingLanguage?.message}
                    >
                      <input {...register('publishingLanguage')} className={INPUT_CLASS} />
                    </ProposalField>

                    <ProposalField
                      label="Proposed Target Launch Date"
                      required
                      error={errors.proposedLaunchDate?.message}
                    >
                      <input
                        type="date"
                        {...register('proposedLaunchDate')}
                        className={INPUT_CLASS}
                      />
                    </ProposalField>

                    <div className="sm:col-span-2">
                      <ProposalField
                        label="Scope Keywords"
                        required
                        error={errors.keywords?.message}
                      >
                        <input
                          {...register('keywords')}
                          placeholder="Comma-separated scientific keywords..."
                          className={INPUT_CLASS}
                        />
                      </ProposalField>
                    </div>
                  </div>
                </ProposalFormSection>
              )}

              {step === 2 && (
                <ProposalFormSection
                  title="Step 2 — Journal Scope & Scholarly Objectives"
                  subtitle="Define aims & scope boundaries, accepted article categories, community served, and differentiation."
                >
                  <div className="space-y-4">
                    <ProposalField
                      label="Aims & Scope Charter"
                      required
                      error={errors.aimsAndScope?.message}
                    >
                      <textarea
                        rows={4}
                        {...register('aimsAndScope')}
                        className={TEXTAREA_CLASS}
                      />
                    </ProposalField>

                    <div>
                      <p className="mb-2 text-xs font-semibold text-charcoal">
                        Accepted Manuscript Types <span className="text-error">*</span>
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {MANUSCRIPT_TYPES.map((mt) => {
                          const active = watched.acceptedManuscriptTypes.includes(mt);
                          return (
                            <button
                              key={mt}
                              type="button"
                              onClick={() => {
                                const next = active
                                  ? watched.acceptedManuscriptTypes.filter((x) => x !== mt)
                                  : [...watched.acceptedManuscriptTypes, mt];
                                setValue('acceptedManuscriptTypes', next, {
                                  shouldValidate: true,
                                });
                              }}
                              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                                active
                                  ? 'bg-lime text-ink'
                                  : 'border border-border bg-page text-charcoal hover:border-ink'
                              }`}
                            >
                              {mt}
                            </button>
                          );
                        })}
                      </div>
                      {errors.acceptedManuscriptTypes?.message && (
                        <p className="mt-1 text-xs font-semibold text-error">
                          {errors.acceptedManuscriptTypes.message}
                        </p>
                      )}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <ProposalField
                        label="Core Research Areas"
                        required
                        error={errors.researchAreas?.message}
                      >
                        <input {...register('researchAreas')} className={INPUT_CLASS} />
                      </ProposalField>

                      <ProposalField
                        label="Scientific Disciplines"
                        required
                        error={errors.scientificDisciplines?.message}
                      >
                        <input {...register('scientificDisciplines')} className={INPUT_CLASS} />
                      </ProposalField>

                      <ProposalField
                        label="Main Research Themes"
                        required
                        error={errors.mainResearchThemes?.message}
                      >
                        <input {...register('mainResearchThemes')} className={INPUT_CLASS} />
                      </ProposalField>

                      <ProposalField
                        label="Geographical Reach"
                        required
                        error={errors.geographicalReach?.message}
                      >
                        <input {...register('geographicalReach')} className={INPUT_CLASS} />
                      </ProposalField>

                      <ProposalField
                        label="Intended Audience"
                        required
                        error={errors.intendedAudience?.message}
                      >
                        <textarea rows={2} {...register('intendedAudience')} className={TEXTAREA_CLASS} />
                      </ProposalField>

                      <ProposalField
                        label="Research Community Served"
                        required
                        error={errors.researchCommunityServed?.message}
                      >
                        <textarea rows={2} {...register('researchCommunityServed')} className={TEXTAREA_CLASS} />
                      </ProposalField>

                      <ProposalField
                        label="Unique Contribution"
                        required
                        error={errors.uniqueContribution?.message}
                      >
                        <textarea rows={3} {...register('uniqueContribution')} className={TEXTAREA_CLASS} />
                      </ProposalField>

                      <ProposalField
                        label="Novelty Compared With Existing Journals"
                        required
                        error={errors.noveltyComparedWithExisting?.message}
                      >
                        <textarea rows={3} {...register('noveltyComparedWithExisting')} className={TEXTAREA_CLASS} />
                      </ProposalField>
                    </div>
                  </div>
                </ProposalFormSection>
              )}

              {step === 3 && (
                <ProposalFormSection
                  title="Step 3 — Proposed Editorial Leadership"
                  subtitle="Nominate your Proposed Editor-in-Chief and Associate/Section/Advisory Board Members, or upload an editorial roster CSV."
                >
                  <EditorialBoardManager
                    members={watched.boardMembers}
                    onChange={(next) =>
                      setValue('boardMembers', next, { shouldValidate: true })
                    }
                    errorMessage={
                      errors.boardMembers?.message ||
                      errors.boardMembers?.root?.message
                    }
                  />
                </ProposalFormSection>
              )}

              {step === 4 && (
                <ProposalFormSection
                  title="Step 4 — Proposed Editorial & Peer Review Model"
                  subtitle="Distinguish your proposed governance policies from formal policies established by the publisher upon contracting."
                >
                  <div className="space-y-4">
                    <div className="rounded-card border border-border bg-surface p-4 text-xs text-charcoal">
                      <strong>Governance Distinction Notice:</strong> Fields below describe your <em>proposed</em> editorial &amp; peer-review policies for evaluation. Formal operational policies, COPE escalations, and legal retraction authority are governed by Xilvora Ink publisher agreements upon approval.
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <ProposalField
                        label="Proposed Peer Review Model"
                        required
                        error={errors.proposedPeerReviewModel?.message}
                      >
                        <select
                          {...register('proposedPeerReviewModel')}
                          className={INPUT_CLASS}
                        >
                          <option value="Double-Anonymized">Double-Anonymized</option>
                          <option value="Single-Anonymized">Single-Anonymized</option>
                          <option value="Open Peer Review">Open Peer Review</option>
                          <option value="Transparent Peer Review">Transparent Peer Review</option>
                          <option value="Other">Other</option>
                        </select>
                      </ProposalField>

                      {watched.proposedPeerReviewModel === 'Other' && (
                        <ProposalField label="Specify Proposed Review Model">
                          <input {...register('otherPeerReviewSpecify')} className={INPUT_CLASS} />
                        </ProposalField>
                      )}

                      <ProposalField
                        label="Reviewer Selection Process"
                        required
                        error={errors.reviewerSelectionProcess?.message}
                      >
                        <textarea rows={2} {...register('reviewerSelectionProcess')} className={TEXTAREA_CLASS} />
                      </ProposalField>

                      <ProposalField
                        label="Editorial Decision Process"
                        required
                        error={errors.editorialDecisionProcess?.message}
                      >
                        <textarea rows={2} {...register('editorialDecisionProcess')} className={TEXTAREA_CLASS} />
                      </ProposalField>

                      <ProposalField
                        label="Conflict of Interest Management"
                        required
                        error={errors.conflictOfInterestManagement?.message}
                      >
                        <textarea rows={2} {...register('conflictOfInterestManagement')} className={TEXTAREA_CLASS} />
                      </ProposalField>

                      <ProposalField
                        label="Research Ethics Framework"
                        required
                        error={errors.researchEthicsFramework?.message}
                      >
                        <textarea rows={2} {...register('researchEthicsFramework')} className={TEXTAREA_CLASS} />
                      </ProposalField>

                      <ProposalField
                        label="Plagiarism Screening Policy"
                        required
                        error={errors.plagiarismScreeningPolicy?.message}
                      >
                        <textarea rows={2} {...register('plagiarismScreeningPolicy')} className={TEXTAREA_CLASS} />
                      </ProposalField>

                      <ProposalField
                        label="Retraction & Correction Policy"
                        required
                        error={errors.retractionAndCorrectionPolicy?.message}
                      >
                        <textarea rows={2} {...register('retractionAndCorrectionPolicy')} className={TEXTAREA_CLASS} />
                      </ProposalField>

                      <ProposalField
                        label="Appeals & Complaints Policy"
                        required
                        error={errors.appealsAndComplaintsPolicy?.message}
                      >
                        <textarea rows={2} {...register('appealsAndComplaintsPolicy')} className={TEXTAREA_CLASS} />
                      </ProposalField>

                      <ProposalField
                        label="Data Availability Policy"
                        required
                        error={errors.dataAvailabilityPolicy?.message}
                      >
                        <textarea rows={2} {...register('dataAvailabilityPolicy')} className={TEXTAREA_CLASS} />
                      </ProposalField>

                      <div className="sm:col-span-2">
                        <ProposalField
                          label="Research Integrity Policy"
                          required
                          error={errors.researchIntegrityPolicy?.message}
                        >
                          <textarea rows={2} {...register('researchIntegrityPolicy')} className={TEXTAREA_CLASS} />
                        </ProposalField>
                      </div>
                    </div>

                    <label className="flex cursor-pointer items-start gap-3 rounded-card border border-border bg-surface p-4 text-xs font-semibold text-ink">
                      <input
                        type="checkbox"
                        {...register('policyGovernanceAcknowledged')}
                        className="mt-0.5 h-4 w-4 accent-[#050505]"
                      />
                      <span>
                        I confirm these represent proposed editorial workflows subject to formal publisher policy harmonization.
                      </span>
                    </label>
                    {errors.policyGovernanceAcknowledged?.message && (
                      <p className="text-xs font-semibold text-error">
                        {errors.policyGovernanceAcknowledged.message}
                      </p>
                    )}
                  </div>
                </ProposalFormSection>
              )}

              {step === 5 && (
                <ProposalFormSection
                  title="Step 5 — Publishing & Operational Plan"
                  subtitle="Estimate Year 1–3 submission supply, issue cadence, and editorial management resource requirements."
                >
                  <div className="grid gap-4 sm:grid-cols-3">
                    <ProposalField
                      label="Est. Submissions / Year"
                      required
                      error={errors.expectedSubmissionsPerYear?.message}
                    >
                      <input
                        type="number"
                        {...register('expectedSubmissionsPerYear')}
                        className={INPUT_CLASS}
                      />
                    </ProposalField>

                    <ProposalField
                      label="Est. Published Articles / Year"
                      required
                      error={errors.expectedPublishedArticlesPerYear?.message}
                    >
                      <input
                        type="number"
                        {...register('expectedPublishedArticlesPerYear')}
                        className={INPUT_CLASS}
                      />
                    </ProposalField>

                    <ProposalField
                      label="Est. Issues / Year"
                      required
                      error={errors.expectedIssuesPerYear?.message}
                    >
                      <input
                        type="number"
                        {...register('expectedIssuesPerYear')}
                        className={INPUT_CLASS}
                      />
                    </ProposalField>
                  </div>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <ProposalField
                      label="Estimated Editorial Workload"
                      required
                      error={errors.estimatedEditorialWorkload?.message}
                    >
                      <textarea rows={2} {...register('estimatedEditorialWorkload')} className={TEXTAREA_CLASS} />
                    </ProposalField>

                    <ProposalField
                      label="Proposed Launch & Publication Timeline"
                      required
                      error={errors.proposedPublicationTimeline?.message}
                    >
                      <textarea rows={2} {...register('proposedPublicationTimeline')} className={TEXTAREA_CLASS} />
                    </ProposalField>

                    <ProposalField label="Production / Typesetting Requirements">
                      <textarea rows={2} {...register('productionRequirements')} className={TEXTAREA_CLASS} />
                    </ProposalField>

                    <ProposalField label="Editorial Management System Needs">
                      <textarea rows={2} {...register('editorialManagementResources')} className={TEXTAREA_CLASS} />
                    </ProposalField>

                    <ProposalField label="Technical / Repository Requirements">
                      <textarea rows={2} {...register('technicalRequirements')} className={TEXTAREA_CLASS} />
                    </ProposalField>

                    <ProposalField label="Journal Website Requirements">
                      <textarea rows={2} {...register('websiteRequirements')} className={TEXTAREA_CLASS} />
                    </ProposalField>
                  </div>
                </ProposalFormSection>
              )}

              {step === 6 && (
                <ProposalFormSection
                  title="Step 6 — Academic Positioning & Competitive Analysis"
                  subtitle="Clarify competing publications, unmet community gaps, institutional support, and long-term indexing aspirations."
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <ProposalField
                      label="Related Existing Journals"
                      required
                      error={errors.relatedExistingJournals?.message}
                    >
                      <textarea rows={2} {...register('relatedExistingJournals')} className={TEXTAREA_CLASS} />
                    </ProposalField>

                    <ProposalField
                      label="Competing Publications"
                      required
                      error={errors.competingPublications?.message}
                    >
                      <textarea rows={2} {...register('competingPublications')} className={TEXTAREA_CLASS} />
                    </ProposalField>

                    <ProposalField
                      label="Key Differentiation"
                      required
                      error={errors.differentiation?.message}
                    >
                      <textarea rows={3} {...register('differentiation')} className={TEXTAREA_CLASS} />
                    </ProposalField>

                    <ProposalField
                      label="Research Gap Addressed"
                      required
                      error={errors.researchGapAddressed?.message}
                    >
                      <textarea rows={3} {...register('researchGapAddressed')} className={TEXTAREA_CLASS} />
                    </ProposalField>

                    <ProposalField
                      label="Expected Academic Impact"
                      required
                      error={errors.expectedAcademicImpact?.message}
                    >
                      <textarea rows={2} {...register('expectedAcademicImpact')} className={TEXTAREA_CLASS} />
                    </ProposalField>

                    <ProposalField
                      label="Intended International Reach"
                      required
                      error={errors.intendedInternationalReach?.message}
                    >
                      <textarea rows={2} {...register('intendedInternationalReach')} className={TEXTAREA_CLASS} />
                    </ProposalField>

                    <ProposalField
                      label="Target Research Communities"
                      required
                      error={errors.targetResearchCommunities?.message}
                    >
                      <input {...register('targetResearchCommunities')} className={INPUT_CLASS} />
                    </ProposalField>

                    <ProposalField label="Potential Society Partnerships">
                      <input {...register('potentialSocietyPartnerships')} className={INPUT_CLASS} />
                    </ProposalField>

                    <div className="sm:col-span-2">
                      <ProposalField label="Supporting Academic Institutions">
                        <input {...register('supportingAcademicInstitutions')} className={INPUT_CLASS} />
                      </ProposalField>
                    </div>

                    <div className="sm:col-span-2">
                      <ProposalField
                        label="Desired Long-Term Indexing Aspirations (Strictly Non-Guaranteed)"
                        helper="External databases (Scopus, Web of Science, PubMed) evaluate journals independently over multiple years; approval never guarantees indexing."
                      >
                        <textarea
                          rows={2}
                          {...register('aspirationalIndexingGoals')}
                          placeholder="e.g., Aspire to prepare metadata for DOAJ / Scopus assessment after Year 3 regular issue history..."
                          className={TEXTAREA_CLASS}
                        />
                      </ProposalField>
                    </div>
                  </div>
                </ProposalFormSection>
              )}

              {step === 7 && (
                <ProposalFormSection
                  title="Step 7 — Financial & Open Access Model (Optional)"
                  subtitle="Optional operational and sustainability notes configured subject to publisher pricing & waiver policy."
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <ProposalField label="Proposed Open Access Model">
                      <input {...register('proposedOpenAccessModel')} className={INPUT_CLASS} />
                    </ProposalField>
                    <ProposalField label="Proposed APC Structure (If Applicable)">
                      <input {...register('proposedApcStructure')} className={INPUT_CLASS} />
                    </ProposalField>
                    <ProposalField label="Funding Sources">
                      <input {...register('fundingSources')} className={INPUT_CLASS} />
                    </ProposalField>
                    <ProposalField label="Institutional Support">
                      <input {...register('institutionalSupport')} className={INPUT_CLASS} />
                    </ProposalField>
                    <ProposalField label="Society Sponsorship">
                      <input {...register('societySponsorship')} className={INPUT_CLASS} />
                    </ProposalField>
                    <ProposalField label="Waiver & Discount Policy">
                      <input {...register('waiverAndDiscountPolicy')} className={INPUT_CLASS} />
                    </ProposalField>
                    <div className="sm:col-span-2">
                      <ProposalField label="Estimated Operational Resources">
                        <textarea rows={3} {...register('estimatedOperationalResources')} className={TEXTAREA_CLASS} />
                      </ProposalField>
                    </div>
                  </div>
                </ProposalFormSection>
              )}

              {step === 8 && (
                <ProposalFormSection
                  title="Step 8 — Required Supporting Documents"
                  subtitle="Attach your Journal Proposal Dossier, Aims & Scope, Editorial Board roster, EIC CV, and draft policies."
                >
                  <DocumentUploader
                    slots={DOCUMENT_SLOTS_BY_CATEGORY.journal}
                    documents={watched.documents}
                    onChange={(next) => setValue('documents', next)}
                  />
                </ProposalFormSection>
              )}

              {step === 9 && (
                <div className="space-y-8">
                  <ProposalFormSection
                    title="Step 9 — Declarations & Final Review"
                    subtitle="Confirm editorial board consent, non-guarantee disclosures, and preview your complete submission."
                  >
                    <DeclarationChecklist
                      items={[
                        {
                          key: 'informationAccuracyConfirmed',
                          label: 'Accuracy of Submitted Journal Information',
                          checked: watched.declarations.informationAccuracyConfirmed,
                          onChange: (v) =>
                            setValue('declarations.informationAccuracyConfirmed', v, {
                              shouldValidate: true,
                            }),
                          error: errors.declarations?.informationAccuracyConfirmed?.message,
                        },
                        {
                          key: 'editorialBoardConsentConfirmed',
                          label: 'Consent of All Proposed Editorial Leadership Members',
                          checked: watched.declarations.editorialBoardConsentConfirmed,
                          onChange: (v) =>
                            setValue('declarations.editorialBoardConsentConfirmed', v, {
                              shouldValidate: true,
                            }),
                          error: errors.declarations?.editorialBoardConsentConfirmed?.message,
                        },
                        {
                          key: 'competingInterestsDisclosed',
                          label: 'Disclosure of Institutional & Financial Competing Interests',
                          checked: watched.declarations.competingInterestsDisclosed,
                          onChange: (v) =>
                            setValue('declarations.competingInterestsDisclosed', v, {
                              shouldValidate: true,
                            }),
                          error: errors.declarations?.competingInterestsDisclosed?.message,
                        },
                        {
                          key: 'publicationEthicsCommitment',
                          label: 'Publication Ethics Commitment',
                          checked: watched.declarations.publicationEthicsCommitment,
                          onChange: (v) =>
                            setValue('declarations.publicationEthicsCommitment', v, {
                              shouldValidate: true,
                            }),
                          error: errors.declarations?.publicationEthicsCommitment?.message,
                        },
                        {
                          key: 'copyrightLicensingAcknowledged',
                          label: 'Copyright & Licensing Governance Acknowledgment',
                          checked: watched.declarations.copyrightLicensingAcknowledged,
                          onChange: (v) =>
                            setValue('declarations.copyrightLicensingAcknowledged', v, {
                              shouldValidate: true,
                            }),
                          error: errors.declarations?.copyrightLicensingAcknowledged?.message,
                        },
                        {
                          key: 'nonGuaranteeIndexingAcknowledged',
                          label: 'Non-Guarantee of Acceptance & External Indexing (Scopus/WoS/PubMed)',
                          checked: watched.declarations.nonGuaranteeIndexingAcknowledged,
                          onChange: (v) =>
                            setValue('declarations.nonGuaranteeIndexingAcknowledged', v, {
                              shouldValidate: true,
                            }),
                          error: errors.declarations?.nonGuaranteeIndexingAcknowledged?.message,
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
                    categoryLabel="New Journal Proposal"
                    proposalTitle={watched.proposedJournalTitle}
                    onEditStep={(s) => setStep(s)}
                    onSaveDraft={handleSaveDraft}
                    onDownloadSummary={handleDownloadSummary}
                    onSubmitFinal={handleFinalSubmit}
                    sections={[
                      {
                        stepNumber: 1,
                        title: 'Journal Information',
                        entries: [
                          { label: 'Title', value: watched.proposedJournalTitle },
                          { label: 'Abbreviation', value: watched.proposedAbbreviation },
                          { label: 'Frequency', value: watched.publicationFrequency },
                          { label: 'Model', value: watched.publicationModel },
                          { label: 'Target Launch', value: watched.proposedLaunchDate },
                        ],
                      },
                      {
                        stepNumber: 2,
                        title: 'Scope & Manuscript Types',
                        entries: [
                          { label: 'Aims & Scope', value: watched.aimsAndScope },
                          { label: 'Manuscript Types', value: watched.acceptedManuscriptTypes.join(', ') },
                        ],
                      },
                      {
                        stepNumber: 3,
                        title: 'Editorial Leadership',
                        entries: watched.boardMembers.map((m) => ({
                          label: m.proposedEditorialRole,
                          value: `${m.fullName} — ${m.institution} (${m.country})`,
                        })),
                      },
                      {
                        stepNumber: 5,
                        title: 'Operational Plan',
                        entries: [
                          { label: 'Expected Volume', value: `${watched.expectedSubmissionsPerYear} submissions / ${watched.expectedPublishedArticlesPerYear} published per year` },
                          { label: 'Issues', value: `${watched.expectedIssuesPerYear} per year` },
                        ],
                      },
                      {
                        stepNumber: 8,
                        title: 'Uploaded Documents',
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

            <div className="flex flex-wrap gap-3">
              {step < 9 && (
                <button
                  type="button"
                  onClick={goNext}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-lime px-6 py-2 text-sm font-bold text-ink hover:bg-lime-hover"
                >
                  <span>{step === 8 ? 'Review & Declarations' : 'Save & Continue'}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
