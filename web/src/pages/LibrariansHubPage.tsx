import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Database,
  Download,
  Library,
  Send,
  ShieldCheck,
  Table2,
  Ticket,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useToast } from '../context/ToastContext';
import { usePageSeo } from '../utils/seo';
import { PageTransition } from '../components/common/MotionPrimitives';

const COUNTER_MONTHLY_DATA = [
  { month: 'Jan', requests: 11400 },
  { month: 'Feb', requests: 14800 },
  { month: 'Mar', requests: 17900 },
  { month: 'Apr', requests: 16200 },
  { month: 'May', requests: 13100 },
  { month: 'Jun', requests: 9800 },
  { month: 'Jul', requests: 11200 },
  { month: 'Aug', requests: 14600 },
  { month: 'Sep', requests: 21400, peak: true },
  { month: 'Oct', requests: 19800 },
  { month: 'Nov', requests: 18120 },
  { month: 'Dec', requests: 16600 },
];

function triggerSampleDownload(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function LibrariansHubPage() {
  usePageSeo({
    title: 'Librarian & Institutional Hub — Packages, COUNTER R5.1 & KBART | Xilvora Ink',
    description:
      'Institutional collections, Evidence-Based Acquisition, COUNTER Release 5.1 analytics, MARC21 records, KBART holdings, and licensing inquiries.',
    canonicalPath: '/librarians',
  });

  const { showToast } = useToast();
  const [fullName, setFullName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [institution, setInstitution] = useState('');
  const [packageInterest, setPackageInterest] = useState('Subject Collections');
  const [notes, setNotes] = useState('');
  const [submittedReceipt, setSubmittedReceipt] = useState<string | null>(null);

  const handleInquirySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !workEmail.trim() || !institution.trim()) {
      showToast({
        title: 'Missing Required Fields',
        message: 'Please provide your name, institutional email, and library name.',
        variant: 'error',
      });
      return;
    }
    const receipt = `XLV-LIB-${new Date().getUTCFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`;
    setSubmittedReceipt(receipt);
    showToast({
      title: 'Licensing Inquiry Recorded (Demo)',
      message: `Client-side demonstration receipt ${receipt} created.`,
      variant: 'success',
    });
    setFullName('');
    setWorkEmail('');
    setInstitution('');
    setNotes('');
  };

  return (
    <PageTransition>
      {/* Hero Section (Stitch librarian_institutional_hub) */}
      <section className="bg-page py-14 lg:py-16">
        <div className="mx-auto grid max-w-container grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-1.5">
              <span className="h-2 w-2 rounded-full bg-lime" aria-hidden="true" />
              <span className="text-xs font-medium text-ink">
                Librarian &amp; Institutional Hub
              </span>
            </div>

            <h1 className="font-sans text-[36px] font-bold leading-[42px] tracking-[-0.02em] text-ink sm:text-[52px] sm:leading-[60px]">
              Build future-ready academic collections with precision.
            </h1>

            <p className="max-w-2xl text-lg leading-7 text-muted">
              Flexible acquisition models, transparent COUNTER R5.1 usage
              analytics, and seamless MARC21 &amp; KBART metadata delivery—engineered
              for university libraries, consortia, and research centers.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="#licensing-form"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-lime px-7 py-3 text-sm font-bold text-ink hover:bg-lime-hover"
              >
                <span>Request a free trial</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                to="/institutions"
                className="inline-flex min-h-[44px] items-center rounded-full border border-ink px-7 py-3 text-sm font-bold text-ink hover:bg-surface"
              >
                Institutional Access Portal
              </Link>
            </div>

            <div className="grid max-w-xl grid-cols-3 gap-6 border-t border-border pt-6">
              <div>
                <p className="text-2xl font-bold text-ink">14,500+</p>
                <p className="text-xs text-muted">Sample eBooks (Demo)</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-ink">320+</p>
                <p className="text-xs text-muted">Demo Journals</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-ink">DRM-Free</p>
                <p className="text-xs text-muted">Unlimited simultaneous users</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-card border border-border bg-surface p-6 shadow-ambient">
              <div className="aspect-[4/3] w-full rounded-lg border border-border bg-dark-band p-8 text-white flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-lime px-3 py-1 text-xs font-bold text-ink">
                    COUNTER R5.1 Ready
                  </span>
                  <ShieldCheck className="h-6 w-6 text-lime" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-dark-muted">
                    2026 Institutional Catalog
                  </p>
                  <p className="mt-2 font-editorial text-2xl font-medium text-white">
                    Perpetual Access &amp; Transformative Open Science
                  </p>
                </div>
                <div className="flex items-center justify-between border-t border-charcoal pt-4 text-xs text-dark-muted">
                  <span>Shibboleth / OpenAthens</span>
                  <span>MARC21 + KBART II</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Product Package Cards */}
      <section id="packages" className="bg-surface py-16">
        <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-olive">
                Acquisition Models
              </span>
              <h2 className="mt-1 text-3xl font-bold text-ink sm:text-4xl">
                Tailored Institutional Packages
              </h2>
            </div>
            <p className="max-w-md text-sm text-muted">
              Choose from discipline collections, evidence-based acquisition, or
              flexible token access.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                icon: Library,
                badge: 'Most Popular',
                badgeLime: true,
                title: 'Subject Collections',
                desc: 'Curated annual frontlist and backlist packages across STEM, Humanities, Social Sciences, and Law.',
                bullets: [
                  '21 discipline-specific collections',
                  'Unlimited simultaneous multi-user access',
                  'Complimentary MARC21 & KBART records',
                ],
                cta: 'Select Subject Lists',
              },
              {
                icon: BarChart3,
                badge: '12-Month Term',
                badgeLime: false,
                title: 'Evidence-Based Acquisition',
                desc: 'Unlock the full eBook catalog for 12 months, then retain titles based on real patron usage.',
                bullets: [
                  'Full catalog discovery from day one',
                  'Quarterly COUNTER R5.1 usage reviews',
                  'Zero-waste budget allocation',
                ],
                cta: 'Start an EBA Pilot',
                primaryCta: true,
              },
              {
                icon: Ticket,
                badge: 'On-Demand',
                badgeLime: false,
                title: 'Pay-Per-View & Token Access',
                desc: 'Pre-purchase article and chapter tokens for specialized research teams and interlibrary loan.',
                bullets: [
                  'Instant unmediated patron access',
                  'Volume-tiered token bundles',
                  'Real-time balance & spend alerts',
                ],
                cta: 'Request Token Pricing',
              },
            ].map((pkg) => (
              <article
                key={pkg.title}
                className="flex flex-col justify-between rounded-card border border-border bg-page p-6 shadow-ambient"
              >
                <div>
                  <div className="mb-5 flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface text-ink">
                      <pkg.icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        pkg.badgeLime
                          ? 'bg-lime text-ink'
                          : 'border border-border bg-surface text-muted'
                      }`}
                    >
                      {pkg.badge}
                    </span>
                  </div>
                  <h3 className="mb-2 text-xl font-bold text-ink">
                    {pkg.title}
                  </h3>
                  <p className="mb-6 text-sm text-muted">{pkg.desc}</p>
                  <ul className="mb-8 space-y-3">
                    {pkg.bullets.map((b) => (
                      <li
                        key={b}
                        className="flex items-start gap-2.5 text-xs text-ink"
                      >
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-olive"
                          aria-hidden="true"
                        />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <a
                  href="#licensing-form"
                  onClick={() => setPackageInterest(pkg.title)}
                  className={`inline-flex w-full items-center justify-center rounded-full py-2.5 text-sm font-bold transition-colors ${
                    pkg.primaryCta
                      ? 'bg-lime text-ink hover:bg-lime-hover'
                      : 'border border-ink text-ink hover:bg-ink hover:text-white'
                  }`}
                >
                  {pkg.cta}
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Usage-Statistics Dashboard Preview (with Recharts BarChart) */}
      <section className="bg-page py-16">
        <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-olive">
              Institutional Analytics (Demonstration)
            </span>
            <h2 className="mt-1 text-3xl font-bold text-ink sm:text-4xl">
              Usage-Statistics Dashboard Preview
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-muted">
              Simulated COUNTER Release 5.1 executive metrics, monthly full-text
              downloads, and top-accessed title telemetry.
            </p>
          </div>

          <div className="rounded-card border border-border bg-page p-6 shadow-ambient lg:p-8">
            <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-medium text-muted">
                  Institution: Demo University Library Consortium
                </p>
                <h3 className="text-xl font-bold text-ink">
                  COUNTER R5.1 Executive Summary · FY 2026 (Simulated)
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-lime px-3.5 py-1.5 text-xs font-bold text-ink">
                  TR_B1 &amp; TR_J1 Sample
                </span>
                <span className="rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-medium text-ink">
                  SUSHI API Preview
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 border-b border-border py-6 lg:grid-cols-4">
              {[
                {
                  label: 'Total Item Requests (Demo)',
                  val: '184,920',
                  sub: 'Simulated +14.2% YoY',
                },
                {
                  label: 'Unique Title Requests (Demo)',
                  val: '42,310',
                  sub: 'Simulated +9.8% YoY',
                },
                {
                  label: 'Sample Cost / Download',
                  val: '$0.42',
                  sub: 'Illustrative benchmark',
                },
                {
                  label: 'Access Turnaways (Demo)',
                  val: '0.3%',
                  sub: '99.7% simulated fulfillment',
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-card border border-border bg-surface p-4"
                >
                  <p className="text-xs font-medium text-muted">{stat.label}</p>
                  <p className="mt-1 text-2xl font-bold text-ink sm:text-3xl">
                    {stat.val}
                  </p>
                  <p className="mt-1 text-xs text-olive">{stat.sub}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-8 pt-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="mb-4 flex items-center justify-between">
                  <h4 className="text-base font-bold text-ink">
                    Monthly Full-Text Downloads (Simulated)
                  </h4>
                  <span className="text-xs text-muted">Jan – Dec 2026</span>
                </div>
                <div className="h-64 rounded-card border border-border bg-surface p-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={COUNTER_MONTHLY_DATA}>
                      <XAxis
                        dataKey="month"
                        tick={{ fontSize: 11, fill: '#6B6B6B' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 11, fill: '#6B6B6B' }}
                        axisLine={false}
                        tickLine={false}
                        width={42}
                      />
                      <Tooltip
                        cursor={{ fill: 'rgba(5,5,5,0.04)' }}
                        contentStyle={{
                          borderRadius: '12px',
                          border: '1px solid #E8E8E8',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="requests" radius={[4, 4, 0, 0]}>
                        {COUNTER_MONTHLY_DATA.map((entry) => (
                          <Cell
                            key={entry.month}
                            fill={entry.peak ? '#D8FD34' : '#050505'}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="mb-4 flex items-center justify-between">
                  <h4 className="text-base font-bold text-ink">
                    Top-Accessed Titles (Demo)
                  </h4>
                  <span className="text-xs text-muted">Requests</span>
                </div>
                <div className="divide-y divide-border rounded-card border border-border bg-page">
                  {[
                    {
                      title: 'Verifiable Interpretability in Foundation Models',
                      meta: 'Sample ISBN 978-0-0000-0101-1 · Computer Science',
                      count: '6,420',
                    },
                    {
                      title: 'Watershed Hydrology & Climate Resilience',
                      meta: 'Sample ISBN 978-0-0000-0108-0 · Earth & Climate',
                      count: '5,180',
                    },
                    {
                      title: 'Annals of Applied Mathematics & Computation',
                      meta: 'Sample ISSN 0000-0102 · Mathematics',
                      count: '4,890',
                    },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="flex items-center justify-between gap-4 p-4"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-editorial text-base font-medium text-ink">
                          {item.title}
                        </p>
                        <p className="truncate text-xs text-muted">
                          {item.meta}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full border border-border bg-surface px-3 py-1 text-xs font-bold text-ink">
                        {item.count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Librarian Resource Downloads */}
      <section id="resources" className="bg-surface py-16">
        <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-olive">
              Catalog &amp; Metadata
            </span>
            <h2 className="mt-1 text-3xl font-bold text-ink sm:text-4xl">
              Librarian Resource Downloads (Sample Files)
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                icon: Database,
                title: 'MARC21 records',
                meta: 'Updated weekly · UTF-8 (.xml sample)',
                filename: 'xilvora-demo-marc21.xml',
                content:
                  '<collection xmlns="http://www.loc.gov/MARC21/slim"><record><datafield tag="245" ind1="1" ind2="0"><subfield code="a">Xilvora Ink Demonstration MARC21 Feed</subfield></datafield></record></collection>',
                mime: 'application/xml;charset=utf-8',
              },
              {
                icon: Table2,
                title: 'KBART holdings',
                meta: 'Phase II compliant · Tab-delimited (.tsv)',
                filename: 'xilvora-demo-kbart-holdings.tsv',
                content:
                  'publication_title\tonline_identifier\tcoverage_depth\nAnnals of Applied Mathematics and Computation\t0000-0102 (Demo)\tfulltext\n',
                mime: 'text/tab-separated-values;charset=utf-8',
              },
              {
                icon: BarChart3,
                title: 'COUNTER reports',
                meta: 'R5.1 TR_B1, TR_J1 sample (.csv)',
                filename: 'xilvora-demo-counter-r51.csv',
                content:
                  'Month,Requests_Demo\nJan,11400\nFeb,14800\nSep,21400\n',
                mime: 'text/csv;charset=utf-8',
              },
            ].map((res) => (
              <div
                key={res.title}
                className="flex items-center justify-between gap-4 rounded-card border border-border bg-page p-6 shadow-ambient"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-ink">
                    <res.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-ink">{res.title}</h3>
                    <p className="text-xs text-muted">{res.meta}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    triggerSampleDownload(res.filename, res.content, res.mime);
                    showToast({
                      title: 'Sample File Downloaded',
                      message: `${res.filename} generated client-side (demo).`,
                      variant: 'success',
                    });
                  }}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-lime px-4 py-2 text-xs font-bold text-ink hover:bg-lime-hover"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Licensing Inquiry Form */}
      <section id="licensing-form" className="bg-page py-16">
        <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-10 rounded-card border border-border bg-page p-8 shadow-ambient lg:grid-cols-12 lg:p-12">
            <div className="space-y-4 lg:col-span-5">
              <span className="text-xs font-bold uppercase tracking-wider text-olive">
                Institutional Licensing (Demo)
              </span>
              <h2 className="text-3xl font-bold text-ink sm:text-4xl">
                Request custom pricing or a 30-day free trial
              </h2>
              <p className="text-sm leading-relaxed text-muted">
                Submit a demonstration institutional licensing request below. All
                submissions generate local browser confirmation receipts without
                live transmission.
              </p>
            </div>

            <form
              onSubmit={handleInquirySubmit}
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7"
            >
              <div>
                <label
                  htmlFor="lib-name"
                  className="mb-1.5 block text-xs font-bold text-ink"
                >
                  Full Name *
                </label>
                <input
                  id="lib-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Dr. Clara Linwood"
                  className="min-h-[44px] w-full rounded-full border border-border bg-page px-5 text-sm text-ink focus:border-ink"
                />
              </div>
              <div>
                <label
                  htmlFor="lib-email"
                  className="mb-1.5 block text-xs font-bold text-ink"
                >
                  Institutional Email *
                </label>
                <input
                  id="lib-email"
                  type="email"
                  required
                  value={workEmail}
                  onChange={(e) => setWorkEmail(e.target.value)}
                  placeholder="library@institution.edu"
                  className="min-h-[44px] w-full rounded-full border border-border bg-page px-5 text-sm text-ink focus:border-ink"
                />
              </div>
              <div>
                <label
                  htmlFor="lib-inst"
                  className="mb-1.5 block text-xs font-bold text-ink"
                >
                  Institution / Library Name *
                </label>
                <input
                  id="lib-inst"
                  type="text"
                  required
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="Northbridge University Library (Demo)"
                  className="min-h-[44px] w-full rounded-full border border-border bg-page px-5 text-sm text-ink focus:border-ink"
                />
              </div>
              <div>
                <label
                  htmlFor="lib-pkg"
                  className="mb-1.5 block text-xs font-bold text-ink"
                >
                  Package Interest
                </label>
                <select
                  id="lib-pkg"
                  value={packageInterest}
                  onChange={(e) => setPackageInterest(e.target.value)}
                  className="min-h-[44px] w-full rounded-full border border-border bg-page px-5 text-sm text-ink focus:border-ink"
                >
                  <option>Subject Collections</option>
                  <option>Evidence-Based Acquisition</option>
                  <option>Pay-Per-View &amp; Token Access</option>
                  <option>30-Day Free Institutional Trial</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor="lib-notes"
                  className="mb-1.5 block text-xs font-bold text-ink"
                >
                  FTE Count or Licensing Notes
                </label>
                <input
                  id="lib-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., 18,000 FTE, interested in STEM & Law frontlist"
                  className="min-h-[44px] w-full rounded-full border border-border bg-page px-5 text-sm text-ink focus:border-ink"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 sm:col-span-2">
                {submittedReceipt && (
                  <p className="text-xs font-bold text-olive">
                    Demo receipt {submittedReceipt} recorded locally.
                  </p>
                )}
                <button
                  type="submit"
                  className="ml-auto inline-flex min-h-[44px] items-center gap-2 rounded-full bg-ink px-8 text-sm font-bold text-lime transition-colors hover:bg-lime hover:text-ink"
                >
                  <span>Submit Licensing Inquiry (Demo)</span>
                  <Send className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

export default LibrariansHubPage;
