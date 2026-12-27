import {
  INBOX_STATES,
  type InboxCounts,
  type InboxState,
  type Inquiry,
  type StaffOrderSummary,
  type Subscriber,
} from '@xilvoraink/contracts';
import { Search } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SECONDARY_BUTTON } from '../../components/account/fields';
import { PageHeader } from '../../components/common/PageHeader';
import { InboxList } from '../../components/staff/InboxList';
import { InquiryCard } from '../../components/staff/InquiryCard';
import { StaffOrderCard } from '../../components/staff/StaffOrderCard';
import { SubscriberRow } from '../../components/staff/SubscriberRow';
import { useInboxCounts, type InboxFilter } from '../../staff/inbox';
import { usePageSeo } from '../../utils/seo';

const TABS: { id: keyof InboxCounts; label: string }[] = [
  { id: 'orders', label: 'Orders' },
  { id: 'contact', label: 'Messages' },
  { id: 'library', label: 'Library inquiries' },
  { id: 'subscribers', label: 'Newsletter' },
];
const STATE_LABELS: Record<InboxState, string> = { open: 'Open', handled: 'Handled', all: 'All' };

function readFilter(params: URLSearchParams): InboxFilter & { tab: keyof InboxCounts } {
  const q = (params.get('q') ?? '').slice(0, 100);
  const page = Number(params.get('page'));
  const state = INBOX_STATES.find((value) => value === params.get('state'));
  return {
    tab: TABS.find(({ id }) => id === params.get('tab'))?.id ?? 'orders',
    q,
    // A search looks everywhere unless told otherwise.
    state: state ?? (q ? 'all' : 'open'),
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

/** What visitors sent to the publisher. The address holds the filter, so emails can link to it. */
export function StaffInboxPage() {
  const [params, setParams] = useSearchParams();
  const { tab, q, state, page } = readFilter(params);
  const { data: counts } = useInboxCounts();

  usePageSeo({
    title: 'Staff Inbox | Xilvora Ink',
    description: 'Orders, messages and newsletter subscribers.',
    canonicalPath: '/staff/inbox',
  });

  const show = (changes: Record<string, string>) => {
    const next = { tab, ...(q ? { q } : {}), ...(params.get('state') ? { state } : {}), ...changes };
    setParams(Object.fromEntries(Object.entries(next).filter(([, value]) => value !== '')));
  };
  const list = {
    page,
    onPageChange: (nextPage: number) => show({ page: String(nextPage) }),
  };

  return (
    <div>
      <PageHeader
        eyebrow="Staff"
        title="Staff Inbox"
        subtitle="Orders, messages and newsletter subscribers."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Account', to: '/account' }, { label: 'Staff Inbox' }]}
      >
        <Link to="/admin/proposals" className={SECONDARY_BUTTON}>
          Proposals
        </Link>
      </PageHeader>

      <div className="mx-auto max-w-container space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <nav aria-label="Inbox sections" className="flex flex-wrap gap-2">
          {TABS.map(({ id, label }) => (
            <Link
              key={id}
              to={`?tab=${id}`}
              aria-current={id === tab ? 'page' : undefined}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-full border px-5 text-sm font-bold ${
                id === tab ? 'border-ink bg-ink text-page' : 'border-border bg-page text-ink hover:border-ink'
              }`}
            >
              <span>{label}</span>
              {counts && (
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${id === tab ? 'bg-lime text-ink' : 'bg-surface text-muted'}`}
                >
                  {counts[id]}
                </span>
              )}
            </Link>
          ))}
        </nav>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <SearchBox key={`${tab} ${q}`} value={q} onSearch={(text) => show({ q: text, state: '', page: '' })} />
          {tab !== 'subscribers' && (
            <div role="group" aria-label="Show" className="inline-flex rounded-full border border-border bg-surface p-1">
              {INBOX_STATES.map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={value === state}
                  onClick={() => show({ state: value, page: '' })}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold ${value === state ? 'bg-lime text-ink' : 'text-muted hover:text-ink'}`}
                >
                  {STATE_LABELS[value]}
                </button>
              ))}
            </div>
          )}
        </div>

        {tab === 'orders' && (
          <InboxList<StaffOrderSummary> {...list} path="/staff/orders" params={{ q, state }} keyOf={(o) => o.number}>
            {(order) => <StaffOrderCard order={order} />}
          </InboxList>
        )}
        {(tab === 'contact' || tab === 'library') && (
          <InboxList<Inquiry>
            {...list}
            key={tab}
            path="/staff/inquiries"
            params={{ kind: tab, q, state }}
            keyOf={(inquiry) => inquiry.id}
          >
            {(inquiry) => <InquiryCard inquiry={inquiry} />}
          </InboxList>
        )}
        {tab === 'subscribers' && (
          <InboxList<Subscriber> {...list} path="/staff/subscribers" params={{ q }} keyOf={(s) => s.id}>
            {(subscriber) => <SubscriberRow subscriber={subscriber} />}
          </InboxList>
        )}
      </div>
    </div>
  );
}

function SearchBox({ value, onSearch }: { value: string; onSearch: (text: string) => void }) {
  const [text, setText] = useState(value);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSearch(text.trim());
  };
  return (
    <form role="search" onSubmit={submit} className="flex min-w-0 flex-1 items-center gap-2 sm:max-w-md">
      <input
        type="search"
        aria-label="Search by number, name or email"
        placeholder="Number, name or email"
        maxLength={100}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="min-h-[42px] w-full min-w-0 rounded-full border border-border bg-page px-5 text-sm text-ink focus:border-ink"
      />
      <button type="submit" aria-label="Search" className={SECONDARY_BUTTON}>
        <Search className="h-4 w-4" aria-hidden="true" />
      </button>
    </form>
  );
}

export default StaffInboxPage;
