import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  FileCheck2,
  HelpCircle,
  Mail,
  Newspaper,
  ShieldAlert,
  type LucideIcon,
} from 'lucide-react';
import { usePageSeo } from '../utils/seo';
import { PageHeader } from '../components/common/PageHeader';
import { ContactForm, type ContactTopic } from '../components/forms/ContactForm';

const ROUTING_DESKS: { topic: ContactTopic; icon: LucideIcon; description: string }[] = [
  {
    topic: 'Editorial Inquiry',
    icon: FileCheck2,
    description:
      'Manuscript scope questions, special issue proposals, and editorial appeal inquiries.',
  },
  {
    topic: 'Technical Support',
    icon: HelpCircle,
    description:
      'Citation export troubleshooting, reading accessibility preferences, and account session help.',
  },
  {
    topic: 'Permissions & Licensing',
    icon: ShieldAlert,
    description:
      'CC BY 4.0 attribution guidance, coursepack excerpts, and figure reuse inquiries.',
  },
  {
    topic: 'Institutional Licensing',
    icon: Building2,
    description:
      'Library subject collections, EBA pilot questions, MARC21/KBART feeds, and trial access.',
  },
  {
    topic: 'Press & Media',
    icon: Newspaper,
    description:
      'Journalist review-copy inquiries, brand typography assets, and media relations.',
  },
];

export function ContactPage() {
  usePageSeo({
    title: 'Contact Us — Editorial, Library & Support Inquiries',
    description:
      'Write to Xilvora Ink about editorial inquiries, institutional library licensing, permissions, press, and technical support.',
    canonicalPath: '/contact',
    ogType: 'website',
  });

  const [selectedTopic, setSelectedTopic] = useState<ContactTopic>('Editorial Inquiry');

  return (
    <div>
      <PageHeader
        eyebrow="Support & Routing"
        badge="We answer by email"
        title="Contact Xilvora Ink"
        subtitle="Choose a department, write your message and keep the reference number you receive."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Contact Us' },
        ]}
      >
        <Link
          to="/help"
          className="inline-flex min-h-[44px] items-center rounded-editorial border border-border bg-white px-4 py-2 text-sm font-semibold text-primary hover:border-primary hover:bg-lightBlue"
        >
          Visit Help Center
        </Link>
      </PageHeader>

      <div className="mx-auto max-w-container px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.45fr] lg:items-start">
          {/* Inquiry Routing Sidebar */}
          <aside aria-label="Inquiry Routing Desks" className="space-y-4">
            <div className="rounded-card border border-border bg-surface p-5">
              <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-navy">
                <Mail className="h-5 w-5 text-primary" aria-hidden="true" />
                <span>Departments</span>
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">
                Choose a department to preselect its topic in the form.
              </p>

              <div className="mt-4 space-y-2.5">
                {ROUTING_DESKS.map((desk) => {
                  const Icon = desk.icon;
                  const active = selectedTopic === desk.topic;
                  return (
                    <button
                      key={desk.topic}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedTopic(desk.topic)}
                      className={`w-full rounded-editorial border p-3.5 text-left transition-colors ${
                        active
                          ? 'border-primary bg-lightBlue/70'
                          : 'border-border bg-page hover:border-primary/60'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Icon
                          className="h-4 w-4 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                        <span className="text-sm font-bold text-navy">
                          {desk.topic}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-ink">
                        {desk.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Validated ContactForm */}
          <div>
            <ContactForm defaultTopic={selectedTopic} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default ContactPage;
