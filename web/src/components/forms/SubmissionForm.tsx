import { useState, type ChangeEvent, type DragEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  FileText,
  Info,
  Plus,
  Save,
  Send,
  Trash2,
  Upload,
} from 'lucide-react';
import { useCatalogues } from '../../api/catalogue';
import type { ArticleType, DemoSubmissionRecord } from '../../types/publishing';
import { usePublishingStore } from '../../store/usePublishingStore';
import { useToast } from '../../context/ToastContext';

export interface SubmissionFormProps {
  preselectedJournalSlug?: string;
  preselectedSpecialIssueSlug?: string;
}

const STEPS = [
  { id: 1, label: 'Journal' },
  { id: 2, label: 'Manuscript' },
  { id: 3, label: 'Upload' },
  { id: 4, label: 'Authors' },
  { id: 5, label: 'Affiliations' },
  { id: 6, label: 'Abstract' },
  { id: 7, label: 'Reviewers' },
  { id: 8, label: 'Ethics' },
  { id: 9, label: 'Licensing' },
  { id: 10, label: 'Review' },
] as const;

const ARTICLE_TYPES: ArticleType[] = [
  'Original Research',
  'Review Article',
  'Systematic Review',
  'Short Communication',
  'Case Study',
  'Editorial',
  'Perspective',
];

const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.tex', '.zip'];
const MAX_FILE_BYTES = 50 * 1024 * 1024;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface AuthorEntry {
  name: string;
  email: string;
  affiliation: string;
  orcid: string;
  isCorresponding: boolean;
}

