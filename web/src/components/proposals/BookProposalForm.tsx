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
  BOOK_STEP_FIELDS,
  bookProposalSchema,
} from '@xilvoraink/contracts';
import type {
  AcademicLevelOption,
  BookProposalData,
} from '@xilvoraink/contracts';
import { useProposalStore } from '../../store/useProposalStore';
import { useToast } from '../../context/ToastContext';
import { downloadProposalSummaryFile } from '../../services/proposalService';
import { ProposalStepper, type StepDefinition } from './ProposalStepper';
import { ProposalProgress } from './ProposalProgress';
import { ContributorManager } from './ContributorManager';
import { ChapterBuilder } from './ChapterBuilder';
import { DocumentUploader } from './DocumentUploader';
import { DeclarationChecklist } from './DeclarationChecklist';
import { ProposalPreview } from './ProposalPreview';
import {
  INPUT_CLASS,
  ProposalField,
  ProposalFormSection,
  TEXTAREA_CLASS,
} from './ProposalFieldControls';

const BOOK_STEPS: StepDefinition[] = [
  { number: 1, title: 'Book Information', description: 'Title, type, disciplines, length & format' },
  { number: 2, title: 'Authors & Editors', description: 'Contributors, affiliations & corresponding contact' },
  { number: 3, title: 'Academic Value', description: 'Executive synopsis, novelty & learning outcomes' },
  { number: 4, title: 'Table of Contents', description: 'Chapters outline or CSV import' },
  { number: 5, title: 'Market & Audience', description: 'Readership level, courses & competing books' },
  { number: 6, title: 'Book Specifications', description: 'Figures, tables, code & indexing plan' },
  { number: 7, title: 'Sample Uploads', description: 'Proposal, sample chapter, TOC & author CV' },
  { number: 8, title: 'Declarations', description: 'Originality, permissions & ethics disclosures' },
  { number: 9, title: 'Final Review', description: 'Inspect summary, save draft or submit' },
];

const ACADEMIC_LEVELS: AcademicLevelOption[] = [
  'Undergraduate',
  'Postgraduate',
  'Doctoral',
  'Research Scholars',
  'Academic Professionals',
  'Industry Professionals',
];

function createDefaultBookData(): BookProposalData {
  return {
    bookTitle: '',
    subtitle: '',
    bookType: 'Research Monograph',
    otherBookTypeSpecify: '',
    primarySubject: 'artificial-intelligence',
    secondarySubject: '',
    keywords: '',
    proposedLanguage: 'English',
    estimatedWordCount: 65000,
    estimatedChaptersCount: 8,
    estimatedPagesCount: 240,
    expectedCompletionDate: '2027-03-01',
    proposedPublicationFormat: 'Print and E-book',
    seriesOrVolumeNote: '',
    contributors: [
      {
        id: 'contrib-init-1',
        fullName: '',
        academicDesignation: '',
        department: '',
        institution: '',
        country: '',
        officialEmail: '',
        orcid: '',
        biography: '',
        role: 'Lead Author',
        isCorresponding: true,
      },
    ],
    executiveSummary: '',
    detailedDescription: '',
    mainResearchProblem: '',
    purposeAndObjectives: '',
    academicContribution: '',
    noveltyAndOriginality: '',
    expectedLearningOutcomes: '',
    practicalApplications: '',
    relevanceToCurrentResearch: '',
    intendedAcademicAudience: '',
    chapters: [
      {
        id: 'ch-init-1',
        chapterNumber: 1,
        chapterTitle: '',
        chapterDescription: '',
        chapterAuthor: '',
        estimatedWordCount: 6500,
      },
      {
        id: 'ch-init-2',
        chapterNumber: 2,
        chapterTitle: '',
        chapterDescription: '',
        chapterAuthor: '',
        estimatedWordCount: 7000,
      },
      {
        id: 'ch-init-3',
        chapterNumber: 3,
        chapterTitle: '',
        chapterDescription: '',
        chapterAuthor: '',
        estimatedWordCount: 7500,
      },
    ],
    primaryTargetAudience: '',
    secondaryTargetAudience: '',
    academicLevels: ['Postgraduate', 'Research Scholars'],
    relevantDisciplines: '',
    competingBooks: '',
    existingLiterature: '',
    differentiatingFeatures: '',
    estimatedAcademicDemand: '',
    recommendedCoursesOrPrograms: '',
    estimatedManuscriptLength: '65,000 words',
    numberOfFigures: 25,
    numberOfTables: 12,
    numberOfEquations: 40,
    numberOfReferences: 200,
    colorIllustrationRequirements: 'Color in E-book Only',
    supplementaryMaterial: '',
    hasCaseStudies: false,
    hasDatasets: false,
    hasSoftwareOrCode: false,
    indexRequirements: 'Subject Index Only',
    documents: [],
    declarations: {
      originalityConfirmed: false,
      plagiarismFreeConfirmed: false,
      copyrightOwnershipConfirmed: false,
      thirdPartyPermissionsConfirmed: false,
      authorshipApprovalConfirmed: false,
      conflictOfInterestDisclosed: false,
      submissionExclusivityStatus: 'Exclusive Submission',
      aiDisclosureUsed: false,
      aiDisclosureDetails: '',
      ethicalComplianceConfirmed: false,
      privacyConsentConfirmed: false,
    },
  };
}

