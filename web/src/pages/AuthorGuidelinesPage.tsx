import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckSquare,
  Database,
  Eye,
  FileCode2,
  FileText,
  FileUp,
  Scale,
  Users,
} from 'lucide-react';
import { usePageSeo } from '../utils/seo';
import { PageHeader } from '../components/common/PageHeader';
import { SectionHeading } from '../components/common/SectionHeading';
import { DownloadButton } from '../components/scholarly/DownloadButton';
import { Modal } from '../components/common/Modal';

const LATEX_TEMPLATE_PREVIEW = `% Xilvora Ink — LaTeX Manuscript Starter (Demonstration)
\\documentclass[11pt,twoside]{article}
\\usepackage[utf8]{inputenc}
\\usepackage{amsmath,amssymb,graphicx,booktabs}
\\usepackage[hidelinks]{hyperref}

\\title{Your Descriptive Scholarly Manuscript Title}
\\author{First Author$^{1,*}$, Second Author$^{2}$ \\\\
  \\small $^{1}$Northbridge Institute of Technology (Demonstration Affiliation) \\\\
  \\small $^{*}$Corresponding author: author@institution.edu}
\\date{}

\\begin{document}
\\maketitle

\\begin{abstract}
Concise structured summary (150--250 words) covering problem statement, methodology, key empirical or theoretical findings, and limitations.
\\end{abstract}

\\noindent\\textbf{Keywords:} Reproducibility; Open Science; Scholarly Typography

\\section{Introduction}
State research motivation, gap, and primary contributions.

\\section{Methodology \\& Data Availability}
Describe experimental setup, statistical calibration, and repository artifacts.

\\section{Results \\& Discussion}
Present findings referencing vector figures and booktabs tables.

\\end{document}`;

const WORD_STRUCTURE_PREVIEW = `XILVORA INK — STRUCTURED MANUSCRIPT CHECKLIST & DOCX OUTLINE (DEMO)
==================================================================

1. Title Page Information
   - Concise, informative title (no undefined acronyms)
   - Full author names, affiliations, Sample ORCID iDs, and corresponding author email
   - CRediT contributor role taxonomy statement

2. Abstract & Keywords
   - 150–250 words self-contained abstract
   - 4–6 indexable keywords separated by semicolons

3. Main Manuscript Body
   - Introduction (context & testable hypotheses)
   - Methods / Theoretical Framework (including seed & statistical power notes)
   - Results & Tables (editable tables, not pasted raster screenshots)
   - Discussion & Limitations

4. Declarations & Compliance
   - Funding Statement & Grant Identifiers
   - Conflicts of Interest Disclosure
   - Data & Code Availability Statement
   - AI-Assisted Writing/Coding Disclosure (mandatory)`;

const BIBTEX_STARTER = `@article{xilvora_sample_2026,
  author  = {Linwood, Clara and Choy, Mei-Ling},
  title   = {Sparse Autoencoder Auditing of Cross-Modal Grounding in Multimodal Transformers},
  journal = {Computational Intelligence \\& Autonomous Systems},
  year    = {2026},
  volume  = {9},
  number  = {2},
  pages   = {112--134},
  doi     = {10.0000/demo.xilvora.2026.101},
  note    = {Sample Demonstration Citation}
}`;

