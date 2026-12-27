import { Link, useParams } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useCatalogues } from '../api/catalogue';
import { usePublishingStore } from '../store/usePublishingStore';
import { useToast } from '../context/ToastContext';
import { usePageSeo } from '../utils/seo';
import { PageHeader } from '../components/common/PageHeader';
import { ErrorState } from '../components/common/ErrorState';
import type { PolicyDocument } from '../types/publishing';

export function PolicyDocumentPage({
  policyKey: propKey,
}: {
  policyKey?: PolicyDocument['key'];
}) {
  const [allPolicies] = useCatalogues('policies');
  const { policyKey: paramKey } = useParams<{
    policyKey?: PolicyDocument['key'];
  }>();
  const resolvedKey = propKey ?? paramKey;
  const doc = allPolicies.find((policy) => policy.key === resolvedKey);

  const cookiePreferences = usePublishingStore((s) => s.cookiePreferences);
  const updateCookiePreferences = usePublishingStore(
    (s) => s.updateCookiePreferences,
  );
  const { showToast } = useToast();

  usePageSeo({
    title: doc ? doc.title : 'Policy Not Found',
    description: doc
      ? doc.metaDescription
      : 'Requested Xilvora Ink legal or editorial policy page was not found.',
    canonicalPath: doc ? doc.path : '/policies/privacy',
    ogType: 'website',
  });

  if (!doc) {
    return (
      <div className="mx-auto max-w-container px-4 py-10 sm:px-6 lg:px-8">
        <ErrorState
          title="Policy Document Not Found"
          message="Browse our Privacy, Terms, Cookies, Retraction, Copyright, or Peer Review policies."
          homeTo="/policies/privacy"
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow={doc.eyebrow}
        badge={`Reviewed ${doc.lastReviewed}`}
        title={doc.title}
        subtitle={doc.subtitle}
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Policies', to: '/policies/privacy' },
          { label: doc.title },
        ]}
      />

      <div className="mx-auto max-w-container px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          {/* Left Policy Index */}
          <aside className="space-y-4">
            <nav
              aria-label="Policy Documents"
              className="rounded-card border border-border bg-surface p-4"
            >
              <p className="mb-3 text-xs font-bold uppercase tracking-wide text-muted">
                All Platform Policies
              </p>
              <ul className="space-y-1.5">
                {allPolicies.map((item) => {
                  const active = item.key === doc.key;
                  return (
                    <li key={item.key}>
                      <Link
                        to={item.path}
                        className={`block rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-lime text-ink'
                            : 'text-charcoal hover:bg-page hover:text-ink'
                        }`}
                      >
                        {item.eyebrow}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </aside>

          {/* Policy Document Body */}
          <article className="space-y-8 rounded-card border border-border bg-page p-6 sm:p-10">
            {doc.key === 'cookies' && (
              <div className="rounded-card border border-ink/20 bg-surface-soft p-5">
                <div className="flex items-center gap-2 text-sm font-bold text-ink">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Manage Demonstration Consent Settings</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      updateCookiePreferences({
                        analyticsDemo: true,
                        personalizationDemo: true,
                      });
                      showToast({
                        variant: 'success',
                        title: 'Preferences Saved (Demo)',
                        message: 'All optional local settings enabled.',
                      });
                    }}
                    className="inline-flex min-h-[40px] items-center rounded-full bg-lime px-4 py-1.5 text-xs font-semibold text-ink hover:bg-lime-hover"
                  >
                    Accept All Optional (Demo)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      updateCookiePreferences({
                        analyticsDemo: false,
                        personalizationDemo: false,
                      });
                      showToast({
                        variant: 'info',
                        title: 'Essential Only Saved',
                        message: 'Optional demo preferences disabled.',
                      });
                    }}
                    className="inline-flex min-h-[40px] items-center rounded-full border border-border bg-page px-4 py-1.5 text-xs font-semibold text-ink hover:border-ink"
                  >
                    Essential Storage Only
                  </button>
                </div>
                {cookiePreferences && (
                  <p className="mt-2 text-xs text-muted">
                    Current state: Essential (On) · Demo Analytics (
                    {cookiePreferences.analyticsDemo ? 'On' : 'Off'}) · Personalization (
                    {cookiePreferences.personalizationDemo ? 'On' : 'Off'}).
                  </p>
                )}
              </div>
            )}

            {doc.sections.map((section) => (
              <section key={section.id} id={section.id} className="space-y-3">
                <h2 className="text-xl font-bold text-ink">{section.heading}</h2>
                {section.paragraphs.map((p, idx) => (
                  <p
                    key={idx}
                    className="font-editorial text-base leading-relaxed text-charcoal"
                  >
                    {p}
                  </p>
                ))}
                {section.bullets && (
                  <ul className="list-disc space-y-1.5 pl-5 text-sm text-charcoal">
                    {section.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </article>
        </div>
      </div>
    </div>
  );
}

export default PolicyDocumentPage;
