import { Check } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BrandWordmark } from '../common/EditorialMedia';
import { PageTransition } from '../common/MotionPrimitives';

/** Brand panel on the left, the form on the right. Shared by every sign-in related page. */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <PageTransition>
      <div className="grid min-h-[calc(100vh-140px)] grid-cols-1 lg:grid-cols-12">
        {/* Left Panel: Brand & Benefits with Geometric Lime SVG (Stitch sign_in_register) */}
        <section className="relative flex flex-col justify-between overflow-hidden border-b border-border bg-surface p-8 lg:col-span-5 lg:border-b-0 lg:border-r lg:p-14">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <svg
              className="h-full w-full opacity-75"
              fill="none"
              viewBox="0 0 600 800"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="480" cy="140" r="180" stroke="#D8FD34" strokeWidth="1.75" />
              <circle
                cx="480"
                cy="140"
                r="120"
                stroke="#C5C9AD"
                strokeDasharray="4 6"
                strokeWidth="1"
              />
              <line x1="0" y1="620" x2="600" y2="380" stroke="#D8FD34" strokeWidth="1.75" />
              <line x1="80" y1="0" x2="80" y2="800" stroke="#E8E8E8" strokeWidth="1" />
              <line x1="0" y1="480" x2="600" y2="480" stroke="#E8E8E8" strokeWidth="1" />
              <rect x="44" y="444" width="72" height="72" rx="36" stroke="#D8FD34" strokeWidth="1.75" />
            </svg>
          </div>

          <div className="relative z-10">
            <Link to="/" aria-label="Xilvora Ink Home">
              <BrandWordmark variant="dark" />
            </Link>
          </div>

          <div className="relative z-10 my-10 lg:my-0">
            <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-page px-3.5 py-1 text-xs font-medium text-ink">
              <span className="h-1.5 w-1.5 rounded-full bg-lime" />
              <span>Academic &amp; Professional Portal</span>
            </span>
            <h1 className="mb-3 font-sans text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Knowledge, published beautifully.
            </h1>
            <p className="mb-8 max-w-md text-sm leading-relaxed text-muted">
              One account for your saved publications, your reading history and
              your book orders.
            </p>

            <ul className="space-y-4">
              {[
                {
                  title: 'Keep your library',
                  desc: 'Saved articles and books follow you to every device.',
                },
                {
                  title: 'Order books',
                  desc: 'Sign in to check out and find your orders again.',
                },
                {
                  title: 'Export citations',
                  desc: 'Organize reading lists and export BibTeX or RIS citations.',
                },
              ].map((item) => (
                <li key={item.title} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-lime">
                    <Check className="h-4 w-4 text-ink" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-ink">{item.title}</p>
                    <p className="text-xs text-muted">{item.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-border pt-4 text-xs text-muted">
            <span>© {new Date().getFullYear()} Xilvora Ink</span>
            <Link to="/help" className="font-medium hover:text-ink">
              Need help?
            </Link>
          </div>
        </section>

        <section className="flex items-center justify-center bg-page p-6 sm:p-10 lg:col-span-7 lg:p-16">
          <div className="w-full max-w-md">{children}</div>
        </section>
      </div>
    </PageTransition>
  );
}
