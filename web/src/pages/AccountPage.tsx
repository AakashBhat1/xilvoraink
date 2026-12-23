import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bookmark,
  Clock,
  LogOut,
  Package,
  Settings,
  Trash2,
  User,
} from 'lucide-react';
import { usePublishingStore } from '../store/usePublishingStore';
import { useToast } from '../context/ToastContext';
import { usePageSeo } from '../utils/seo';
import { PageHeader } from '../components/common/PageHeader';

export function AccountPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const demoAccount = usePublishingStore((s) => s.demoAccount);
  const updateAccountProfile = usePublishingStore((s) => s.updateAccountProfile);
  const signOutDemo = usePublishingStore((s) => s.signOutDemo);

  const savedArticles = usePublishingStore((s) => s.savedArticles);
  const toggleSaved = usePublishingStore((s) => s.toggleSaved);
  const recentlyViewed = usePublishingStore((s) => s.recentlyViewed);
  const orders = usePublishingStore((s) => s.orders);

  const readingPrefs = usePublishingStore((s) => s.readingPrefs);
  const setTextSize = usePublishingStore((s) => s.setTextSize);
  const toggleDyslexiaFriendly = usePublishingStore((s) => s.toggleDyslexiaFriendly);

  const [name, setName] = useState(demoAccount?.name ?? '');
  const [institution, setInstitution] = useState(demoAccount?.institution ?? '');
  const [orcidDemo, setOrcidDemo] = useState(demoAccount?.orcidDemo ?? '');
  const [role, setRole] = useState<NonNullable<typeof demoAccount>['role']>(
    demoAccount?.role ?? 'Researcher',
  );

  usePageSeo({
    title: 'Account & Saved Library (Demo)',
    description:
      'Manage your client-side Xilvora Ink researcher profile, saved articles & books, reading preferences, and simulated order receipts.',
    canonicalPath: '/account',
    ogType: 'website',
  });

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!demoAccount) return;
    updateAccountProfile({ name, institution, orcidDemo, role });
    showToast({
      variant: 'success',
      title: 'Profile Updated (Local Demo)',
      message: 'Changes are saved in your browser localStorage.',
    });
  };

  const handleSignOut = () => {
    signOutDemo();
    showToast({
      variant: 'info',
      title: 'Signed Out (Demo)',
      message: 'Demo session ended cleanly.',
    });
    navigate('/login');
  };

  return (
    <div>
      <PageHeader
        eyebrow="Researcher Workspace"
        badge={demoAccount ? 'Signed In (Demo)' : 'Guest Session'}
        title="My Account & Saved Library"
        subtitle="Manage your demonstration profile, bookmarked scholarship, accessibility reading settings, and simulated book order history."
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
        {demoAccount ? (
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-ink px-5 py-2 text-sm font-medium text-page hover:bg-charcoal"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign Out (Demo)</span>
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
                <span>Researcher Profile (Demo)</span>
              </h2>

              {demoAccount ? (
                <form onSubmit={handleSaveProfile} className="mt-4 space-y-4">
                  <div>
                    <label
                      htmlFor="acc-name"
                      className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted"
                    >
                      Full Name
                    </label>
                    <input
                      id="acc-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="min-h-[44px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="acc-inst"
                      className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted"
                    >
                      Institution / Affiliation
                    </label>
                    <input
                      id="acc-inst"
                      type="text"
                      value={institution}
                      onChange={(e) => setInstitution(e.target.value)}
                      className="min-h-[44px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink focus:outline-none"
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="acc-orcid"
                        className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted"
                      >
                        ORCID iD (Demo)
                      </label>
                      <input
                        id="acc-orcid"
                        type="text"
                        placeholder="0000-0000-0000-0001"
                        value={orcidDemo}
                        onChange={(e) => setOrcidDemo(e.target.value)}
                        className="min-h-[44px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="acc-role"
                        className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted"
                      >
                        Primary Role
                      </label>
                      <select
                        id="acc-role"
                        value={role}
                        onChange={(e) =>
                          setRole(e.target.value as NonNullable<typeof role>)
                        }
                        className="min-h-[44px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink focus:outline-none"
                      >
                        <option value="Researcher">Researcher</option>
                        <option value="Author">Author</option>
                        <option value="Editor">Editor</option>
                        <option value="Librarian">Librarian</option>
                      </select>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] items-center rounded-full bg-lime px-5 py-2 text-sm font-semibold text-ink hover:bg-lime-hover"
                  >
                    Save Profile (Local)
                  </button>
                </form>
              ) : (
                <div className="mt-4 rounded-card bg-surface p-5 text-sm text-charcoal">
                  <p>
                    You are currently browsing as a guest. Sign in using our client-side demo credentials or ORCID mock button to customize your researcher profile.
                  </p>
                  <Link
                    to="/login"
                    className="mt-4 inline-flex min-h-[40px] items-center rounded-full bg-lime px-4 py-1.5 text-xs font-semibold text-ink hover:bg-lime-hover"
                  >
                    Sign In with Demo Account →
                  </Link>
                </div>
              )}
            </section>

            {/* Reading Preferences */}
            <section
              aria-labelledby="account-prefs-heading"
              className="rounded-card border border-border bg-surface p-6"
            >
              <h2
                id="account-prefs-heading"
                className="flex items-center gap-2 text-lg font-bold text-ink"
              >
                <Settings className="h-5 w-5" aria-hidden="true" />
                <span>Reading Accessibility Settings</span>
              </h2>

              <div className="mt-4 space-y-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                    Article Text Size
                  </p>
                  <div className="mt-2 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setTextSize('standard')}
                      className={`min-h-[40px] flex-1 rounded-full px-4 text-xs font-semibold transition-colors ${
                        readingPrefs.textSize === 'standard'
                          ? 'bg-lime text-ink'
                          : 'border border-border bg-page text-charcoal'
                      }`}
                    >
                      A Standard
                    </button>
                    <button
                      type="button"
                      onClick={() => setTextSize('large')}
                      className={`min-h-[40px] flex-1 rounded-full px-4 text-xs font-semibold transition-colors ${
                        readingPrefs.textSize === 'large'
                          ? 'bg-lime text-ink'
                          : 'border border-border bg-page text-charcoal'
                      }`}
                    >
                      A+ Large Serif
                    </button>
                  </div>
                </div>

                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-card border border-border bg-page p-4">
                  <div>
                    <span className="block text-sm font-semibold text-ink">
                      Dyslexia-Friendly Typography
                    </span>
                    <span className="block text-xs text-muted">
                      Switches reading prose to open sans-serif letter spacing.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={readingPrefs.dyslexiaFriendly}
                    onChange={toggleDyslexiaFriendly}
                    className="h-5 w-5 accent-[#050505]"
                  />
                </label>
              </div>
            </section>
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

              {savedArticles.length > 0 ? (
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
                  Your saved library is empty. Click &ldquo;Save&rdquo; on any article, book, or chapter to bookmark it locally.
                </p>
              )}
            </section>

            {/* Demo Order Receipts */}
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
                          {new Date(ord.placedAt).toLocaleDateString()} ·{' '}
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
              {recentlyViewed.length > 0 ? (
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