export function SubmissionForm({
  preselectedJournalSlug = '',
  preselectedSpecialIssueSlug = '',
}: SubmissionFormProps) {
  const [allJournals, allSpecialIssues] = useCatalogues('journals', 'special-issues');
  const { showToast } = useToast();
  const submissionDraft = usePublishingStore((s) => s.submissionDraft);
  const saveSubmissionDraft = usePublishingStore((s) => s.saveSubmissionDraft);
  const clearSubmissionDraft = usePublishingStore((s) => s.clearSubmissionDraft);
  const addSubmittedManuscript = usePublishingStore(
    (s) => s.addSubmittedManuscript,
  );

  const [step, setStep] = useState<number>(submissionDraft?.step ?? 1);
  const [journalSlug, setJournalSlug] = useState<string>(
    preselectedJournalSlug || submissionDraft?.journalSlug || allJournals[0].slug,
  );
  const [specialIssueSlug, setSpecialIssueSlug] = useState<string>(
    preselectedSpecialIssueSlug,
  );
  const [title, setTitle] = useState<string>(submissionDraft?.title ?? '');
  const [articleType, setArticleType] = useState<ArticleType>(
    submissionDraft?.articleType ?? 'Original Research',
  );
  const [fileName, setFileName] = useState<string>(
    submissionDraft?.fileName ?? '',
  );
  const [fileSizeLabel, setFileSizeLabel] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);

  const [authors, setAuthors] = useState<AuthorEntry[]>(
    submissionDraft?.authors?.length
      ? submissionDraft.authors
      : [
          {
            name: '',
            email: '',
            affiliation: '',
            orcid: '',
            isCorresponding: true,
          },
        ],
  );

  const [abstract, setAbstract] = useState<string>(
    submissionDraft?.abstract ?? '',
  );
  const [keywords, setKeywords] = useState<string>(
    submissionDraft?.keywords ?? '',
  );
  const [suggestedReviewers, setSuggestedReviewers] = useState<string>(
    submissionDraft?.suggestedReviewers ?? '',
  );
  const [coverLetter, setCoverLetter] = useState<string>(
    submissionDraft?.coverLetter ?? '',
  );

  const [ethicsConfirmed, setEthicsConfirmed] = useState<boolean>(
    submissionDraft?.ethicsConfirmed ?? false,
  );
  const [competingInterestsDeclared, setCompetingInterestsDeclared] =
    useState<boolean>(submissionDraft?.competingInterestsDeclared ?? false);
  const [licenseChoice, setLicenseChoice] = useState<
    'CC BY 4.0' | 'CC BY-NC-ND 4.0' | 'Standard Publishing Agreement'
  >(submissionDraft?.licenseChoice ?? 'CC BY 4.0');

  const [stepError, setStepError] = useState<string>('');
  const [submittedRecord, setSubmittedRecord] =
    useState<DemoSubmissionRecord | null>(null);

  const selectedJournal =
    allJournals.find((j) => j.slug === journalSlug) ?? allJournals[0];

  const handleFileSelection = (file: File | undefined) => {
    if (!file) return;
    const ext = `.${file.name.split('.').pop()?.toLowerCase() ?? ''}`;
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      setStepError(
        `Unsupported file extension (${ext}). Allowed formats: ${ALLOWED_EXTENSIONS.join(', ')}.`,
      );
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setStepError('File size exceeds the 50 MB demonstration upload limit.');
      return;
    }
    setStepError('');
    setFileName(file.name);
    setFileSizeLabel(`${(file.size / 1024).toFixed(1)} KB`);
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    handleFileSelection(e.target.files?.[0]);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelection(e.dataTransfer.files?.[0]);
  };

  const validateCurrentStep = (): boolean => {
    setStepError('');
    switch (step) {
      case 1:
        if (!journalSlug) {
          setStepError('Please select a target demonstration journal.');
          return false;
        }
        return true;
      case 2:
        if (title.trim().length < 10) {
          setStepError(
            'Manuscript title must contain at least 10 characters.',
          );
          return false;
        }
        return true;
      case 3:
        if (!fileName.trim()) {
          setStepError(
            'Please upload a manuscript file (.pdf, .docx, .tex, or .zip) or select the sample file preset.',
          );
          return false;
        }
        return true;
      case 4:
        if (
          authors.some((a) => !a.name.trim() || !EMAIL_REGEX.test(a.email.trim()))
        ) {
          setStepError(
            'Every author must have a full name and valid email address.',
          );
          return false;
        }
        return true;
      case 5:
        if (authors.some((a) => a.affiliation.trim().length < 3)) {
          setStepError(
            'Every listed author requires an institutional affiliation.',
          );
          return false;
        }
        return true;
      case 6:
        if (abstract.trim().length < 50) {
          setStepError(
            'Structured abstract must be at least 50 characters long.',
          );
          return false;
        }
        if (
          keywords
            .split(',')
            .map((k) => k.trim())
            .filter(Boolean).length < 2
        ) {
          setStepError('Enter at least 2 comma-separated keywords.');
          return false;
        }
        return true;
      case 8:
        if (!ethicsConfirmed || !competingInterestsDeclared) {
          setStepError(
            'Please confirm both publication ethics and competing-interests declarations.',
          );
          return false;
        }
        return true;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (!validateCurrentStep()) return;
    setStep((s) => Math.min(10, s + 1));
  };

  const handleBack = () => {
    setStepError('');
    setStep((s) => Math.max(1, s - 1));
  };

  const handleSaveDraft = () => {
    saveSubmissionDraft({
      step,
      journalSlug,
      title,
      articleType,
      abstract,
      keywords,
      authors,
      suggestedReviewers,
      ethicsConfirmed,
      competingInterestsDeclared,
      licenseChoice,
      coverLetter,
      fileName,
    });
    showToast({
      title: 'Draft Saved Locally',
      message: `Saved at Step ${step} of 10 in browser localStorage.`,
      variant: 'success',
    });
  };

  const handleSubmitDemo = () => {
    if (!validateCurrentStep()) return;
    // The author's own calendar date, in the YYYY-MM-DD form that en-CA uses.
    const today = new Date().toLocaleDateString('en-CA');
    const record: DemoSubmissionRecord = {
      id: `XLV-DEMO-${new Date().getUTCFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`,
      manuscriptTitle: title.trim(),
      journalSlug: selectedJournal.slug,
      journalTitle: selectedJournal.title,
      articleType,
      submittedDate: today,
      lastUpdated: today,
      status: 'Initial Technical Check (Demo)',
      reviewProgressPercent: 20,
      editorialDecisionNote:
        'Frontend simulation receipt created locally. No external editorial system or live peer review was initiated.',
      abstract: abstract.trim(),
      keywords: keywords
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
      authorsSummary: authors.map((a) => a.name).join(', '),
    };
    addSubmittedManuscript(record);
    setSubmittedRecord(record);
    showToast({
      title: 'Demo Submission Recorded',
      message: `Simulation ID ${record.id} added to Author Submissions.`,
      variant: 'success',
    });
  };

  if (submittedRecord) {
    return (
      <section className="rounded-card border border-border bg-page p-6 shadow-ambient sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-lime text-ink">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center rounded-full bg-surface px-3 py-1 text-xs font-bold text-ink border border-border">
              Frontend Simulation Receipt (Not Sent to Live Journal)
            </span>
            <h2 className="mt-3 font-sans text-2xl font-bold text-ink">
              Simulated Manuscript Submission Recorded
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              This is a client-side demonstration stored in your browser{' '}
              <code>localStorage</code>. No real editorial transfer or peer-review
              assignment occurred.
            </p>

            <dl className="mt-6 grid grid-cols-1 gap-4 rounded-card border border-border bg-surface p-5 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium text-muted">
                  Demonstration Receipt ID
                </dt>
                <dd className="mt-1 font-mono font-bold text-ink">
                  {submittedRecord.id}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted">Target Journal</dt>
                <dd className="mt-1 font-semibold text-ink">
                  {submittedRecord.journalTitle}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium text-muted">
                  Manuscript Title
                </dt>
                <dd className="mt-1 font-editorial text-lg font-medium text-ink">
                  {submittedRecord.manuscriptTitle}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted">License Choice</dt>
                <dd className="mt-1 font-medium text-ink">{licenseChoice}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted">Attached File</dt>
                <dd className="mt-1 font-mono text-xs text-ink">{fileName}</dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/author/submissions"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-lime px-6 py-2.5 text-sm font-bold text-ink hover:bg-lime-hover"
              >
                <span>Track in Submission Tracker</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={() => {
                  clearSubmissionDraft();
                  setSubmittedRecord(null);
                  setStep(1);
                  setTitle('');
                  setAbstract('');
                  setKeywords('');
                  setFileName('');
                }}
                className="inline-flex min-h-[42px] items-center rounded-full border border-ink px-5 py-2.5 text-sm font-bold text-ink hover:bg-surface"
              >
                Start Another Demo Submission
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      {/* Explicit Demo Notice Banner */}
      <div className="flex items-start gap-3 rounded-card border border-border bg-surface p-4 text-sm text-ink">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-olive" aria-hidden="true" />
        <p className="leading-relaxed">
          <strong>Frontend Simulation Workflow:</strong> Complete all 10 manuscript
          submission steps below. Validation, file checks, draft saving, and
          submission tracking run locally in your browser without submitting to a
          real editorial server.
        </p>
      </div>

      {/* 10-Step Progress Bar */}
      <nav
        aria-label="Manuscript submission steps"
        className="rounded-card border border-border bg-page p-4 shadow-ambient"
      >
        <div className="mb-3 flex items-center justify-between text-xs font-bold">
          <span className="text-ink">
            Step {step} of {STEPS.length}: {STEPS[step - 1].label}
          </span>
          <span className="text-muted">
            {Math.round((step / STEPS.length) * 100)}% Complete
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-surface">
          <div
            className="h-full rounded-full bg-lime transition-all duration-300"
            style={{ width: `${(step / STEPS.length) * 100}%` }}
          />
        </div>
        <ol className="mt-4 grid grid-cols-5 gap-1.5 sm:grid-cols-10">
          {STEPS.map((s) => {
            const done = s.id < step;
            const current = s.id === step;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => {
                    if (s.id <= step) {
                      setStepError('');
                      setStep(s.id);
                    }
                  }}
                  disabled={s.id > step}
                  className={`flex w-full flex-col items-center gap-1 rounded-lg px-1 py-1.5 text-[11px] font-medium transition-colors ${
                    current
                      ? 'bg-lime font-bold text-ink'
                      : done
                        ? 'bg-surface text-ink hover:bg-surface-soft'
                        : 'text-muted opacity-60 cursor-not-allowed'
                  }`}
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full border border-current text-[10px]">
                    {done ? <Check className="h-3 w-3" /> : s.id}
                  </span>
                  <span className="hidden truncate sm:block">{s.label}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Step Content Card */}
      <div className="rounded-card border border-border bg-page p-6 shadow-ambient sm:p-8">
        {stepError && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-2.5 rounded-card border border-error bg-[#FFF5F5] p-4 text-sm text-error"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{stepError}</span>
          </div>
        )}

        {/* Step 1: Select Journal */}
        {step === 1 && (
          <div className="space-y-5">
            <h2 className="font-sans text-xl font-bold text-ink">
              1. Select Target Journal
            </h2>
            <div>
              <label
                htmlFor="sub-journal"
                className="mb-1.5 block text-sm font-bold text-ink"
              >
                Target Journal <span className="text-error">*</span>
              </label>
              <select
                id="sub-journal"
                value={journalSlug}
                onChange={(e) => setJournalSlug(e.target.value)}
                className="min-h-[44px] w-full rounded-full border border-border bg-page px-5 text-sm text-ink focus:border-ink"
              >
                {allJournals.map((j) => (
                  <option key={j.slug} value={j.slug}>
                    {j.title} ({j.accessModel} · {j.sampleIssnOnline})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="sub-si"
                className="mb-1.5 block text-sm font-bold text-ink"
              >
                Special Issue (Optional)
              </label>
              <select
                id="sub-si"
                value={specialIssueSlug}
                onChange={(e) => setSpecialIssueSlug(e.target.value)}
                className="min-h-[44px] w-full rounded-full border border-border bg-page px-5 text-sm text-ink focus:border-ink"
              >
                <option value="">Regular Issue Submission</option>
                {allSpecialIssues.map((si) => (
                  <option key={si.slug} value={si.slug}>
                    {si.title} ({si.status})
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Step 2: Manuscript Information */}
        {step === 2 && (
          <div className="space-y-5">
            <h2 className="font-sans text-xl font-bold text-ink">
              2. Manuscript Information
            </h2>
            <div>
              <label
                htmlFor="sub-title"
                className="mb-1.5 block text-sm font-bold text-ink"
              >
                Full Manuscript Title <span className="text-error">*</span>
              </label>
              <input
                id="sub-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Mechanistic Auditing of Cross-Modal Grounding in Clinical Foundation Models"
                className="min-h-[44px] w-full rounded-full border border-border bg-page px-5 text-sm text-ink focus:border-ink"
              />
            </div>
            <div>
              <label
                htmlFor="sub-type"
                className="mb-1.5 block text-sm font-bold text-ink"
              >
                Article Type <span className="text-error">*</span>
              </label>
              <select
                id="sub-type"
                value={articleType}
                onChange={(e) => setArticleType(e.target.value as ArticleType)}
                className="min-h-[44px] w-full rounded-full border border-border bg-page px-5 text-sm text-ink focus:border-ink"
              >
                {ARTICLE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Step 3: Upload Manuscript */}
        {step === 3 && (
          <div className="space-y-5">
            <h2 className="font-sans text-xl font-bold text-ink">
              3. Upload Manuscript File
            </h2>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`rounded-card border-2 border-dashed p-8 text-center transition-colors ${
                isDragging
                  ? 'border-ink bg-lime/20'
                  : 'border-border bg-surface'
              }`}
            >
              <Upload
                className="mx-auto h-9 w-9 text-ink"
                aria-hidden="true"
              />
              <p className="mt-3 text-sm font-bold text-ink">
                Drag and drop your manuscript file here
              </p>
              <p className="mt-1 text-xs text-muted">
                Accepted formats: PDF, DOCX, LaTeX (.tex), or ZIP archive (max 50 MB).
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full bg-lime px-5 text-xs font-bold text-ink hover:bg-lime-hover">
                  <span>Choose File</span>
                  <input
                    type="file"
                    accept=".pdf,.docx,.tex,.zip"
                    onChange={handleFileInputChange}
                    className="sr-only"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setFileName('sample-manuscript-draft.pdf');
                    setFileSizeLabel('1.4 MB (Sample)');
                    setStepError('');
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-ink bg-page px-4 text-xs font-bold text-ink hover:bg-surface"
                >
                  Use Sample Manuscript File
                </button>
              </div>
            </div>

            {fileName && (
              <div className="flex items-center justify-between rounded-card border border-border bg-page p-4">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-olive" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-bold text-ink">{fileName}</p>
                    <p className="text-xs text-muted">
                      {fileSizeLabel || 'Validated client-side file'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFileName('');
                    setFileSizeLabel('');
                  }}
                  className="text-xs font-bold text-error hover:underline"
                >
                  Remove
                </button>
              </div>
            )}
          </div>
        )}

        {/* Step 4: Add Authors */}
        {step === 4 && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-sans text-xl font-bold text-ink">
                4. Authors &amp; Corresponding Contact
              </h2>
              <button
                type="button"
                onClick={() =>
                  setAuthors((prev) => [
                    ...prev,
                    {
                      name: '',
                      email: '',
                      affiliation: '',
                      orcid: '',
                      isCorresponding: false,
                    },
                  ])
                }
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-ink px-4 text-xs font-bold text-ink hover:bg-lime"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Co-Author</span>
              </button>
            </div>

            <div className="space-y-4">
              {authors.map((author, index) => (
                <div
                  key={index}
                  className="rounded-card border border-border bg-surface p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-muted">
                      Author #{index + 1}
                    </span>
                    <div className="flex items-center gap-3">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-ink">
                        <input
                          type="radio"
                          name="corresponding-author"
                          checked={author.isCorresponding}
                          onChange={() =>
                            setAuthors((prev) =>
                              prev.map((a, idx) => ({
                                ...a,
                                isCorresponding: idx === index,
                              })),
                            )
                          }
                          className="accent-ink"
                        />
                        <span>Corresponding</span>
                      </label>
                      {authors.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setAuthors((prev) =>
                              prev.filter((_, idx) => idx !== index),
                            )
                          }
                          className="inline-flex items-center gap-1 text-xs font-bold text-error hover:underline"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <input
                      type="text"
                      placeholder="Full Name *"
                      value={author.name}
                      onChange={(e) =>
                        setAuthors((prev) =>
                          prev.map((a, idx) =>
                            idx === index ? { ...a, name: e.target.value } : a,
                          ),
                        )
                      }
                      className="min-h-[42px] rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink"
                    />
                    <input
                      type="email"
                      placeholder="Institutional Email *"
                      value={author.email}
                      onChange={(e) =>
                        setAuthors((prev) =>
                          prev.map((a, idx) =>
                            idx === index ? { ...a, email: e.target.value } : a,
                          ),
                        )
                      }
                      className="min-h-[42px] rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink"
                    />
                    <input
                      type="text"
                      placeholder="ORCID iD (Optional)"
                      value={author.orcid}
                      onChange={(e) =>
                        setAuthors((prev) =>
                          prev.map((a, idx) =>
                            idx === index ? { ...a, orcid: e.target.value } : a,
                          ),
                        )
                      }
                      className="min-h-[42px] rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 5: Affiliations */}
        {step === 5 && (
          <div className="space-y-5">
            <h2 className="font-sans text-xl font-bold text-ink">
              5. Institutional Affiliations
            </h2>
            <div className="space-y-4">
              {authors.map((author, index) => (
                <div
                  key={index}
                  className="rounded-card border border-border bg-surface p-4"
                >
                  <label
                    htmlFor={`affil-${index}`}
                    className="mb-1.5 block text-sm font-bold text-ink"
                  >
                    {author.name || `Author #${index + 1}`} — Institution &amp;
                    Department <span className="text-error">*</span>
                  </label>
                  <input
                    id={`affil-${index}`}
                    type="text"
                    value={author.affiliation}
                    onChange={(e) =>
                      setAuthors((prev) =>
                        prev.map((a, idx) =>
                          idx === index
                            ? { ...a, affiliation: e.target.value }
                            : a,
                        ),
                      )
                    }
                    placeholder="e.g., Department of Computer Science, University of Oxford (Demo)"
                    className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 6: Abstract & Keywords */}
        {step === 6 && (
          <div className="space-y-5">
            <h2 className="font-sans text-xl font-bold text-ink">
              6. Abstract &amp; Keywords
            </h2>
            <div>
              <label
                htmlFor="sub-abstract"
                className="mb-1.5 block text-sm font-bold text-ink"
              >
                Structured Abstract <span className="text-error">*</span>
              </label>
              <textarea
                id="sub-abstract"
                rows={5}
                value={abstract}
                onChange={(e) => setAbstract(e.target.value)}
                placeholder="Summarize background, methodology, primary quantitative results, and scholarly conclusions (minimum 50 characters)..."
                className="w-full rounded-card border border-border bg-page p-4 font-editorial text-base text-ink focus:border-ink"
              />
            </div>
            <div>
              <label
                htmlFor="sub-keywords"
                className="mb-1.5 block text-sm font-bold text-ink"
              >
                Keywords (comma-separated) <span className="text-error">*</span>
              </label>
              <input
                id="sub-keywords"
                type="text"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder="e.g., Mechanistic Interpretability, Sparse Autoencoders, Clinical AI"
                className="min-h-[44px] w-full rounded-full border border-border bg-page px-5 text-sm text-ink focus:border-ink"
              />
            </div>
          </div>
        )}

        {/* Step 7: Suggested Reviewers & Cover Letter */}
        {step === 7 && (
          <div className="space-y-5">
            <h2 className="font-sans text-xl font-bold text-ink">
              7. Suggested Reviewers &amp; Cover Letter
            </h2>
            <div>
              <label
                htmlFor="sub-reviewers"
                className="mb-1.5 block text-sm font-bold text-ink"
              >
                Suggested Independent Referees (Optional)
              </label>
              <textarea
                id="sub-reviewers"
                rows={3}
                value={suggestedReviewers}
                onChange={(e) => setSuggestedReviewers(e.target.value)}
                placeholder="List up to 3 independent scholars (Name, Institution, Institutional Email) with no recent co-authorship..."
                className="w-full rounded-card border border-border bg-page p-4 text-sm text-ink focus:border-ink"
              />
            </div>
            <div>
              <label
                htmlFor="sub-cover"
                className="mb-1.5 block text-sm font-bold text-ink"
              >
                Cover Letter to the Editor-in-Chief (Optional)
              </label>
              <textarea
                id="sub-cover"
                rows={4}
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Describe the novel scholarly contribution and alignment with the journal's Aims & Scope..."
                className="w-full rounded-card border border-border bg-page p-4 text-sm text-ink focus:border-ink"
              />
            </div>
          </div>
        )}

        {/* Step 8: Ethics Declarations */}
        {step === 8 && (
          <div className="space-y-5">
            <h2 className="font-sans text-xl font-bold text-ink">
              8. Research Integrity &amp; Ethics Declarations
            </h2>
            <label className="flex cursor-pointer items-start gap-3 rounded-card border border-border bg-surface p-4">
              <input
                type="checkbox"
                checked={ethicsConfirmed}
                onChange={(e) => setEthicsConfirmed(e.target.checked)}
                className="mt-1 h-4 w-4 shrink-0 accent-ink"
              />
              <span className="text-sm leading-relaxed text-ink">
                <strong>Originality &amp; COPE Compliance (Required):</strong> I
                confirm that this demonstration manuscript is original, not under
                consideration elsewhere, and adheres to Xilvora Ink Publication
                Ethics standards.
              </span>
            </label>
            <label className="flex cursor-pointer items-start gap-3 rounded-card border border-border bg-surface p-4">
              <input
                type="checkbox"
                checked={competingInterestsDeclared}
                onChange={(e) => setCompetingInterestsDeclared(e.target.checked)}
                className="mt-1 h-4 w-4 shrink-0 accent-ink"
              />
              <span className="text-sm leading-relaxed text-ink">
                <strong>
                  Competing Interests, Data &amp; AI Disclosure (Required):
                </strong>{' '}
                All funding sources, potential conflicts of interest, data
                availability statements, and any AI-assisted tools used are
                disclosed in the manuscript.
              </span>
            </label>
          </div>
        )}

        {/* Step 9: Copyright & Licensing */}
        {step === 9 && (
          <div className="space-y-5">
            <h2 className="font-sans text-xl font-bold text-ink">
              9. Copyright &amp; Open Access Licensing
            </h2>
            <div className="space-y-3">
              {(
                [
                  {
                    id: 'CC BY 4.0',
                    desc: 'Recommended Gold Open Access license: authors retain copyright; allows unrestricted reuse with attribution.',
                  },
                  {
                    id: 'CC BY-NC-ND 4.0',
                    desc: 'Non-Commercial, No-Derivatives Open Access license when required by institutional policy.',
                  },
                  {
                    id: 'Standard Publishing Agreement',
                    desc: 'Subscription / Hybrid pathway with Green OA repository self-archiving rights.',
                  },
                ] as const
              ).map((opt) => (
                <label
                  key={opt.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-card border p-4 transition-colors ${
                    licenseChoice === opt.id
                      ? 'border-ink bg-lime/20'
                      : 'border-border bg-surface hover:border-ink'
                  }`}
                >
                  <input
                    type="radio"
                    name="license-choice"
                    checked={licenseChoice === opt.id}
                    onChange={() => setLicenseChoice(opt.id)}
                    className="mt-1 accent-ink"
                  />
                  <div>
                    <p className="text-sm font-bold text-ink">{opt.id}</p>
                    <p className="mt-0.5 text-xs text-muted">{opt.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Step 10: Final Review & Submission */}
        {step === 10 && (
          <div className="space-y-5">
            <h2 className="font-sans text-xl font-bold text-ink">
              10. Final Review &amp; Simulated Submission
            </h2>
            <dl className="divide-y divide-border rounded-card border border-border bg-surface text-sm">
              <div className="grid gap-2 p-4 sm:grid-cols-3">
                <dt className="font-medium text-muted">Target Journal</dt>
                <dd className="font-bold text-ink sm:col-span-2">
                  {selectedJournal.title}
                </dd>
              </div>
              <div className="grid gap-2 p-4 sm:grid-cols-3">
                <dt className="font-medium text-muted">Title &amp; Type</dt>
                <dd className="font-editorial font-medium text-ink sm:col-span-2">
                  {title} ({articleType})
                </dd>
              </div>
              <div className="grid gap-2 p-4 sm:grid-cols-3">
                <dt className="font-medium text-muted">Manuscript File</dt>
                <dd className="font-mono text-xs text-ink sm:col-span-2">
                  {fileName}
                </dd>
              </div>
              <div className="grid gap-2 p-4 sm:grid-cols-3">
                <dt className="font-medium text-muted">Authors</dt>
                <dd className="text-ink sm:col-span-2">
                  {authors.map((a) => `${a.name} (${a.affiliation})`).join('; ')}
                </dd>
              </div>
              <div className="grid gap-2 p-4 sm:grid-cols-3">
                <dt className="font-medium text-muted">License</dt>
                <dd className="font-bold text-ink sm:col-span-2">
                  {licenseChoice}
                </dd>
              </div>
            </dl>
          </div>
        )}

        {/* Wizard Controls Footer */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6">
          <div className="flex flex-wrap items-center gap-2.5">
            {step > 1 && (
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-ink px-5 text-sm font-bold text-ink hover:bg-surface"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Previous</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleSaveDraft}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-border bg-surface px-4 text-xs font-bold text-ink hover:border-ink"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>Save Draft</span>
            </button>
          </div>

          {step < 10 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-lime px-6 text-sm font-bold text-ink hover:bg-lime-hover"
            >
              <span>Next Step</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmitDemo}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-lime px-7 text-sm font-bold text-ink hover:bg-lime-hover"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Submit Manuscript (Demo)</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default SubmissionForm;
