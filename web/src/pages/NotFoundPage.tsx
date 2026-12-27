import { Link } from 'react-router-dom';
import { BookOpen, Compass, FileText, Home, Library } from 'lucide-react';
import { useSubjectsForNavigation } from '../api/catalogue';
import { usePageSeo } from '../utils/seo';
import { GlobalSearch } from '../components/search/GlobalSearch';

export function NotFoundPage() {
  const allSubjects = useSubjectsForNavigation();
  usePageSeo({
    title: 'Page Not Found (404)',
    description:
      'The requested page could not be located on Xilvora Ink. Search the scholarly catalog or navigate to journals, articles, books, or subjects.',
    canonicalPath: '/404',
    ogType: 'website',
  });

  const popularSubjects = allSubjects.slice(0, 6);

  return (
    <div className="mx-auto max-w-container px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mx-auto max-w-3xl rounded-card border border-border bg-surface p-6 sm:p-10">
        <p className="font-mono text-xs font-bold uppercase tracking-wider text-primary">
          Error 404 · Record or Route Not Found
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight text-navy sm:text-4xl">
          We couldn&apos;t find that scholarly page.
        </h1>
        <p className="mt-3 font-editorial text-base leading-relaxed text-ink sm:text-lg">
          The URL may have changed or does not match a record in the Xilvora Ink demonstration catalog. Use the search bar below or jump directly to one of our core portals.
        </p>

        <div className="mt-6">
          <GlobalSearch showAdvancedLink />
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 md:grid-cols-4">
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-editorial bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-secondary"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            <span>Home</span>
          </Link>
          <Link
            to="/journals"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-editorial border border-border bg-white px-4 py-2 text-sm font-semibold text-navy hover:border-primary hover:text-primary"
          >
            <BookOpen className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Journals</span>
          </Link>
          <Link
            to="/articles"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-editorial border border-border bg-white px-4 py-2 text-sm font-semibold text-navy hover:border-primary hover:text-primary"
          >
            <FileText className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Articles</span>
          </Link>
          <Link
            to="/books"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-editorial border border-border bg-white px-4 py-2 text-sm font-semibold text-navy hover:border-primary hover:text-primary"
          >
            <Library className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Books</span>
          </Link>
        </div>

        <div className="mt-8 border-t border-border pt-6">
          <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-muted">
            <Compass className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Popular Subject Portals</span>
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {popularSubjects.map((subject) => (
              <Link
                key={subject.slug}
                to={`/subjects/${subject.slug}`}
                className="inline-flex min-h-[38px] items-center rounded-editorial border border-border bg-white px-3 py-1.5 text-xs font-semibold text-navy hover:border-primary hover:bg-lightBlue hover:text-primary"
              >
                {subject.name}
              </Link>
            ))}
            <Link
              to="/subjects"
              className="inline-flex min-h-[38px] items-center rounded-editorial bg-navy px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary"
            >
              {allSubjects.length > 0 ? `All ${allSubjects.length} Subjects →` : 'All Subjects →'}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default NotFoundPage;
