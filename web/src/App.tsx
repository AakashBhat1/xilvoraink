import { Suspense, lazy, useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { useToast } from './context/ToastContext';
import { GlobalHeader } from './components/layout/GlobalHeader';
import { GlobalFooter } from './components/layout/GlobalFooter';
import { CookieConsent } from './components/layout/CookieConsent';
import { ScrollProgress } from './components/common/ScrollProgress';
import { BackToTop } from './components/common/BackToTop';
import { LoadingSkeleton } from './components/common/LoadingSkeleton';
import { ToastNotification } from './components/common/ToastNotification';

// Milestone 4 — Core Discovery & Publication Detail Pages
const HomePage = lazy(() => import('./pages/HomePage'));
const SearchResultsPage = lazy(() => import('./pages/SearchResultsPage'));
const SavedLibraryPage = lazy(() => import('./pages/SavedLibraryPage'));
const JournalsDirectoryPage = lazy(() => import('./pages/JournalsDirectoryPage'));
const JournalDetailPage = lazy(() => import('./pages/JournalDetailPage'));
const ArticlesDiscoveryPage = lazy(() => import('./pages/ArticlesDiscoveryPage'));
const ArticleDetailPage = lazy(() => import('./pages/ArticleDetailPage'));
const BooksCatalogPage = lazy(() => import('./pages/BooksCatalogPage'));
const BookDetailPage = lazy(() => import('./pages/BookDetailPage'));
const ChaptersDirectoryPage = lazy(() => import('./pages/ChaptersDirectoryPage'));
const ChapterDetailPage = lazy(() => import('./pages/ChapterDetailPage'));
const SeriesDirectoryPage = lazy(() => import('./pages/SeriesDirectoryPage'));
const ProceedingsDirectoryPage = lazy(() => import('./pages/ProceedingsDirectoryPage'));
const ProceedingsDetailPage = lazy(() => import('./pages/ProceedingsDetailPage'));
const SpecialIssuesPage = lazy(() => import('./pages/SpecialIssuesPage'));
const SpecialIssueDetailPage = lazy(() => import('./pages/SpecialIssueDetailPage'));
const CallForPapersPage = lazy(() => import('./pages/CallForPapersPage'));

// Milestone 5 — Subject, Author, Editorial, Institutional & Support Pages
const SubjectsDirectoryPage = lazy(() => import('./pages/SubjectsDirectoryPage'));
const SubjectDetailPage = lazy(() => import('./pages/SubjectDetailPage'));
const AuthorsHubPage = lazy(() => import('./pages/AuthorsHubPage'));
const SubmitManuscriptPage = lazy(() => import('./pages/SubmitManuscriptPage'));
const AuthorGuidelinesPage = lazy(() => import('./pages/AuthorGuidelinesPage'));
const OpenAccessPage = lazy(() => import('./pages/OpenAccessPage'));
const PublicationEthicsPage = lazy(() => import('./pages/PublicationEthicsPage'));
const PeerReviewPage = lazy(() => import('./pages/PeerReviewPage'));
const ApcPage = lazy(() => import('./pages/ApcPage'));
const EditorialBoardPage = lazy(() => import('./pages/EditorialBoardPage'));
const AuthorProfilePage = lazy(() => import('./pages/AuthorProfilePage'));
const EditorsPortalPage = lazy(() => import('./pages/EditorsPortalPage'));
const ReviewersPortalPage = lazy(() => import('./pages/ReviewersPortalPage'));
const LibrariansHubPage = lazy(() => import('./pages/LibrariansHubPage'));
const InstitutionsPage = lazy(() => import('./pages/InstitutionsPage'));
const SignInPage = lazy(() => import('./pages/SignInPage'));
const AccountPage = lazy(() => import('./pages/AccountPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const OrderConfirmationPage = lazy(() => import('./pages/OrderConfirmationPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const NewsPage = lazy(() => import('./pages/NewsPage'));
const NewsDetailPage = lazy(() => import('./pages/NewsDetailPage'));
const EventsPage = lazy(() => import('./pages/EventsPage'));
const SupportPolicyPage = lazy(() => import('./pages/SupportPolicyPage'));
const PolicyDocumentPage = lazy(() => import('./pages/PolicyDocumentPage'));
const FaqPage = lazy(() => import('./pages/FaqPage'));
const SitemapPage = lazy(() => import('./pages/SitemapPage'));
const JournalIssuesPage = lazy(() => import('./pages/JournalIssuesPage'));
const JournalEditorialBoardPage = lazy(() => import('./pages/JournalEditorialBoardPage'));
const ArticlePdfPage = lazy(() => import('./pages/ArticlePdfPage'));
const CollectionsPage = lazy(() => import('./pages/CollectionsPage'));
const AuthorSubmissionsPage = lazy(() => import('./pages/AuthorSubmissionsPage'));
const PublishWithUsPage = lazy(() => import('./pages/proposals/PublishWithUsPage'));
const BookPublishingLandingPage = lazy(() =>
  import('./pages/proposals/CategoryPublishingLandingPage').then((m) => ({
    default: m.BookPublishingLandingPage,
  })),
);
const JournalPublishingLandingPage = lazy(() =>
  import('./pages/proposals/CategoryPublishingLandingPage').then((m) => ({
    default: m.JournalPublishingLandingPage,
  })),
);
const ConferencePublishingLandingPage = lazy(() =>
  import('./pages/proposals/CategoryPublishingLandingPage').then((m) => ({
    default: m.ConferencePublishingLandingPage,
  })),
);
const ProposalGuidelinesHubPage = lazy(() => import('./pages/proposals/ProposalGuidelinesHubPage'));
const CategoryGuidelineCenterPage = lazy(() => import('./pages/proposals/CategoryGuidelineCenterPage'));
const SubmitProposalHubPage = lazy(() => import('./pages/proposals/SubmitProposalHubPage'));
const BookProposalPage = lazy(() =>
  import('./pages/proposals/ProposalWizardPages').then((m) => ({ default: m.BookProposalPage })),
);
const JournalProposalPage = lazy(() =>
  import('./pages/proposals/ProposalWizardPages').then((m) => ({ default: m.JournalProposalPage })),
);
const ConferenceProposalPage = lazy(() =>
  import('./pages/proposals/ProposalWizardPages').then((m) => ({
    default: m.ConferenceProposalPage,
  })),
);
const ProposalTrackingPage = lazy(() => import('./pages/proposals/ProposalTrackingPage'));
const ProposalFaqPage = lazy(() => import('./pages/proposals/ProposalFaqPage'));
const AdminProposalsPage = lazy(() => import('./pages/proposals/AdminProposalsPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }

    const targetId = decodeURIComponent(hash.slice(1));
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior: ScrollBehavior = prefersReducedMotion ? 'auto' : 'smooth';

    let attempts = 0;
    const maxAttempts = 12;
    let timerId: ReturnType<typeof setTimeout> | undefined;

    const tryScroll = () => {
      const target = document.getElementById(targetId);
      if (target) {
        target.scrollIntoView({ behavior, block: 'start' });
        return;
      }
      attempts += 1;
      if (attempts < maxAttempts) {
        timerId = setTimeout(tryScroll, 80);
      }
    };

    tryScroll();

    return () => {
      if (timerId !== undefined) {
        clearTimeout(timerId);
      }
    };
  }, [pathname, hash]);

  return null;
}

export function App() {
  const { toasts, dismissToast } = useToast();
  const [cookieModalOpen, setCookieModalOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-page text-ink">
      <ScrollToTop />
      <ScrollProgress />
      <GlobalHeader />

      <main
        id="main-content"
        tabIndex={-1}
        className="min-h-[60vh] flex-1 focus:outline-none"
      >
        <Suspense fallback={<LoadingSkeleton variant="page" />}>
          <Routes>
            {/* A. Core Discovery & Homepage */}
            <Route path="/" element={<HomePage />} />
            <Route path="/search" element={<SearchResultsPage />} />
            <Route path="/saved" element={<SavedLibraryPage />} />

            {/* B. Journals & Articles */}
            <Route path="/journals" element={<JournalsDirectoryPage />} />
            <Route path="/journals/:slug" element={<JournalDetailPage />} />
            <Route
              path="/journals/:slug/issues"
              element={<JournalIssuesPage />}
            />
            <Route
              path="/journals/:slug/editorial-board"
              element={<JournalEditorialBoardPage />}
            />
            <Route path="/articles" element={<ArticlesDiscoveryPage />} />
            <Route path="/articles/:slug" element={<ArticleDetailPage />} />
            <Route path="/articles/:slug/pdf" element={<ArticlePdfPage />} />

            {/* C. Books, Chapters, Collections & Series */}
            <Route path="/books" element={<BooksCatalogPage />} />
            <Route path="/books/:slug" element={<BookDetailPage />} />
            <Route
              path="/books/:slug/chapters/:chapter"
              element={<ChapterDetailPage />}
            />
            <Route path="/chapters" element={<ChaptersDirectoryPage />} />
            <Route path="/chapters/:slug" element={<ChapterDetailPage />} />
            <Route path="/series" element={<SeriesDirectoryPage />} />
            <Route path="/collections" element={<CollectionsPage />} />

            {/* D. Conference Proceedings, Special Issues & Calls for Papers */}
            <Route path="/proceedings" element={<ProceedingsDirectoryPage />} />
            <Route path="/proceedings/:slug" element={<ProceedingsDetailPage />} />
            <Route path="/special-issues" element={<SpecialIssuesPage />} />
            <Route
              path="/special-issues/:slug"
              element={<SpecialIssueDetailPage />}
            />
            <Route path="/call-for-papers" element={<CallForPapersPage />} />

            {/* E. Subject Portals */}
            <Route path="/subjects" element={<SubjectsDirectoryPage />} />
            <Route path="/subjects/:slug" element={<SubjectDetailPage />} />

            {/* F. Author, Publishing & Open Access Services */}
            <Route path="/authors" element={<AuthorsHubPage />} />
            <Route
              path="/authors/guidelines"
              element={<AuthorGuidelinesPage />}
            />
            <Route path="/submit" element={<SubmitManuscriptPage />} />
            <Route path="/open-access" element={<OpenAccessPage />} />
            <Route
              path="/publication-ethics"
              element={<PublicationEthicsPage />}
            />
            <Route path="/peer-review" element={<PeerReviewPage />} />
            <Route path="/apc" element={<ApcPage />} />

            {/* G. Editorial, Author Portal, Institutional, Account & Order Flows */}
            <Route path="/editorial-board" element={<EditorialBoardPage />} />
            <Route path="/authors/:slug" element={<AuthorProfilePage />} />
            <Route
              path="/author/submissions"
              element={<AuthorSubmissionsPage />}
            />
            <Route path="/editors" element={<EditorsPortalPage />} />
            <Route path="/reviewers" element={<ReviewersPortalPage />} />
            <Route path="/librarians" element={<LibrariansHubPage />} />
            <Route path="/institutions" element={<InstitutionsPage />} />
            <Route path="/sign-in" element={<SignInPage />} />
            <Route path="/login" element={<SignInPage defaultMode="signin" />} />
            <Route
              path="/register"
              element={<SignInPage defaultMode="register" />}
            />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route
              path="/order-confirmation/:id"
              element={<OrderConfirmationPage />}
            />

            {/* H. Institutional, News, Policies, FAQ & Legal Pages */}
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/news" element={<NewsPage />} />
            <Route path="/news/:slug" element={<NewsDetailPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/sitemap" element={<SitemapPage />} />
            <Route
              path="/policies/:policyKey"
              element={<PolicyDocumentPage />}
            />
            <Route
              path="/careers"
              element={<SupportPolicyPage pageKey="careers" />}
            />
            <Route
              path="/press"
              element={<SupportPolicyPage pageKey="press" />}
            />
            <Route
              path="/help"
              element={<SupportPolicyPage pageKey="help" />}
            />
            <Route
              path="/permissions"
              element={<SupportPolicyPage pageKey="permissions" />}
            />
            <Route
              path="/privacy-policy"
              element={<SupportPolicyPage pageKey="privacy-policy" />}
            />
            <Route
              path="/terms-of-use"
              element={<SupportPolicyPage pageKey="terms-of-use" />}
            />
            <Route
              path="/accessibility"
              element={<SupportPolicyPage pageKey="accessibility" />}
            />
            <Route
              path="/cookie-policy"
              element={
                <SupportPolicyPage
                  pageKey="cookie-policy"
                  onOpenCookiePreferences={() => setCookieModalOpen(true)}
                />
              }
            />

            {/* I. Publishing Proposal Submission & Editorial Management Module */}
            <Route path="/publish-with-us" element={<PublishWithUsPage />} />
            <Route path="/publish-with-us/books" element={<BookPublishingLandingPage />} />
            <Route path="/publish-with-us/journals" element={<JournalPublishingLandingPage />} />
            <Route
              path="/publish-with-us/conference-proceedings"
              element={<ConferencePublishingLandingPage />}
            />
            <Route path="/publishing-guidelines" element={<ProposalGuidelinesHubPage />} />
            <Route
              path="/proposal-guidelines/books"
              element={<CategoryGuidelineCenterPage guidelineKey="books" />}
            />
            <Route
              path="/proposal-guidelines/journals"
              element={<CategoryGuidelineCenterPage guidelineKey="journals" />}
            />
            <Route
              path="/proposal-guidelines/conference-proceedings"
              element={<CategoryGuidelineCenterPage guidelineKey="conference-proceedings" />}
            />
            <Route path="/submit-proposal" element={<SubmitProposalHubPage />} />
            <Route path="/submit-proposal/book" element={<BookProposalPage />} />
            <Route path="/submit-proposal/journal" element={<JournalProposalPage />} />
            <Route path="/submit-proposal/conference" element={<ConferenceProposalPage />} />
            <Route path="/proposal-tracking" element={<ProposalTrackingPage />} />
            <Route path="/proposal-tracking/:proposalId" element={<ProposalTrackingPage />} />
            <Route path="/proposal-faq" element={<ProposalFaqPage />} />
            <Route path="/admin/proposals" element={<AdminProposalsPage />} />

            {/* Explicit 404 & Catch-all */}
            <Route path="/404" element={<NotFoundPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>

      <BackToTop />
      <GlobalFooter
        onOpenCookiePreferences={() => setCookieModalOpen(true)}
      />
      <CookieConsent
        externalOpen={cookieModalOpen}
        onExternalClose={() => setCookieModalOpen(false)}
      />
      <ToastNotification toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
