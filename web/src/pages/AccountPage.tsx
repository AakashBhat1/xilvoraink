import { useQueryClient } from '@tanstack/react-query';
import { Bookmark, Clock, LogOut, Package, ShieldCheck, Trash2, User } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { signOut, useAccount } from '../account/session';
import { describeError } from '../api/client';
import { DeviceList } from '../components/account/DeviceList';
import { GuestItemsPrompt } from '../components/account/GuestItemsPrompt';
import { LibraryStatus } from '../components/account/LibraryStatus';
import { PasswordForm } from '../components/account/PasswordForm';
import { ProfileForm } from '../components/account/ProfileForm';
import { ReadingSettings } from '../components/account/ReadingSettings';
import { TwoFactorSettings } from '../components/account/TwoFactorSettings';
import { PRIMARY_BUTTON } from '../components/account/fields';
import { ErrorState } from '../components/common/ErrorState';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { PageHeader } from '../components/common/PageHeader';
import { useLibrary } from '../context/LibraryContext';
import { useToast } from '../context/ToastContext';
import { usePublishingStore } from '../store/usePublishingStore';
import { formatMoment } from '../utils/dates';
import { usePageSeo } from '../utils/seo';

export function AccountPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const queryClient = useQueryClient();
  const { account, status } = useAccount();
  const { savedArticles, toggleSaved, recentlyViewed, status: libraryStatus, retry } = useLibrary();
  const orders = usePublishingStore((s) => s.orders);

  usePageSeo({
    title: 'Account & Saved Library',
    description:
      'Your Xilvora Ink profile, sign-in settings, saved publications and orders.',
    canonicalPath: '/account',
    ogType: 'website',
  });

  const handleSignOut = async () => {
    try {
      await signOut(queryClient);
      showToast({
        variant: 'info',
        title: 'Signed out',
        message: 'Your details were removed from this browser.',
      });
      navigate('/login');
    } catch (error: unknown) {
      showToast({ variant: 'error', title: 'You are still signed in', message: describeError(error) });
    }
  };

  if (status === 'loading') return <LoadingSkeleton variant="page" />;
  if (status === 'unavailable') {
    return (
      <ErrorState
        title="We could not check your sign-in"
        message="Check your connection and try again."
        onRetry={retry}
      />
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="Researcher Workspace"
        badge={account ? 'Signed in' : 'Not signed in'}
        title="My Account & Saved Library"
        subtitle="Your profile, sign-in settings, saved publications and reading settings."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Account' },
        ]}
      >
        <Link
          to="/author/submissions"
          className="inline-flex min-h-[44px] items-center rounded-full border border-border bg-page px-5 py-2 text-sm font-medium text-ink hover:border-ink"
        >
          My Submissions
        </Link>
        {account ? (
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-ink px-5 py-2 text-sm font-medium text-page hover:bg-charcoal"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        ) : (
          <Link
            to="/login"
            className="inline-flex min-h-[44px] items-center rounded-full bg-lime px-5 py-2 text-sm font-medium text-ink hover:bg-lime-hover"
          >
            Sign In / Register
          </Link>
        )}
      </PageHeader>

      <div className="mx-auto max-w-container space-y-10 px-4 py-10 sm:px-6 lg:px-8">
        <GuestItemsPrompt />
        <div className="grid gap-8 lg:grid-cols-[1fr_1.35fr]">
          {/* Left Column: Profile & Accessibility Preferences */}
          <div className="space-y-6">
            <section
              aria-labelledby="account-profile-heading"
              className="rounded-card border border-border bg-page p-6"
            >
              <h2
                id="account-profile-heading"
                className="flex items-center gap-2 text-lg font-bold text-ink"
              >
                <User className="h-5 w-5" aria-hidden="true" />
                <span>Profile</span>
              </h2>

              {account ? (
                <ProfileForm key={account.id} account={account} />
              ) : (
                <div className="mt-4 rounded-card bg-surface p-5 text-sm text-charcoal">
                  <p>
                    You are browsing without an account. Sign in to keep your library on every
                    device and to order books.
                  </p>
                  <Link to="/login" className={`${PRIMARY_BUTTON} mt-4`}>
                    Sign in or create an account
                  </Link>
                </div>
              )}
            </section>

            {account && (
              <section
                aria-labelledby="account-security-heading"
                className="space-y-6 rounded-card border border-border bg-page p-6"
              >
                <h2
                  id="account-security-heading"
                  className="flex items-center gap-2 text-lg font-bold text-ink"
                >
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  <span>Sign-in &amp; Security</span>
                </h2>
                <TwoFactorSettings account={account} />
                <PasswordForm account={account} />
                <DeviceList account={account} />
              </section>
            )}

            <ReadingSettings />
          </div>

          {/* Right Column: Saved Library, Orders & History */}
          <div className="space-y-6">
            {/* Saved Publications */}
            <section
              aria-labelledby="saved-library-heading"
              className="rounded-card border border-border bg-page p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <h2
                  id="saved-library-heading"
                  className="flex items-center gap-2 text-lg font-bold text-ink"
                >
                  <Bookmark className="h-5 w-5" aria-hidden="true" />
                  <span>Saved Library ({savedArticles.length})</span>
                </h2>
                <Link
                  to="/search"
                  className="text-xs font-semibold text-ink underline decoration-lime decoration-2 underline-offset-4"
                >
                  Discover More →
                </Link>
              </div>

              {libraryStatus !== 'ready' ? (
                <LibraryStatus />
              ) : savedArticles.length > 0 ? (
                <ul className="mt-4 space-y-3">
                  {savedArticles.map((item) => (
                    <li
                      key={`${item.entityType}-${item.slug}`}
                      className="flex items-start justify-between gap-4 rounded-card border border-border bg-surface p-4"
                    >
                      <div className="min-w-0">
                        <span className="rounded-full bg-surface-soft px-2.5 py-0.5 text-[11px] font-semibold uppercase text-ink">
                          {item.entityType}
                        </span>
                        <Link
                          to={item.url}
                          className="mt-1.5 block font-editorial text-base font-medium text-ink hover:underline"
                        >
                          {item.title}
                        </Link>
                        <p className="mt-0.5 text-xs text-muted">
                          {item.authorsLabel} · {item.year} · {item.sampleDoi}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleSaved(item)}
                        aria-label={`Remove ${item.title} from saved library`}
                        className="shrink-0 rounded-full p-2 text-muted hover:bg-page hover:text-error"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 rounded-card bg-surface p-4 text-sm text-muted">
                  Your saved library is empty. Click &ldquo;Save&rdquo; on any article, book, or chapter to keep it here.
                </p>
              )}
            </section>

            {account && (
              <section
                aria-labelledby="demo-orders-heading"
                className="rounded-card border border-border bg-page p-6"
              >
                <h2
                  id="demo-orders-heading"
                  className="flex items-center gap-2 text-lg font-bold text-ink"
                >
                  <Package className="h-5 w-5" aria-hidden="true" />
                  <span>Simulated Order Receipts ({orders.length})</span>
                </h2>
                {orders.length > 0 ? (
                  <ul className="mt-4 space-y-3">
                    {orders.map((ord) => (
                      <li
                        key={ord.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-surface p-4"
                      >
                        <div>
                          <p className="font-mono text-sm font-bold text-ink">
                            {ord.id}
                          </p>
                          <p className="text-xs text-muted">
                            {formatMoment(ord.placedAt)} ·{' '}
                            {ord.items.length} title(s) · Total ${ord.totalUsd.toFixed(2)} (Demo)
                          </p>
                        </div>
                        <Link
                          to={`/order-confirmation/${ord.id}`}
                          className="inline-flex min-h-[38px] items-center rounded-full bg-lime px-4 py-1 text-xs font-semibold text-ink hover:bg-lime-hover"
                        >
                          View Receipt →
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 rounded-card bg-surface p-4 text-sm text-muted">
                    No simulated orders placed yet. Browse our{' '}
                    <Link to="/books" className="font-semibold text-ink underline">
                      Books Catalog
                    </Link>{' '}
                    to test cart &amp; checkout.
                  </p>
                )}
              </section>
            )}

            {/* Reading History */}
            <section
              aria-labelledby="reading-history-heading"
              className="rounded-card border border-border bg-page p-6"
            >
              <h2
                id="reading-history-heading"
                className="flex items-center gap-2 text-lg font-bold text-ink"
              >
                <Clock className="h-5 w-5" aria-hidden="true" />
                <span>Recently Viewed ({recentlyViewed.length})</span>
              </h2>
              {libraryStatus !== 'ready' ? (
                <LibraryStatus />
              ) : recentlyViewed.length > 0 ? (
                <ul className="mt-4 divide-y divide-border">
                  {recentlyViewed.slice(0, 6).map((item) => (
                    <li
                      key={`${item.entityType}-${item.slug}`}
                      className="py-2.5 text-sm"
                    >
                      <Link
                        to={item.url}
                        className="font-medium text-ink hover:underline"
                      >
                        {item.title}
                      </Link>
                      <p className="text-xs text-muted">{item.subtitle}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm text-muted">
                  Articles and books you inspect will appear here for quick resuming.
                </p>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AccountPage;