export function BookProposalForm() {
  const [allSubjects] = useCatalogues('subjects');
  const prefersReducedMotion = useReducedMotion();
  const { showToast } = useToast();

  const bookDraft = useProposalStore((s) => s.bookDraft);
  const saveBookDraft = useProposalStore((s) => s.saveBookDraft);
  const clearBookDraft = useProposalStore((s) => s.clearBookDraft);
  const submitBookProposal = useProposalStore((s) => s.submitBookProposal);

  const [step, setStep] = useState<number>(bookDraft?.step ?? 1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [submittedRefId, setSubmittedRefId] = useState<string | null>(null);

  const form = useForm<BookProposalData>({
    resolver: zodResolver(bookProposalSchema) as never,
    defaultValues: bookDraft?.data ?? createDefaultBookData(),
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
  const activeStepDef = BOOK_STEPS.find((s) => s.number === step) ?? BOOK_STEPS[0];

  const handleSaveDraft = () => {
    saveBookDraft(step, getValues());
    showToast({
      variant: 'success',
      title: 'Book Proposal Draft Saved',
      message: `Saved locally at Step ${step}. You can resume anytime.`,
    });
  };

  const handleResetForm = () => {
    clearBookDraft();
    reset(createDefaultBookData());
    setStep(1);
    setCompletedSteps([]);
    showToast({
      variant: 'info',
      title: 'Draft Cleared',
      message: 'Started a fresh Book Proposal form.',
    });
  };

  const goNext = async () => {
    const fieldsToValidate = BOOK_STEP_FIELDS[step] as Array<keyof BookProposalData>;
    const valid = fieldsToValidate ? await trigger(fieldsToValidate) : true;
    if (!valid) {
      showToast({
        variant: 'error',
        title: 'Please Complete Required Fields',
        message: 'Check highlighted validation messages before continuing.',
      });
      return;
    }
    setCompletedSteps((prev) => (prev.includes(step) ? prev : [...prev, step]));
    const nextStep = Math.min(9, step + 1);
    setStep(nextStep);
    saveBookDraft(nextStep, getValues());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goPrevious = () => {
    setStep((s) => Math.max(1, s - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDownloadDraftSummary = () => {
    const vals = getValues();
    downloadProposalSummaryFile({
      referenceId: submittedRefId ?? 'BOOK-DRAFT-PREVIEW',
      category: 'book',
      title: vals.bookTitle || 'Draft Book Proposal',
      proposerName: vals.contributors[0]?.fullName || 'Proposer',
      proposerEmail: vals.contributors[0]?.officialEmail || '',
      submittedAt: new Date().toISOString(),
      lastUpdatedAt: new Date().toISOString(),
      status: 'Draft',
      editorialDepartment: 'Books Commissioning Desk (Demo)',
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
        title: 'Incomplete Proposal Fields',
        message: 'Please review earlier steps with validation warnings before submitting.',
      });
      return;
    }
    const refId = submitBookProposal(getValues());
    setSubmittedRefId(refId);
    showToast({
      variant: 'success',
      title: `Book Proposal Logged: ${refId}`,
      message: 'Proposal saved in your local tracking workspace.',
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
          Book Proposal Submitted (Client-Side Demonstration)
        </h2>
        <p className="mt-2 font-editorial text-base text-charcoal">
          Your book proposal has been recorded locally with reference ID{' '}
          <strong className="font-mono text-ink">{submittedRefId}</strong>.
        </p>

        <div className="mt-5 rounded-card border border-border bg-surface p-4 text-xs leading-relaxed text-charcoal">
          <p className="font-bold text-ink">Editorial Assessment &amp; Non-Guarantee Notice</p>
          <p className="mt-1">
            All proposals enter initial screening and editorial/external evaluation. Submission does not guarantee contract issuance, acceptance, publication dates, or indexing. No data was transmitted over external servers.
          </p>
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
            Return to Publish With Us
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Mobile Progress Bar */}
      <div className="lg:hidden">
        <ProposalProgress
          currentStep={step}
          totalSteps={9}
          stepTitle={activeStepDef.title}
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-[280px_1fr] lg:items-start">
        {/* Desktop Sticky Left Navigation */}
        <aside className="hidden space-y-4 lg:sticky lg:top-[116px] lg:block">
          <div className="rounded-card border border-border bg-surface p-4">
            <ProposalStepper
              steps={BOOK_STEPS}
              currentStep={step}
              completedSteps={completedSteps}
              onStepSelect={(n) => setStep(n)}
            />
          </div>

          <div className="rounded-card border border-border bg-page p-4 text-[11px] leading-relaxed text-muted">
            Submission initiates commissioning review only and never guarantees contract issuance or acceptance.
          </div>
        </aside>

        {/* Right Main Form Card */}
        <form
          onSubmit={(e) => e.preventDefault()}
          className="min-w-0 rounded-card border border-border bg-page p-5 shadow-ambient sm:p-8"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <span className="rounded-full bg-surface-soft px-3 py-1 text-xs font-bold text-ink">
              Book Proposal · Step {step} of 9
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
                onClick={handleResetForm}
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
                  title="Step 1 — Book Information"
                  subtitle="Identify the working title, classification, primary subject discipline, scope estimates, and delivery target."
                >
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <ProposalField
                        label="Proposed Book Title"
                        required
                        htmlFor="bookTitle"
                        error={errors.bookTitle?.message}
                      >
                        <input
                          id="bookTitle"
                          {...register('bookTitle')}
                          placeholder="e.g., Formal Verification of Distributed Autonomous Agents"
                          className={INPUT_CLASS}
                        />
                      </ProposalField>
                    </div>

                    <div className="sm:col-span-2">
                      <ProposalField
                        label="Subtitle"
                        htmlFor="subtitle"
                        error={errors.subtitle?.message}
                      >
                        <input
                          id="subtitle"
                          {...register('subtitle')}
                          placeholder="Optional analytical subtitle clarifying methodology or scope"
                          className={INPUT_CLASS}
                        />
                      </ProposalField>
                    </div>

                    <ProposalField
                      label="Book Type"
                      required
                      htmlFor="bookType"
                      error={errors.bookType?.message}
                    >
                      <select
                        id="bookType"
                        {...register('bookType')}
                        className={INPUT_CLASS}
                      >
                        {[
                          'Research Monograph',
                          'Edited Volume',
                          'Textbook',
                          'Reference Book',
                          'Professional Handbook',
                          'Technical Book',
                          'Multivolume Work',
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
                      htmlFor="proposedPublicationFormat"
                      error={errors.proposedPublicationFormat?.message}
                    >
                      <select
                        id="proposedPublicationFormat"
                        {...register('proposedPublicationFormat')}
                        className={INPUT_CLASS}
                      >
                        <option value="Print and E-book">Print and E-book</option>
                        <option value="E-book">E-book Only</option>
                        <option value="Print">Print</option>
                      </select>
                    </ProposalField>

                    {watched.bookType === 'Other' && (
                      <div className="sm:col-span-2">
                        <ProposalField
                          label="Specify Book Classification"
                          htmlFor="otherBookTypeSpecify"
                        >
                          <input
                            id="otherBookTypeSpecify"
                            {...register('otherBookTypeSpecify')}
                            placeholder="Describe the proposed work category..."
                            className={INPUT_CLASS}
                          />
                        </ProposalField>
                      </div>
                    )}

                    {(watched.bookType === 'Edited Volume' ||
                      watched.bookType === 'Multivolume Work') && (
                      <div className="sm:col-span-2">
                        <ProposalField
                          label="Volume / Contributor Curation Scope"
                          htmlFor="seriesOrVolumeNote"
                          helper="Specify planned volume count or co-editor coordination framework."
                        >
                          <input
                            id="seriesOrVolumeNote"
                            {...register('seriesOrVolumeNote')}
                            placeholder="e.g., Single-volume edited collection with 16 invited chapters"
                            className={INPUT_CLASS}
                          />
                        </ProposalField>
                      </div>
                    )}

                    <ProposalField
                      label="Primary Subject Discipline"
                      required
                      htmlFor="primarySubject"
                      error={errors.primarySubject?.message}
                    >
                      <select
                        id="primarySubject"
                        {...register('primarySubject')}
                        className={INPUT_CLASS}
                      >
                        {allSubjects.map((s) => (
                          <option key={s.slug} value={s.slug}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </ProposalField>

                    <ProposalField
                      label="Secondary Subject (Optional)"
                      htmlFor="secondarySubject"
                    >
                      <input
                        id="secondarySubject"
                        {...register('secondarySubject')}
                        placeholder="e.g., Applied Ethics, Control Systems"
                        className={INPUT_CLASS}
                      />
                    </ProposalField>

                    <div className="sm:col-span-2">
                      <ProposalField
                        label="Keywords"
                        required
                        htmlFor="keywords"
                        helper="Comma-separated index terms (4–8 keywords recommended)."
                        error={errors.keywords?.message}
                      >
                        <input
                          id="keywords"
                          {...register('keywords')}
                          placeholder="e.g., Interpretability, Sparse Autoencoders, Trustworthy AI"
                          className={INPUT_CLASS}
                        />
                      </ProposalField>
                    </div>

                    <ProposalField
                      label="Proposed Language"
                      required
                      htmlFor="proposedLanguage"
                      error={errors.proposedLanguage?.message}
                    >
                      <input
                        id="proposedLanguage"
                        {...register('proposedLanguage')}
                        className={INPUT_CLASS}
                      />
                    </ProposalField>

                    <ProposalField
                      label="Expected Completion Date"
                      required
                      htmlFor="expectedCompletionDate"
                      error={errors.expectedCompletionDate?.message}
                    >
                      <input
                        id="expectedCompletionDate"
                        type="date"
                        {...register('expectedCompletionDate')}
                        className={INPUT_CLASS}
                      />
                    </ProposalField>

                    <ProposalField
                      label="Estimated Word Count"
                      required
                      htmlFor="estimatedWordCount"
                      error={errors.estimatedWordCount?.message}
                    >
                      <input
                        id="estimatedWordCount"
                        type="number"
                        step={1000}
                        {...register('estimatedWordCount')}
                        className={INPUT_CLASS}
                      />
                    </ProposalField>

                    <div className="grid grid-cols-2 gap-3">
                      <ProposalField
                        label="Est. Chapters"
                        required
                        htmlFor="estimatedChaptersCount"
                        error={errors.estimatedChaptersCount?.message}
                      >
                        <input
                          id="estimatedChaptersCount"
                          type="number"
                          {...register('estimatedChaptersCount')}
                          className={INPUT_CLASS}
                        />
                      </ProposalField>

                      <ProposalField
                        label="Est. Pages"
                        required
                        htmlFor="estimatedPagesCount"
                        error={errors.estimatedPagesCount?.message}
                      >
                        <input
                          id="estimatedPagesCount"
                          type="number"
                          {...register('estimatedPagesCount')}
                          className={INPUT_CLASS}
                        />
                      </ProposalField>
                    </div>
                  </div>
                </ProposalFormSection>
              )}

              {step === 2 && (
                <ProposalFormSection
                  title="Step 2 — Author & Editor Information"
                  subtitle="Add all authors, volume editors, or series editors and identify the corresponding contact."
                >
                  <ContributorManager
                    contributors={watched.contributors}
                    onChange={(next) =>
                      setValue('contributors', next, { shouldValidate: true })
                    }
                    errorMessage={
                      errors.contributors?.message ||
                      errors.contributors?.root?.message
                    }
                  />
                </ProposalFormSection>
              )}

              {step === 3 && (
                <ProposalFormSection
                  title="Step 3 — Book Description & Academic Value"
                  subtitle="Articulate the scholarly problem, novelty, pedagogy/outcomes, and contribution compared to current literature."
                >
                  <div className="space-y-4">
                    <ProposalField
                      label="1. Executive Summary"
                      required
                      helper="Concise 150-word synopsis suitable for editorial committee screening."
                      error={errors.executiveSummary?.message}
                    >
                      <textarea
                        rows={3}
                        {...register('executiveSummary')}
                        className={TEXTAREA_CLASS}
                      />
                    </ProposalField>

                    <ProposalField
                      label="2. Detailed Book Description"
                      required
                      error={errors.detailedDescription?.message}
                    >
                      <textarea
                        rows={4}
                        {...register('detailedDescription')}
                        className={TEXTAREA_CLASS}
                      />
                    </ProposalField>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <ProposalField
                        label="3. Main Research Problem"
                        required
                        error={errors.mainResearchProblem?.message}
                      >
                        <textarea
                          rows={3}
                          {...register('mainResearchProblem')}
                          className={TEXTAREA_CLASS}
                        />
                      </ProposalField>

                      <ProposalField
                        label="4. Purpose & Objectives"
                        required
                        error={errors.purposeAndObjectives?.message}
                      >
                        <textarea
                          rows={3}
                          {...register('purposeAndObjectives')}
                          className={TEXTAREA_CLASS}
                        />
                      </ProposalField>

                      <ProposalField
                        label="5. Academic Contribution"
                        required
                        error={errors.academicContribution?.message}
                      >
                        <textarea
                          rows={3}
                          {...register('academicContribution')}
                          className={TEXTAREA_CLASS}
                        />
                      </ProposalField>

                      <ProposalField
                        label="6. Novelty & Originality"
                        required
                        error={errors.noveltyAndOriginality?.message}
                      >
                        <textarea
                          rows={3}
                          {...register('noveltyAndOriginality')}
                          className={TEXTAREA_CLASS}
                        />
                      </ProposalField>

                      <ProposalField
                        label="7. Expected Learning Outcomes"
                        required
                        error={errors.expectedLearningOutcomes?.message}
                      >
                        <textarea
                          rows={3}
                          {...register('expectedLearningOutcomes')}
                          className={TEXTAREA_CLASS}
                        />
                      </ProposalField>

                      <ProposalField
                        label="8. Practical Applications"
                        required
                        error={errors.practicalApplications?.message}
                      >
                        <textarea
                          rows={3}
                          {...register('practicalApplications')}
                          className={TEXTAREA_CLASS}
                        />
                      </ProposalField>

                      <ProposalField
                        label="9. Relevance to Current Research"
                        required
                        error={errors.relevanceToCurrentResearch?.message}
                      >
                        <textarea
                          rows={3}
                          {...register('relevanceToCurrentResearch')}
                          className={TEXTAREA_CLASS}
                        />
                      </ProposalField>

                      <ProposalField
                        label="10. Intended Academic Audience"
                        required
                        error={errors.intendedAcademicAudience?.message}
                      >
                        <textarea
                          rows={3}
                          {...register('intendedAcademicAudience')}
                          className={TEXTAREA_CLASS}
                        />
                      </ProposalField>
                    </div>
                  </div>
                </ProposalFormSection>
              )}

              {step === 4 && (
                <ProposalFormSection
                  title="Step 4 — Proposed Table of Contents"
                  subtitle="Build your chapter-by-chapter blueprint manually or import an Excel/CSV Table of Contents."
                >
                  <ChapterBuilder
                    chapters={watched.chapters}
                    onChange={(next) =>
                      setValue('chapters', next, { shouldValidate: true })
                    }
                    errorMessage={
                      errors.chapters?.message || errors.chapters?.root?.message
                    }
                  />
                </ProposalFormSection>
              )}

              {step === 5 && (
                <ProposalFormSection
                  title="Step 5 — Market & Audience Analysis"
                  subtitle="Help commissioning editors evaluate readership tiers, competing literature, and university course relevance."
                >
                  <div className="space-y-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <ProposalField
                        label="Primary Target Audience"
                        required
                        error={errors.primaryTargetAudience?.message}
                      >
                        <input
                          {...register('primaryTargetAudience')}
                          placeholder="e.g., Doctoral researchers & AI auditors"
                          className={INPUT_CLASS}
                        />
                      </ProposalField>

                      <ProposalField
                        label="Secondary Target Audience"
                      >
                        <input
                          {...register('secondaryTargetAudience')}
                          placeholder="e.g., Industry compliance architects"
                          className={INPUT_CLASS}
                        />
                      </ProposalField>
                    </div>

                    <div>
                      <p className="mb-2 text-xs font-semibold text-charcoal">
                        Academic Levels Served <span className="text-error">*</span>
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {ACADEMIC_LEVELS.map((lvl) => {
                          const selected = watched.academicLevels.includes(lvl);
                          return (
                            <button
                              key={lvl}
                              type="button"
                              onClick={() => {
                                const next = selected
                                  ? watched.academicLevels.filter((x) => x !== lvl)
                                  : [...watched.academicLevels, lvl];
                                setValue('academicLevels', next, {
                                  shouldValidate: true,
                                });
                              }}
                              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                                selected
                                  ? 'bg-lime text-ink'
                                  : 'border border-border bg-page text-charcoal hover:border-ink'
                              }`}
                            >
                              {lvl}
                            </button>
                          );
                        })}
                      </div>
                      {errors.academicLevels?.message && (
                        <p className="mt-1 text-xs font-semibold text-error">
                          {errors.academicLevels.message}
                        </p>
                      )}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <ProposalField
                        label="Relevant Disciplines"
                        required
                        error={errors.relevantDisciplines?.message}
                      >
                        <input
                          {...register('relevantDisciplines')}
                          className={INPUT_CLASS}
                        />
                      </ProposalField>

                      <ProposalField
                        label="Recommended University Courses / Programs"
                      >
                        <input
                          {...register('recommendedCoursesOrPrograms')}
                          placeholder="e.g., CS 740, MSc Data Ethics"
                          className={INPUT_CLASS}
                        />
                      </ProposalField>
                    </div>

                    <ProposalField
                      label="Competing Books (List 2–5 Existing Titles & Publishers)"
                      required
                      error={errors.competingBooks?.message}
                    >
                      <textarea
                        rows={3}
                        {...register('competingBooks')}
                        className={TEXTAREA_CLASS}
                      />
                    </ProposalField>

                    <ProposalField
                      label="Existing Literature Landscape"
                      required
                      error={errors.existingLiterature?.message}
                    >
                      <textarea
                        rows={3}
                        {...register('existingLiterature')}
                        className={TEXTAREA_CLASS}
                      />
                    </ProposalField>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <ProposalField
                        label="Key Differentiating Features"
                        required
                        error={errors.differentiatingFeatures?.message}
                      >
                        <textarea
                          rows={3}
                          {...register('differentiatingFeatures')}
                          className={TEXTAREA_CLASS}
                        />
                      </ProposalField>

                      <ProposalField
                        label="Estimated Academic / Institutional Demand"
                        required
                        error={errors.estimatedAcademicDemand?.message}
                      >
                        <textarea
                          rows={3}
                          {...register('estimatedAcademicDemand')}
                          className={TEXTAREA_CLASS}
                        />
                      </ProposalField>
                    </div>
                  </div>
                </ProposalFormSection>
              )}

              {step === 6 && (
                <ProposalFormSection
                  title="Step 6 — Book Production Specifications"
                  subtitle="Estimate structural composition, visual requirements, companion artifacts, and index needs."
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <ProposalField
                      label="Estimated Manuscript Length Summary"
                      required
                      error={errors.estimatedManuscriptLength?.message}
                    >
                      <input
                        {...register('estimatedManuscriptLength')}
                        placeholder="e.g., 65,000 words (~240 pages)"
                        className={INPUT_CLASS}
                      />
                    </ProposalField>

                    <ProposalField
                      label="Color Illustration Requirements"
                      required
                    >
                      <select
                        {...register('colorIllustrationRequirements')}
                        className={INPUT_CLASS}
                      >
                        <option value="None / Black & White Only">
                          None / Black &amp; White Only
                        </option>
                        <option value="Color in E-book Only">
                          Color in E-book Only
                        </option>
                        <option value="Full Color (Print & Digital)">
                          Full Color (Print &amp; Digital)
                        </option>
                      </select>
                    </ProposalField>

                    <div className="grid grid-cols-2 gap-3">
                      <ProposalField label="Est. Figures">
                        <input
                          type="number"
                          min={0}
                          {...register('numberOfFigures')}
                          className={INPUT_CLASS}
                        />
                      </ProposalField>
                      <ProposalField label="Est. Tables">
                        <input
                          type="number"
                          min={0}
                          {...register('numberOfTables')}
                          className={INPUT_CLASS}
                        />
                      </ProposalField>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <ProposalField label="Est. Equations">
                        <input
                          type="number"
                          min={0}
                          {...register('numberOfEquations')}
                          className={INPUT_CLASS}
                        />
                      </ProposalField>
                      <ProposalField label="Est. References">
                        <input
                          type="number"
                          min={0}
                          {...register('numberOfReferences')}
                          className={INPUT_CLASS}
                        />
                      </ProposalField>
                    </div>

                    <ProposalField label="Index Requirements" required>
                      <select
                        {...register('indexRequirements')}
                        className={INPUT_CLASS}
                      >
                        <option value="Subject Index Only">Subject Index Only</option>
                        <option value="Author & Subject Index">
                          Author &amp; Subject Index
                        </option>
                        <option value="No Index Planned">No Index Planned</option>
                      </select>
                    </ProposalField>

                    <ProposalField label="Supplementary Material Notes">
                      <input
                        {...register('supplementaryMaterial')}
                        placeholder="e.g., Solutions manual, Jupyter notebooks"
                        className={INPUT_CLASS}
                      />
                    </ProposalField>

                    <div className="sm:col-span-2 grid gap-3 sm:grid-cols-3 pt-2">
                      <label className="flex cursor-pointer items-center gap-2 rounded-card border border-border bg-surface p-3.5 text-xs font-semibold text-ink">
                        <input
                          type="checkbox"
                          {...register('hasCaseStudies')}
                          className="h-4 w-4 accent-[#050505]"
                        />
                        <span>Includes Worked Case Studies</span>
                      </label>
                      <label className="flex cursor-pointer items-center gap-2 rounded-card border border-border bg-surface p-3.5 text-xs font-semibold text-ink">
                        <input
                          type="checkbox"
                          {...register('hasDatasets')}
                          className="h-4 w-4 accent-[#050505]"
                        />
                        <span>Includes Companion Datasets</span>
                      </label>
                      <label className="flex cursor-pointer items-center gap-2 rounded-card border border-border bg-surface p-3.5 text-xs font-semibold text-ink">
                        <input
                          type="checkbox"
                          {...register('hasSoftwareOrCode')}
                          className="h-4 w-4 accent-[#050505]"
                        />
                        <span>Includes Software / Code Artifacts</span>
                      </label>
                    </div>
                  </div>
                </ProposalFormSection>
              )}

              {step === 7 && (
                <ProposalFormSection
                  title="Step 7 — Sample Material & Document Uploads"
                  subtitle="Attach your detailed book proposal narrative, sample chapter(s), Table of Contents, and author CV."
                >
                  <DocumentUploader
                    slots={DOCUMENT_SLOTS_BY_CATEGORY.book}
                    documents={watched.documents}
                    onChange={(next) => setValue('documents', next)}
                  />
                </ProposalFormSection>
              )}

              {step === 8 && (
                <ProposalFormSection
                  title="Step 8 — Scholarly Declarations & Disclosures"
                  subtitle="Confirm originality, copyright permissions, co-author approvals, simultaneous submission status, and AI disclosures."
                >
                  <div className="mb-5 grid gap-4 rounded-card border border-border bg-surface p-4 sm:grid-cols-2">
                    <ProposalField label="Submission Exclusivity Status">
                      <select
                        {...register('declarations.submissionExclusivityStatus')}
                        className={INPUT_CLASS}
                      >
                        <option value="Exclusive Submission">
                          Exclusive Proposal Submission
                        </option>
                        <option value="Simultaneous Discussion (Disclosed)">
                          Simultaneous Consideration (Disclosed)
                        </option>
                      </select>
                    </ProposalField>

                    <div className="flex items-end pb-1">
                      <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink">
                        <input
                          type="checkbox"
                          {...register('declarations.aiDisclosureUsed')}
                          className="h-4 w-4 accent-[#050505]"
                        />
                        <span>AI-assisted tools were used during drafting/editing</span>
                      </label>
                    </div>

                    {watched.declarations.aiDisclosureUsed && (
                      <div className="sm:col-span-2">
                        <ProposalField label="AI Tool & Scope Disclosure">
                          <textarea
                            rows={2}
                            {...register('declarations.aiDisclosureDetails')}
                            placeholder="Specify tool names and human verification checks..."
                            className={TEXTAREA_CLASS}
                          />
                        </ProposalField>
                      </div>
                    )}
                  </div>

                  <DeclarationChecklist
                    items={[
                      {
                        key: 'originalityConfirmed',
                        label: 'Originality Confirmation',
                        helperText: 'Proposed work is original and not substantially reproduced from previously published books.',
                        checked: watched.declarations.originalityConfirmed,
                        onChange: (v) =>
                          setValue('declarations.originalityConfirmed', v, {
                            shouldValidate: true,
                          }),
                        error: errors.declarations?.originalityConfirmed?.message,
                      },
                      {
                        key: 'plagiarismFreeConfirmed',
                        label: 'Plagiarism-Free Compliance',
                        helperText: 'All drafted material and future chapters adhere strictly to scholarly attribution standards.',
                        checked: watched.declarations.plagiarismFreeConfirmed,
                        onChange: (v) =>
                          setValue('declarations.plagiarismFreeConfirmed', v, {
                            shouldValidate: true,
                          }),
                        error: errors.declarations?.plagiarismFreeConfirmed?.message,
                      },
                      {
                        key: 'copyrightOwnershipConfirmed',
                        label: 'Copyright Ownership / Authority to Submit',
                        checked: watched.declarations.copyrightOwnershipConfirmed,
                        onChange: (v) =>
                          setValue('declarations.copyrightOwnershipConfirmed', v, {
                            shouldValidate: true,
                          }),
                        error: errors.declarations?.copyrightOwnershipConfirmed?.message,
                      },
                      {
                        key: 'thirdPartyPermissionsConfirmed',
                        label: 'Third-Party Material Permissions Responsibility',
                        helperText: 'Contributors agree to clear rights for external figures, tables, or adapted material prior to production.',
                        checked: watched.declarations.thirdPartyPermissionsConfirmed,
                        onChange: (v) =>
                          setValue('declarations.thirdPartyPermissionsConfirmed', v, {
                            shouldValidate: true,
                          }),
                        error: errors.declarations?.thirdPartyPermissionsConfirmed?.message,
                      },
                      {
                        key: 'authorshipApprovalConfirmed',
                        label: 'All Listed Authors & Editors Approved Submission',
                        checked: watched.declarations.authorshipApprovalConfirmed,
                        onChange: (v) =>
                          setValue('declarations.authorshipApprovalConfirmed', v, {
                            shouldValidate: true,
                          }),
                        error: errors.declarations?.authorshipApprovalConfirmed?.message,
                      },
                      {
                        key: 'conflictOfInterestDisclosed',
                        label: 'Conflict of Interest Disclosure',
                        checked: watched.declarations.conflictOfInterestDisclosed,
                        onChange: (v) =>
                          setValue('declarations.conflictOfInterestDisclosed', v, {
                            shouldValidate: true,
                          }),
                        error: errors.declarations?.conflictOfInterestDisclosed?.message,
                      },
                      {
                        key: 'ethicalComplianceConfirmed',
                        label: 'Research & Publication Ethics Compliance',
                        checked: watched.declarations.ethicalComplianceConfirmed,
                        onChange: (v) =>
                          setValue('declarations.ethicalComplianceConfirmed', v, {
                            shouldValidate: true,
                          }),
                        error: errors.declarations?.ethicalComplianceConfirmed?.message,
                      },
                      {
                        key: 'privacyConsentConfirmed',
                        label: 'Privacy & Local Demonstration Storage Consent',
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
              )}

              {step === 9 && (
                <ProposalPreview
                  categoryLabel="Book Proposal"
                  proposalTitle={watched.bookTitle}
                  onEditStep={(s) => setStep(s)}
                  onSaveDraft={handleSaveDraft}
                  onDownloadSummary={handleDownloadDraftSummary}
                  onSubmitFinal={handleFinalSubmit}
                  sections={[
                    {
                      stepNumber: 1,
                      title: 'Book Information',
                      entries: [
                        { label: 'Title', value: watched.bookTitle },
                        { label: 'Book Type', value: watched.bookType },
                        { label: 'Primary Subject', value: watched.primarySubject },
                        { label: 'Format', value: watched.proposedPublicationFormat },
                        { label: 'Estimated Volume', value: `${watched.estimatedWordCount} words · ${watched.estimatedChaptersCount} chapters` },
                        { label: 'Target Completion', value: watched.expectedCompletionDate },
                      ],
                    },
                    {
                      stepNumber: 2,
                      title: 'Contributors',
                      entries: watched.contributors.map((c, idx) => ({
                        label: `${c.role}${c.isCorresponding ? ' (Corresponding)' : ''}`,
                        value: `${c.fullName || `Contributor ${idx + 1}`} — ${c.institution}`,
                      })),
                    },
                    {
                      stepNumber: 3,
                      title: 'Academic Value',
                      entries: [
                        { label: 'Executive Summary', value: watched.executiveSummary },
                        { label: 'Novelty', value: watched.noveltyAndOriginality },
                      ],
                    },
                    {
                      stepNumber: 4,
                      title: 'Table of Contents',
                      entries: watched.chapters.map((ch) => ({
                        label: `Chapter ${ch.chapterNumber}`,
                        value: `${ch.chapterTitle} (${ch.chapterAuthor || 'TBD'}, ~${ch.estimatedWordCount}w)`,
                      })),
                    },
                    {
                      stepNumber: 5,
                      title: 'Market & Competing Books',
                      entries: [
                        { label: 'Primary Audience', value: watched.primaryTargetAudience },
                        { label: 'Academic Levels', value: watched.academicLevels.join(', ') },
                        { label: 'Differentiation', value: watched.differentiatingFeatures },
                      ],
                    },
                    {
                      stepNumber: 6,
                      title: 'Specifications',
                      entries: [
                        { label: 'Visuals', value: `${watched.numberOfFigures} figures, ${watched.numberOfTables} tables (${watched.colorIllustrationRequirements})` },
                        { label: 'Index', value: watched.indexRequirements },
                      ],
                    },
                    {
                      stepNumber: 7,
                      title: 'Attached Documents',
                      entries:
                        watched.documents.length > 0
                          ? watched.documents.map((d) => ({
                              label: d.slotLabel,
                              value: d.fileName,
                            }))
                          : [{ label: 'Attachments', value: 'No demo files attached yet' }],
                    },
                  ]}
                />
              )}
            </motion.div>
          </AnimatePresence>

          {/* Sticky Bottom Footer Navigation */}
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
              {step < 8 && (
                <button
                  type="button"
                  onClick={() => setStep(9)}
                  className="inline-flex min-h-[44px] items-center rounded-full border border-border px-4 py-2 text-xs font-semibold text-muted hover:border-ink hover:text-ink"
                >
                  Jump to Review
                </button>
              )}

              {step < 9 && (
                <button
                  type="button"
                  onClick={goNext}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-lime px-6 py-2 text-sm font-bold text-ink hover:bg-lime-hover"
                >
                  <span>{step === 8 ? 'Review Proposal' : 'Save & Continue'}</span>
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
