import { Activity, Download, Eye, Info, Quote } from 'lucide-react';
import type {
  PublicationHistory,
  SimulatedArticleMetrics,
} from '../../types/publishing';

export interface ArticleMetricsProps {
  metrics: SimulatedArticleMetrics;
  history?: PublicationHistory;
}

export function ArticleMetrics({ metrics, history }: ArticleMetricsProps) {
  const metricItems = [
    {
      label: 'Article Views',
      value: metrics.views.toLocaleString('en-US'),
      icon: Eye,
    },
    {
      label: 'Full-Text Downloads',
      value: metrics.downloads.toLocaleString('en-US'),
      icon: Download,
    },
    {
      label: 'Simulated Citations',
      value: metrics.citations.toLocaleString('en-US'),
      icon: Quote,
    },
    {
      label: 'Attention Indicator',
      value: String(metrics.altmetricScore),
      icon: Activity,
    },
  ];

  const timelineSteps = history
    ? [
        { label: 'Received', date: history.received },
        { label: 'Revised', date: history.revised },
        { label: 'Accepted', date: history.accepted },
        { label: 'Published', date: history.published },
      ]
    : [];

  return (
    <section
      aria-label="Simulated Editorial Metrics and Publication History"
      className="space-y-5"
    >
      <div className="rounded-card border border-border bg-page p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
          <h2 className="text-base font-semibold text-navy">
            Usage & Citation Summary
          </h2>
          <span className="inline-flex items-center gap-1.5 rounded-editorial border border-warning/40 bg-surface px-2.5 py-1 text-xs font-semibold text-navy">
            <Info className="h-3.5 w-3.5 text-warning" aria-hidden="true" />
            <span>{metrics.label}</span>
          </span>
        </div>

        <p className="mt-3 rounded-editorial border border-border bg-lightBlue/60 px-3 py-2 text-xs text-ink">
          Demonstration Notice: Views, downloads, citation counts, and attention scores shown below are simulated editorial figures for interface demonstration only and do not reflect live scholarly indexing or impact telemetry.
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {metricItems.map((item) => {
            const IconComponent = item.icon;
            return (
              <div
                key={item.label}
                className="rounded-editorial border border-border bg-surface p-3.5"
              >
                <div className="flex items-center gap-1.5 text-xs font-medium text-muted">
                  <IconComponent
                    className="h-3.5 w-3.5 text-primary"
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </div>
                <p className="mt-1.5 text-2xl font-bold tracking-tight text-navy">
                  {item.value}
                </p>
                <p className="mt-0.5 text-[11px] text-muted">
                  Simulated (Demo)
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {timelineSteps.length > 0 && (
        <div className="rounded-card border border-border bg-page p-4 sm:p-5">
          <h3 className="border-b border-border pb-2.5 text-sm font-semibold uppercase tracking-wide text-navy">
            Publication History
          </h3>
          <ol className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-4">
            {timelineSteps.map((step, index) => (
              <li
                key={step.label}
                className="relative rounded-editorial border border-border bg-surface p-3"
              >
                <span className="text-[11px] font-semibold uppercase tracking-wide text-primary">
                  Step {index + 1} · {step.label}
                </span>
                <p className="mt-1 text-sm font-semibold text-navy">
                  {step.date}
                </p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}

export default ArticleMetrics;
