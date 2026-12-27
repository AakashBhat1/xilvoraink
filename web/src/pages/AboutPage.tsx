import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Copyright,
  EyeOff,
  Gavel,
  Globe,
  Leaf,
  LockOpen,
  Mail,
  Network,
  Search,
} from 'lucide-react';
import { useCatalogues, useCatalogueStats } from '../api/catalogue';
import { usePageSeo } from '../utils/seo';
import { ScholarAvatarSvg } from '../components/common/EditorialMedia';
import { PageTransition } from '../components/common/MotionPrimitives';

export function AboutPage() {
  const [allPeople] = useCatalogues('people');
  const stats = useCatalogueStats();
  usePageSeo({
    title: 'About Xilvora Ink — Mission, Heritage & Open Access | Xilvora Ink',
    description:
      'Learn about Xilvora Ink’s scholarly publishing philosophy, editorial governance, COPE-aligned standards, and sustainability commitments.',
    canonicalPath: '/about',
  });

  const leadership = allPeople.slice(0, 4);

  return (
    <PageTransition>
      {/* Editorial Mission Hero (Stitch about_us_open_access_policy) */}
      <section className="bg-page py-16">
        <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5">
                <span className="h-2 w-2 rounded-full bg-lime" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-wider text-ink">
                  About Xilvora Ink &amp; Open Access
                </span>
              </div>

              <h1 className="font-sans text-[36px] font-bold leading-[42px] tracking-[-0.02em] text-ink sm:text-[56px] sm:leading-[64px]">
                Knowledge, published{' '}
                <span className="inline-block rounded-sm bg-lime px-2.5 py-0.5 text-ink">
                  beautifully.
                </span>
              </h1>

              <p className="max-w-2xl font-editorial text-[17px] leading-[27px] text-muted">
                Founded on the conviction that rigorous scholarship deserves
                enduring design, Xilvora Ink models an open, peer-reviewed
                academic publishing ecosystem across computer science,
                engineering, medicine, humanities, and public policy.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/open-access"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-lime px-7 py-3 text-sm font-bold text-ink hover:bg-lime-hover"
                >
                  Explore Open Access Policy
                </Link>
                <a
                  href="#heritage"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-ink px-7 py-3 text-sm font-bold text-ink hover:bg-surface"
                >
                  Our Architecture
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-card border border-border bg-surface shadow-ambient">
                <div className="flex h-72 flex-col justify-between bg-dark-band p-8 text-white">
                  <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-lime px-3 py-1 text-xs font-bold text-ink">
                    <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Demonstration Ecosystem</span>
                  </span>
                  <div>
                    <p className="font-editorial text-2xl font-medium text-white">
                      Open Peer Review, Structured XML &amp; Accessible Reading
                    </p>
                    <p className="mt-2 text-xs text-dark-muted">
                      Built with strict demonstration integrity—zero fabricated
                      DOIs, ISSNs, or publisher accreditations.
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-border bg-page p-5">
                  <div>
                    <p className="text-[11px] font-medium uppercase text-muted">
                      Portfolio Scope (Demo)
                    </p>
                    <p className="text-base font-bold text-ink">
                      {`${stats.journals} Journals · ${stats.books} Monographs · ${stats.subjects} Subjects`}
                    </p>
                  </div>
                  <Globe className="h-6 w-6 text-olive" aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Heritage / Publishing Pillars Section */}
      <section
        id="heritage"
        className="border-y border-border bg-surface py-16"
      >
        <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-olive">
                Editorial Foundations
              </p>
              <h2 className="text-3xl font-bold text-ink sm:text-4xl">
                Four Pillars of Scholarly Precision
              </h2>
            </div>
            <p className="max-w-md text-sm text-muted">
              Designing modern digital publishing workflows from peer review to
              long-term preservation.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                tag: 'Pillar 01',
                lime: true,
                title: 'Editorial Rigor',
                desc: 'Dedicated peer-review charters and clear editorial board responsibilities.',
                icon: BookOpen,
                foot: 'Peer Review Standards',
              },
              {
                tag: 'Pillar 02',
                lime: false,
                title: 'Digital-First XML',
                desc: 'Structured full-text reading views, semantic figures, and multi-format citation export.',
                icon: Network,
                foot: 'BibTeX & RIS Workflows',
              },
              {
                tag: 'Pillar 03',
                lime: true,
                title: 'Open Access',
                desc: 'Immediate CC BY 4.0 dissemination with transparent APC waiver models.',
                icon: LockOpen,
                foot: 'CC BY 4.0 Standard',
              },
              {
                tag: 'Pillar 04',
                lime: false,
                title: 'Global Discovery',
                desc: 'Unified search across articles, journals, books, chapters, and proceedings.',
                icon: Search,
                foot: 'MARC21 & KBART Demo',
              },
            ].map((item) => (
              <div
                key={item.tag}
                className="flex flex-col justify-between rounded-card border border-border bg-page p-6 shadow-ambient"
              >
                <div>
                  <span
                    className={`mb-4 inline-block rounded-full px-3 py-1 text-xs font-bold ${
                      item.lime
                        ? 'bg-lime text-ink'
                        : 'border border-border bg-surface text-ink'
                    }`}
                  >
                    {item.tag}
                  </span>
                  <h3 className="mb-2 text-lg font-bold text-ink">
                    {item.title}
                  </h3>
                  <p className="text-sm text-muted">{item.desc}</p>
                </div>
                <div className="mt-6 flex items-center gap-2 border-t border-border pt-4 text-xs font-medium text-muted">
                  <item.icon className="h-4 w-4" aria-hidden="true" />
                  <span>{item.foot}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership & Editorial Board Grid */}
      <section className="bg-page py-16">
        <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-olive">
                Governance &amp; Stewardship (Demo)
              </p>
              <h2 className="text-3xl font-bold text-ink sm:text-4xl">
                Leadership &amp; Editorial Board
              </h2>
            </div>
            <Link
              to="/editorial-board"
              className="text-sm font-bold text-ink underline decoration-lime decoration-2 underline-offset-4"
            >
              Browse full Editorial Board →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {leadership.map((member) => (
              <Link
                key={member.slug}
                to={`/authors/${member.slug}`}
                className="overflow-hidden rounded-card border border-border bg-page p-6 shadow-ambient transition-colors hover:border-ink"
              >
                <div className="mb-4 flex justify-center rounded-lg bg-surface py-6">
                  <ScholarAvatarSvg name={member.name} className="h-20 w-20" />
                </div>
                <h3 className="font-editorial text-xl font-medium text-ink">
                  {member.name}
                </h3>
                <p className="mt-1 text-xs text-muted">{member.roleTitle}</p>
                <p className="mt-3 text-xs font-bold text-olive">
                  {member.affiliation}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Open Access Policy & Editorial Integrity Cards */}
      <section className="border-y border-border bg-surface py-16">
        <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-olive">
              Open Access Policy &amp; Integrity
            </p>
            <h2 className="text-3xl font-bold text-ink sm:text-4xl">
              Transparent Standards for Rigorous Research
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {[
              {
                icon: Gavel,
                title: 'COPE-Aligned Ethics',
                desc: 'Clear policies governing authorship, conflict-of-interest disclosure, data integrity, and transparent corrections or retractions.',
                linkLabel: 'Read Ethics Charter',
                to: '/publication-ethics',
              },
              {
                icon: EyeOff,
                title: 'Double-Blind Peer Review',
                desc: 'Manuscripts are evaluated by independent subject specialists with transparent editorial decision and appeals pathways.',
                linkLabel: 'Review Process Guide',
                to: '/peer-review',
              },
              {
                icon: Copyright,
                title: 'Creative Commons Licensing',
                desc: 'Authors retain copyright of Open Access publications distributed under CC BY 4.0 or CC BY-NC-ND 4.0.',
                linkLabel: 'APC Waivers & Funding',
                to: '/apc',
              },
            ].map((card) => (
              <div
                key={card.title}
                className="flex flex-col justify-between rounded-card border border-border bg-page p-7 shadow-ambient"
              >
                <div>
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-lime">
                    <card.icon className="h-6 w-6 text-ink" aria-hidden="true" />
                  </div>
                  <h3 className="mb-3 text-lg font-bold text-ink">
                    {card.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted">
                    {card.desc}
                  </p>
                </div>
                <div className="mt-6 border-t border-border pt-4">
                  <Link
                    to={card.to}
                    className="inline-flex items-center gap-1 text-sm font-bold text-ink hover:underline decoration-lime decoration-2 underline-offset-4"
                  >
                    <span>{card.linkLabel}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dark Sustainability / SDG Compact Band */}
      <section className="bg-page py-16">
        <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-8 rounded-card bg-dark-band p-8 text-white md:p-12 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-charcoal bg-dark-surface px-3.5 py-1">
                <Leaf className="h-4 w-4 text-lime" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-wider text-lime">
                  Sustainable Research Commitment (Demo)
                </span>
              </div>
              <h2 className="text-3xl font-bold text-white sm:text-4xl">
                Publishing for a Sustainable Future
              </h2>
              <p className="text-base text-dark-muted">
                Xilvora Ink curates open research collections aligned with
                global sustainability goals, zero-embargo open access, and
                durable digital preservation practices.
              </p>
              <div className="flex flex-wrap gap-2.5 pt-2">
                {[
                  'SDG 4: Quality Education',
                  'SDG 10: Reduced Inequalities',
                  'SDG 13: Climate Action',
                ].map((sdg) => (
                  <span
                    key={sdg}
                    className="rounded-full bg-dark-surface px-4 py-2 text-xs font-medium text-white"
                  >
                    {sdg}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 lg:col-span-5">
              <div className="rounded-card border border-charcoal bg-dark-surface p-5">
                <p className="text-3xl font-bold text-lime">0%</p>
                <p className="mt-1 text-xs text-dark-muted">
                  Embargo period on Gold Open Access research
                </p>
              </div>
              <div className="rounded-card border border-charcoal bg-dark-surface p-5">
                <p className="text-3xl font-bold text-lime">CC BY</p>
                <p className="mt-1 text-xs text-dark-muted">
                  Open reuse &amp; text-mining permissions
                </p>
              </div>
              <div className="col-span-2 rounded-card border border-charcoal bg-dark-surface p-5">
                <p className="text-base font-bold text-white">
                  Digital Preservation Readiness
                </p>
                <p className="mt-1 text-xs text-dark-muted">
                  Structured metadata designed for CLOCKSS, Portico, and OAPEN
                  archiving interoperability.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Press Contacts & Media Kit */}
      <section className="border-t border-border bg-surface py-12">
        <div className="mx-auto flex max-w-container flex-col items-start justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-olive">
              Press &amp; Media Relations
            </p>
            <h2 className="mt-1 text-2xl font-bold text-ink">
              Press Contacts &amp; Demonstration Media Kit
            </h2>
            <p className="mt-1 flex items-center gap-2 text-sm text-muted">
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>press@demo.xilvora.ink (Placeholder Demo Address)</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/press"
              className="inline-flex min-h-[42px] items-center rounded-full bg-lime px-6 text-sm font-bold text-ink hover:bg-lime-hover"
            >
              Press &amp; Brand Guidelines
            </Link>
            <Link
              to="/contact"
              className="inline-flex min-h-[42px] items-center rounded-full border border-ink px-6 text-sm font-bold text-ink hover:bg-page"
            >
              Contact Editorial Office
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

export default AboutPage;
