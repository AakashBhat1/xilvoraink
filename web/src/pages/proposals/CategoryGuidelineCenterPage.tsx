import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Download, FileCheck2 } from 'lucide-react';
import {
  PROPOSAL_GUIDELINES,
  PROPOSAL_TEMPLATES,
  downloadProposalTemplate,
  type CategoryGuidelineContent,
} from '../../data/proposalGuidelines';
import { usePageSeo } from '../../utils/seo';
import { PageHeader } from '../../components/common/PageHeader';
import { Accordion } from '../../components/common/Accordion';
import { PageTransition } from '../../components/common/MotionPrimitives';

export function CategoryGuidelineCenterPage({
  guidelineKey,
}: {
  guidelineKey: CategoryGuidelineContent['slug'];
}) {
  const guide = PROPOSAL_GUIDELINES[guidelineKey];
  const categoryTemplates = PROPOSAL_TEMPLATES.filter(
    (t) => t.category === guide.category,
  );

  usePageSeo({
    title: `${guide.title} | Xilvora Ink`,
    description: guide.subtitle,
    canonicalPath: `/proposal-guidelines/${guide.slug}`,
  });

  return (
    <PageTransition>
      <PageHeader
        eyebrow={guide.eyebrow}
        badge="Configurable Guide"
        title={guide.title}
        subtitle={guide.subtitle}
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Publishing Guidelines', to: '/publishing-guidelines' },
          { label: guide.title },
        ]}
      >
        <Link
          to={guide.landingPath}
          className="inline-flex min-h-[44px] items-center rounded-full border border-border bg-page px-5 py-2 text-sm font-medium text-ink hover:border-ink"
        >
          Category Overview
        </Link>
        <Link
          to={guide.submitPath}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-lime px-6 py-2 text-sm font-bold text-ink hover:bg-lime-hover"
        >
          <span>Start Submission</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </PageHeader>

      <div className="mx-auto max-w-container space-y-12 px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-card border border-ink/20 bg-surface p-5 text-xs leading-relaxed text-charcoal">
          <strong>Important Scope Note:</strong> These guidelines serve as configurable proposed Xilvora Ink publisher criteria. They are not represented as official requirements of Springer Nature, IEEE, Elsevier, or Wiley, and compliance with guidelines does not guarantee acceptance or database indexing.
        </div>

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-card border border-border bg-page p-6 shadow-ambient">
            <h2 className="text-xl font-bold text-ink">Overview &amp; Eligibility</h2>
            <p className="mt-2 font-editorial text-sm leading-relaxed text-charcoal">
              {guide.overview}
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-ink">
              {guide.eligibility.map((e) => (
                <li key={e} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-olive" aria-hidden="true" />
                  <span>{e}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-card border border-border bg-page p-6 shadow-ambient">
            <h2 className="text-xl font-bold text-ink">Required Information &amp; Documents</h2>
            <ul className="mt-3 space-y-2 text-sm text-charcoal">
              {guide.requiredInformation.map((info) => (
                <li key={info} className="flex items-start gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink" aria-hidden="true" />
                  <span>{info}</span>
                </li>
              ))}
            </ul>
            <h3 className="mt-5 text-xs font-bold uppercase tracking-wide text-muted">
              Core Submission Files
            </h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink">
              {guide.requiredDocuments.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* Detailed Topics Explained */}
        <section>
          <h2 className="text-2xl font-bold text-ink">Detailed Preparation Guidance</h2>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {guide.topicsExplained.map((topic) => (
              <article
                key={topic.heading}
                className="rounded-card border border-border bg-surface p-5"
              >
                <h3 className="text-base font-bold text-ink">{topic.heading}</h3>
                <p className="mt-2 font-editorial text-sm leading-relaxed text-charcoal">
                  {topic.summary}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Formatting, Criteria & Editorial Workflow */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-card border border-border bg-page p-6">
            <h2 className="text-xl font-bold text-ink">Evaluation Criteria</h2>
            <div className="mt-4 space-y-3">
              {guide.evaluationCriteria.map((ec) => (
                <div key={ec.criterion} className="rounded-card bg-surface p-4">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-ink">{ec.criterion}</span>
                    <span className="rounded-full bg-lime px-2.5 py-0.5 font-bold text-ink">
                      {ec.weightNote}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-charcoal">{ec.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-card border border-border bg-page p-6">
              <h2 className="text-xl font-bold text-ink">Formatting &amp; Preparation</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-charcoal">
                {guide.formattingInstructions.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-card border border-border bg-page p-6">
              <h2 className="text-xl font-bold text-ink">Editorial Evaluation Stages</h2>
              <ol className="mt-3 space-y-2 text-sm text-charcoal">
                {guide.workflowSteps.map((w) => (
                  <li key={w.stage}>
                    <strong className="text-ink">{w.stage}:</strong> {w.detail}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Checklist + Downloadable Category Templates */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-card border border-border bg-surface p-6">
            <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
              <FileCheck2 className="h-5 w-5" aria-hidden="true" />
              <span>Pre-Submission Checklist</span>
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-ink">
              {guide.checklist.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-olive" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-card border border-border bg-page p-6">
            <h2 className="text-xl font-bold text-ink">
              Downloadable Templates ({categoryTemplates.length})
            </h2>
            <ul className="mt-4 space-y-3">
              {categoryTemplates.map((tpl) => (
                <li
                  key={tpl.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-surface p-3.5"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-ink">{tpl.title}</p>
                    <p className="text-xs text-muted">{tpl.fileName}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadProposalTemplate(tpl)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-lime px-4 py-1.5 text-xs font-bold text-ink hover:bg-lime-hover"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Download</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Category FAQs */}
        <section>
          <h2 className="mb-4 text-2xl font-bold text-ink">
            Frequently Asked Questions
          </h2>
          <Accordion
            items={guide.faqs.map((f) => ({
              id: f.id,
              title: f.title,
              content: <p className="text-sm leading-relaxed text-charcoal">{f.content}</p>,
            }))}
            defaultOpenIds={guide.faqs.map((f) => f.id)}
          />
        </section>
      </div>
    </PageTransition>
  );
}

export default CategoryGuidelineCenterPage;
