import { useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { useToast } from './context/ToastContext';
import { GlobalHeader } from './components/layout/GlobalHeader';
import { GlobalFooter } from './components/layout/GlobalFooter';
import { CookieConsent } from './components/layout/CookieConsent';
import { ScrollProgress } from './components/common/ScrollProgress';
import { ConnectionStatus } from './components/common/ConnectionStatus';
import { DemoBar } from './components/demo/DemoBar';
import { useSessionSync } from './account/session';
import { PersonalForm } from './components/account/PersonalForm';
import { RequireAccount } from './components/account/RequireAccount';
import { lazyPage } from './utils/lazyPage';
import { BackToTop } from './components/common/BackToTop';
import { CatalogueBoundary } from './components/common/CatalogueBoundary';
import { ToastNotification } from './components/common/ToastNotification';

// Milestone 4 — Core Discovery & Publication Detail Pages
const HomePage = lazyPage(() => import('./pages/HomePage'));
const SearchResultsPage = lazyPage(() => import('./pages/SearchResultsPage'));
const SavedLibraryPage = lazyPage(() => import('./pages/SavedLibraryPage'));
const JournalsDirectoryPage = lazyPage(() => import('./pages/JournalsDirectoryPage'));
const JournalDetailPage = lazyPage(() => import('./pages/JournalDetailPage'));
const ArticlesDiscoveryPage = lazyPage(() => import('./pages/ArticlesDiscoveryPage'));
const ArticleDetailPage = lazyPage(() => import('./pages/ArticleDetailPage'));
const BooksCatalogPage = lazyPage(() => import('./pages/BooksCatalogPage'));
const BookDetailPage = lazyPage(() => import('./pages/BookDetailPage'));
const ChaptersDirectoryPage = lazyPage(() => import('./pages/ChaptersDirectoryPage'));
const ChapterDetailPage = lazyPage(() => import('./pages/ChapterDetailPage'));
const SeriesDirectoryPage = lazyPage(() => import('./pages/SeriesDirectoryPage'));
const ProceedingsDirectoryPage = lazyPage(() => import('./pages/ProceedingsDirectoryPage'));
const ProceedingsDetailPage = lazyPage(() => import('./pages/ProceedingsDetailPage'));
const SpecialIssuesPage = lazyPage(() => import('./pages/SpecialIssuesPage'));
const SpecialIssueDetailPage = lazyPage(() => import('./pages/SpecialIssueDetailPage'));
const CallForPapersPage = lazyPage(() => import('./pages/CallForPapersPage'));

// Milestone 5 — Subject, Author, Editorial, Institutional & Support Pages
const SubjectsDirectoryPage = lazyPage(() => import('./pages/SubjectsDirectoryPage'));
const SubjectDetailPage = lazyPage(() => import('./pages/SubjectDetailPage'));
const AuthorsHubPage = lazyPage(() => import('./pages/AuthorsHubPage'));
const SubmitManuscriptPage = lazyPage(() => import('./pages/SubmitManuscriptPage'));
const AuthorGuidelinesPage = lazyPage(() => import('./pages/AuthorGuidelinesPage'));
const OpenAccessPage = lazyPage(() => import('./pages/OpenAccessPage'));
const PublicationEthicsPage = lazyPage(() => import('./pages/PublicationEthicsPage'));
const PeerReviewPage = lazyPage(() => import('./pages/PeerReviewPage'));
const ApcPage = lazyPage(() => import('./pages/ApcPage'));
const EditorialBoardPage = lazyPage(() => import('./pages/EditorialBoardPage'));
const AuthorProfilePage = lazyPage(() => import('./pages/AuthorProfilePage'));
const EditorsPortalPage = lazyPage(() => import('./pages/EditorsPortalPage'));
const ReviewersPortalPage = lazyPage(() => import('./pages/ReviewersPortalPage'));
const LibrariansHubPage = lazyPage(() => import('./pages/LibrariansHubPage'));
const InstitutionsPage = lazyPage(() => import('./pages/InstitutionsPage'));
const SignInPage = lazyPage(() => import('./pages/SignInPage'));
const VerifyEmailPage = lazyPage(() => import('./pages/VerifyEmailPage'));
const ResetPasswordPage = lazyPage(() => import('./pages/ResetPasswordPage'));
const AccountPage = lazyPage(() => import('./pages/AccountPage'));
const CartPage = lazyPage(() => import('./pages/CartPage'));
const CheckoutPage = lazyPage(() => import('./pages/CheckoutPage'));
const OrderConfirmationPage = lazyPage(() => import('./pages/OrderConfirmationPage'));
const NewsletterLinkPage = lazyPage(() => import('./pages/NewsletterLinkPage'));
const StaffInboxPage = lazyPage(() => import('./pages/staff/StaffInboxPage'));
const AboutPage = lazyPage(() => import('./pages/AboutPage'));
const ContactPage = lazyPage(() => import('./pages/ContactPage'));
const NewsPage = lazyPage(() => import('./pages/NewsPage'));
const NewsDetailPage = lazyPage(() => import('./pages/NewsDetailPage'));
const EventsPage = lazyPage(() => import('./pages/EventsPage'));
const SupportPolicyPage = lazyPage(() => import('./pages/SupportPolicyPage'));
const PolicyDocumentPage = lazyPage(() => import('./pages/PolicyDocumentPage'));
const FaqPage = lazyPage(() => import('./pages/FaqPage'));
const SitemapPage = lazyPage(() => import('./pages/SitemapPage'));
const JournalIssuesPage = lazyPage(() => import('./pages/JournalIssuesPage'));
const JournalEditorialBoardPage = lazyPage(() => import('./pages/JournalEditorialBoardPage'));
const ArticlePdfPage = lazyPage(() => import('./pages/ArticlePdfPage'));
const CollectionsPage = lazyPage(() => import('./pages/CollectionsPage'));
const AuthorSubmissionsPage = lazyPage(() => import('./pages/AuthorSubmissionsPage'));
const PublishWithUsPage = lazyPage(() => import('./pages/proposals/PublishWithUsPage'));
const BookPublishingLandingPage = lazyPage(() =>
  import('./pages/proposals/CategoryPublishingLandingPage').then((m) => ({
    default: m.BookPublishingLandingPage,
  })),
);
const JournalPublishingLandingPage = lazyPage(() =>
  import('./pages/proposals/CategoryPublishingLandingPage').then((m) => ({
    default: m.JournalPublishingLandingPage,
  })),
);
const ConferencePublishingLandingPage = lazyPage(() =>
  import('./pages/proposals/CategoryPublishingLandingPage').then((m) => ({
    default: m.ConferencePublishingLandingPage,
  })),
);
const ProposalGuidelinesHubPage = lazyPage(() => import('./pages/proposals/ProposalGuidelinesHubPage'));
const CategoryGuidelineCenterPage = lazyPage(() => import('./pages/proposals/CategoryGuidelineCenterPage'));
const SubmitProposalHubPage = lazyPage(() => import('./pages/proposals/SubmitProposalHubPage'));
const BookProposalPage = lazyPage(() =>
  import('./pages/proposals/ProposalWizardPages').then((m) => ({ default: m.BookProposalPage })),
);
const JournalProposalPage = lazyPage(() =>
  import('./pages/proposals/ProposalWizardPages').then((m) => ({ default: m.JournalProposalPage })),
);
const ConferenceProposalPage = lazyPage(() =>
  import('./pages/proposals/ProposalWizardPages').then((m) => ({
    default: m.ConferenceProposalPage,
  })),
);
const ProposalTrackingPage = lazyPage(() => import('./pages/proposals/ProposalTrackingPage'));
const ProposalFaqPage = lazyPage(() => import('./pages/proposals/ProposalFaqPage'));
const AdminProposalsPage = lazyPage(() => import('./pages/proposals/AdminProposalsPage'));
const NotFoundPage = lazyPage(() => import('./pages/NotFoundPage'));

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
  useSessionSync();

  return (
    <div className="flex min-h-screen flex-col bg-page text-ink">
      <ScrollToTop />
      <ConnectionStatus />
      <ScrollProgress />
      <DemoBar />
      <GlobalHeader />

      <main
        id="main-content"
        tabIndex={-1}
        className="min-h-[60vh] flex-1 focus:outline-none"
      >
        <CatalogueBoundary>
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
            <Route path="/submit" element={<PersonalForm><SubmitManuscriptPage /></PersonalForm>} />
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
            <Route path="/librarians" element={<PersonalForm><LibrariansHubPage /></PersonalForm>} />
            <Route path="/institutions" element={<InstitutionsPage />} />
            <Route path="/sign-in" element={<SignInPage />} />
            <Route path="/login" element={<SignInPage defaultMode="signin" />} />
            <Route
              path="/register"
              element={<SignInPage defaultMode="register" />}
            />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route
              path="/checkout"
              element={
                <RequireAccount>
                  <PersonalForm>
                    <CheckoutPage />
                  </PersonalForm>
                </RequireAccount>
              }
            />
            <Route
              path="/order-confirmation/:id"
              element={
                <RequireAccount>
                  <OrderConfirmationPage />
                </RequireAccount>
              }
            />

            {/* H. Institutional, News, Policies, FAQ & Legal Pages */}
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<PersonalForm><ContactPage /></PersonalForm>} />
            <Route path="/newsletter/confirm" element={<NewsletterLinkPage key="confirm" action="confirm" />} />
            <Route
              path="/newsletter/unsubscribe"
              element={<NewsletterLinkPage key="unsubscribe" action="unsubscribe" />}
            />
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
            <Route path="/submit-proposal/book" element={<PersonalForm><BookProposalPage /></PersonalForm>} />
            <Route path="/submit-proposal/journal" element={<PersonalForm><JournalProposalPage /></PersonalForm>} />
            <Route path="/submit-proposal/conference" element={<PersonalForm><ConferenceProposalPage /></PersonalForm>} />
            <Route path="/proposal-tracking" element={<ProposalTrackingPage />} />
            <Route path="/proposal-tracking/:proposalId" element={<ProposalTrackingPage />} />
            <Route path="/proposal-faq" element={<ProposalFaqPage />} />
            <Route
              path="/staff/inbox"
              element={
                <RequireAccount staff>
                  <StaffInboxPage />
                </RequireAccount>
              }
            />
            <Route
              path="/admin/proposals"
              element={
                <RequireAccount staff>
                  <AdminProposalsPage />
                </RequireAccount>
              }
            />

            {/* Explicit 404 & Catch-all */}
            <Route path="/404" element={<NotFoundPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </CatalogueBoundary>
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