export function AuthorGuidelinesPage() {
  usePageSeo({
    title: 'Author Guidelines — Formatting, Templates & Data Availability',
    description:
      'Manuscript preparation guidelines for Xilvora Ink: LaTeX and Word starter templates, figure resolution standards, CRediT authorship, preprints, and CC BY 4.0 licensing.',
    canonicalPath: '/authors/guidelines',
    ogType: 'website',
  });

  const [previewKind, setPreviewKind] = useState<'latex' | 'word' | null>(null);

  return (
    <div>
      <PageHeader
        eyebrow="Manuscript Preparation"
        badge="Author Documentation"
        title="Author Guidelines & Submission Templates"
        subtitle="Practical instructions for preparing reproducible manuscripts, figures, data availability statements, and ethical disclosures prior to submission."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'For Authors', to: '/authors' },
          { label: 'Author Guidelines' },
        ]}
      >
        <Link
          to="/submit"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-editorial bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-secondary"
        >
          <FileUp className="h-4 w-4" aria-hidden="true" />
          <span>Submit Manuscript (Demo)</span>
        </Link>
      </PageHeader>

      <div className="mx-auto max-w-container space-y-12 px-4 py-10 sm:px-6 lg:px-8">
        {/* Starter Templates & Client-Side Blob Downloads */}
        <section aria-label="Manuscript Templates and Starter Downloads">
          <SectionHeading
            eyebrow="Templates & Starters"
            title="LaTeX, Structured Outline & Citation Starters"
            description="Preview templates inline or generate clean client-side demonstration starter files directly in your browser."
            className="mb-6"
          />

          <div className="grid gap-5 md:grid-cols-3">
            <article className="flex flex-col justify-between rounded-card border border-border bg-page p-5">
              <div>
                <div className="flex items-center gap-2 text-primary">
                  <FileCode2 className="h-5 w-5" aria-hidden="true" />
                  <span className="text-xs font-bold uppercase tracking-wide">
                    LaTeX Starter (.tex)
                  </span>
                </div>
                <h3 className="mt-2 font-serif text-lg font-bold text-navy">
                  Xilvora Ink LaTeX Article Class
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink">
                  Single- and two-column mathematics-ready starter file preconfigured with <code>booktabs</code>, <code>hyperref</code>, and structured declarations.
                </p>
              </div>
              <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => setPreviewKind('latex')}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-editorial border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-navy hover:border-primary hover:text-primary"
                >
                  <Eye className="h-4 w-4" aria-hidden="true" />
                  <span>Preview Template</span>
                </button>
                <DownloadButton
                  title="Xilvora Ink LaTeX Starter"
                  formatLabel="LaTeX .tex"
                  filename="xilvora-ink-article-template-demo.tex"
                  fileContentGenerator={() => LATEX_TEMPLATE_PREVIEW}
                />
              </div>
            </article>

            <article className="flex flex-col justify-between rounded-card border border-border bg-page p-5">
              <div>
                <div className="flex items-center gap-2 text-primary">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                  <span className="text-xs font-bold uppercase tracking-wide">
                    Manuscript Checklist (.txt)
                  </span>
                </div>
                <h3 className="mt-2 font-serif text-lg font-bold text-navy">
                  Word / Docs Structure Guide
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink">
                  Section-by-section outline for Word and LibreOffice manuscripts covering title pages, CRediT roles, editable tables, and disclosures.
                </p>
              </div>
              <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => setPreviewKind('word')}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-editorial border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-navy hover:border-primary hover:text-primary"
                >
                  <Eye className="h-4 w-4" aria-hidden="true" />
                  <span>Preview Guide</span>
                </button>
                <DownloadButton
                  title="Xilvora Ink Manuscript Checklist"
                  formatLabel="Guide TXT"
                  filename="xilvora-ink-manuscript-checklist-demo.txt"
                  fileContentGenerator={() => WORD_STRUCTURE_PREVIEW}
                  variant="secondary"
                />
              </div>
            </article>

            <article className="flex flex-col justify-between rounded-card border border-border bg-page p-5">
              <div>
                <div className="flex items-center gap-2 text-primary">
                  <CheckSquare className="h-5 w-5" aria-hidden="true" />
                  <span className="text-xs font-bold uppercase tracking-wide">
                    Bibliography Sample (.bib)
                  </span>
                </div>
                <h3 className="mt-2 font-serif text-lg font-bold text-navy">
                  BibTeX Reference Starter
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink">
                  Sample BibTeX entry demonstrating Sample DOI formatting and journal abbreviation conventions for reference managers.
                </p>
              </div>
              <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-4">
                <DownloadButton
                  title="Xilvora Ink BibTeX Sample"
                  formatLabel="BibTeX .bib"
                  filename="xilvora-ink-sample-references.bib"
                  fileContentGenerator={() => BIBTEX_STARTER}
                  variant="secondary"
                />
              </div>
            </article>
          </div>
        </section>

        {/* Detailed Manuscript Preparation Sections */}
        <section aria-label="Manuscript Formatting and Policy Standards" className="grid gap-6 lg:grid-cols-2">
          <article className="rounded-card border border-border bg-page p-5 sm:p-6">
            <h2 className="font-serif text-xl font-bold text-navy">
              1. Formatting & Article Structure
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-ink">
              <li>
                <strong>Double-Blind Readiness:</strong> When submitting to double-blind venues, omit author names and institutional URLs from the main manuscript PDF and place them in the cover page / portal metadata.
              </li>
              <li>
                <strong>Abstracts:</strong> Provide a concise 150–250 word abstract summarizing objectives, methodology, primary quantitative or qualitative outcomes, and limitations.
              </li>
              <li>
                <strong>References:</strong> Numbered citations (IEEE-style) or author-year citations are both accepted at initial submission; include DOIs wherever assigned.
              </li>
            </ul>
          </article>

          <article className="rounded-card border border-border bg-page p-5 sm:p-6">
            <h2 className="font-serif text-xl font-bold text-navy">
              2. Figures, Schematics & Tables
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-ink">
              <li>
                <strong>Vector Preferred:</strong> Submit plots and architectural diagrams as crisp SVG, PDF, or EPS vectors; raster micrographs should be at least 300 DPI.
              </li>
              <li>
                <strong>Accessible Palettes & Alt Text:</strong> Use colorblind-safe palettes with distinct line styles/markers and provide concise alt text descriptions for every figure.
              </li>
              <li>
                <strong>Editable Tables:</strong> Format tables in LaTeX or Word rather than embedding screenshots so screen readers and JATS XML pipelines can parse headers cleanly.
              </li>
            </ul>
          </article>

          <article className="rounded-card border border-border bg-page p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-navy">
              <Database className="h-5 w-5 text-primary" aria-hidden="true" />
              <span>3. Data, Code & Artifact Availability</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink">
              Every empirical or computational submission must include a dedicated <strong>Data &amp; Artifact Availability Statement</strong> specifying:
            </p>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm text-ink">
              <li>Persistent repository identifiers or controlled-access governance rules for clinical/human data.</li>
              <li>Software environment manifests, random seeds, and hyperparameter tables for computational experiments.</li>
              <li>Explicit separation between real empirical cohorts and synthetic benchmark datasets.</li>
            </ul>
          </article>

          <article className="rounded-card border border-border bg-page p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-navy">
              <Users className="h-5 w-5 text-primary" aria-hidden="true" />
              <span>4. Authorship, CRediT & AI Disclosure</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink">
              All listed authors must satisfy substantive scholarly contribution criteria (conceptualization, methodology, investigation, analysis, or writing) and approve the final version.
            </p>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm text-ink">
              <li>Automated generative tools cannot be listed as co-authors.</li>
              <li>Any use of AI tools for prose editing, translation, or code assistance must be disclosed in a dedicated Methods/Acknowledgments note.</li>
            </ul>
          </article>

          <article className="rounded-card border border-border bg-page p-5 sm:p-6">
            <h2 className="font-serif text-xl font-bold text-navy">
              5. Preprint Policy
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink">
              Xilvora Ink encourages early scholarly sharing. Posting a working paper or preprint on a non-commercial academic server (e.g., institutional repository or disciplinary archive) does not constitute prior publication. Authors should disclose the preprint link in the cover letter.
            </p>
          </article>

          <article className="rounded-card border border-border bg-page p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-navy">
              <Scale className="h-5 w-5 text-primary" aria-hidden="true" />
              <span>6. Licensing & Permissions</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink">
              Open Access publications are distributed under{' '}
              <strong>Creative Commons Attribution 4.0 (CC BY 4.0)</strong>, with authors retaining copyright. Review full reuse guidance on our{' '}
              <Link
                to="/open-access"
                className="font-semibold text-primary hover:underline"
              >
                Open Access Policy
              </Link>{' '}
              and{' '}
              <Link
                to="/permissions"
                className="font-semibold text-primary hover:underline"
              >
                Permissions
              </Link>{' '}
              pages.
            </p>
          </article>
        </section>
      </div>

      {previewKind !== null && (
        <Modal
          isOpen
          onClose={() => setPreviewKind(null)}
          title={
            previewKind === 'latex'
              ? 'LaTeX Starter Template Preview (Demo)'
              : 'Word / Structured Manuscript Guide Preview (Demo)'
          }
          subtitle="Client-side starter outline ready for local editing"
          size="lg"
        >
          <pre className="max-h-[60vh] overflow-auto rounded-editorial border border-border bg-surface p-4 font-mono text-xs leading-relaxed text-navy">
            {previewKind === 'latex'
              ? LATEX_TEMPLATE_PREVIEW
              : WORD_STRUCTURE_PREVIEW}
          </pre>
        </Modal>
      )}
    </div>
  );
}

export default AuthorGuidelinesPage;
