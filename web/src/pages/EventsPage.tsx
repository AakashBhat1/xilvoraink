import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, MapPin, Users } from 'lucide-react';
import { useCatalogues } from '../api/catalogue';
import { useToast } from '../context/ToastContext';
import { usePageSeo } from '../utils/seo';
import { PageHeader } from '../components/common/PageHeader';
import type { AcademicEvent } from '../types/publishing';

const FORMAT_FILTERS: Array<'All' | AcademicEvent['format']> = [
  'All',
  'Virtual',
  'Hybrid',
  'In-Person (Demo)',
];

export function EventsPage() {
  const [allEvents] = useCatalogues('events');
  const [selectedFormat, setSelectedFormat] =
    useState<(typeof FORMAT_FILTERS)[number]>('All');
  const [registeredIds, setRegisteredIds] = useState<string[]>([]);
  const { showToast } = useToast();

  usePageSeo({
    title: 'Academic Events, Symposia & Author Workshops',
    description:
      'Upcoming scholarly symposia, reproducible artifact clinics, and university library consortia forums hosted by Xilvora Ink (Demo).',
    canonicalPath: '/events',
    ogType: 'website',
  });

  const visibleEvents =
    selectedFormat === 'All'
      ? allEvents
      : allEvents.filter((e) => e.format === selectedFormat);

  const handleToggleRegister = (evt: AcademicEvent) => {
    const already = registeredIds.includes(evt.id);
    setRegisteredIds((prev) =>
      already ? prev.filter((id) => id !== evt.id) : [...prev, evt.id],
    );
    showToast({
      variant: already ? 'info' : 'success',
      title: already
        ? 'Demo Seat Released'
        : 'Seat Reserved (Client-Side Demo)',
      message: already
        ? `Removed demo registration for ${evt.title}.`
        : `Calendar hold recorded locally for ${evt.title}. No network registration was submitted.`,
    });
  };

  return (
    <div>
      <PageHeader
        eyebrow="Conferences, Clinics & Symposia"
        badge="Demonstration Schedule"
        title="Academic Events & Workshops"
        subtitle="Connect with journal editors, methodology chairs, and university librarians at upcoming scholarly forums."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'News', to: '/news' },
          { label: 'Events' },
        ]}
      >
        <Link
          to="/news"
          className="inline-flex min-h-[44px] items-center rounded-full border border-border bg-page px-5 py-2 text-sm font-medium text-ink hover:border-ink"
        >
          Press & Announcements
        </Link>
        <Link
          to="/call-for-papers"
          className="inline-flex min-h-[44px] items-center rounded-full bg-lime px-5 py-2 text-sm font-medium text-ink hover:bg-lime-hover"
        >
          Open Calls for Papers
        </Link>
      </PageHeader>

      <div className="mx-auto max-w-container px-4 py-10 sm:px-6 lg:px-8">
        <div
          className="mb-8 flex flex-wrap gap-2"
          role="group"
          aria-label="Filter events by attendance format"
        >
          {FORMAT_FILTERS.map((fmt) => {
            const active = selectedFormat === fmt;
            return (
              <button
                key={fmt}
                type="button"
                onClick={() => setSelectedFormat(fmt)}
                className={`min-h-[40px] rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-lime text-ink font-semibold'
                    : 'border border-border bg-page text-charcoal hover:border-ink hover:text-ink'
                }`}
              >
                {fmt}
              </button>
            );
          })}
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {visibleEvents.map((evt) => {
            const isRegistered = registeredIds.includes(evt.id);
            return (
              <article
                key={evt.id}
                className="ambient-card flex flex-col justify-between rounded-card border border-border bg-page p-6"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-lime px-3 py-0.5 text-xs font-bold text-ink">
                      {evt.eventType}
                    </span>
                    <span className="rounded-full bg-surface-soft px-3 py-0.5 text-xs font-medium text-ink">
                      {evt.format}
                    </span>
                  </div>

                  <h2 className="mt-4 font-editorial text-xl font-medium text-ink">
                    {evt.title}
                  </h2>

                  <div className="mt-3 space-y-1.5 text-xs text-muted">
                    <p className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 text-ink" aria-hidden="true" />
                      <span>{evt.dateLabel}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-ink" aria-hidden="true" />
                      <span>{evt.location}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Users className="h-3.5 w-3.5 text-ink" aria-hidden="true" />
                      <span>Speakers: {evt.speakers.join(', ')}</span>
                    </p>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-charcoal">
                    {evt.summary}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                  <span className="text-xs text-muted">
                    {evt.registrationOpen
                      ? 'Open for Demo RSVP'
                      : evt.hasEnded
                        ? 'This event has ended'
                        : 'Registration closed'}
                  </span>
                  {evt.registrationOpen && (
                    <button
                      type="button"
                      onClick={() => handleToggleRegister(evt)}
                      className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold transition-colors ${
                        isRegistered
                          ? 'border border-ink bg-surface text-ink'
                          : 'bg-lime text-ink hover:bg-lime-hover'
                      }`}
                    >
                      {isRegistered && (
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {isRegistered ? 'Registered (Demo)' : 'Reserve Seat (Demo)'}
                      </span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default EventsPage;
