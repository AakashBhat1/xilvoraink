import { Plus, Trash2 } from 'lucide-react';
import type {
  ConferenceCommitteeMember,
  ConferenceCommitteeRole,
} from '@xilvoraink/contracts';

const COMMITTEE_ROLES: ConferenceCommitteeRole[] = [
  'General Chair',
  'Program Chair',
  'Publication Chair',
  'Track Chair',
  'Technical Committee Member',
  'International Advisory Member',
  'Conference Secretary',
];

export interface ConferenceCommitteeManagerProps {
  members: ConferenceCommitteeMember[];
  onChange: (next: ConferenceCommitteeMember[]) => void;
  errorMessage?: string;
}

export function ConferenceCommitteeManager({
  members,
  onChange,
  errorMessage,
}: ConferenceCommitteeManagerProps) {
  const addMember = () => {
    onChange([
      ...members,
      {
        id: `cc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: '',
        institution: '',
        country: '',
        designation: '',
        officialEmail: '',
        role: 'Technical Committee Member',
        biography: '',
      },
    ]);
  };

  const updateMember = (
    idx: number,
    patch: Partial<ConferenceCommitteeMember>,
  ) => {
    onChange(members.map((m, i) => (i === idx ? { ...m, ...patch } : m)));
  };

  const removeMember = (idx: number) => {
    if (members.length <= 2) return;
    onChange(members.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-ink">
            Conference Committee Roster ({members.length})
          </h3>
          <p className="text-xs text-muted">
            Add General Chairs, Program Chairs, Publication Chairs, Track Chairs, TPC &amp; Advisory members.
          </p>
        </div>
        <button
          type="button"
          onClick={addMember}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-lime px-4 py-1.5 text-xs font-bold text-ink hover:bg-lime-hover"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Committee Member</span>
        </button>
      </div>

      {errorMessage && (
        <p role="alert" className="rounded-card border border-error/40 bg-error/5 px-4 py-2 text-xs font-semibold text-error">
          {errorMessage}
        </p>
      )}

      <div className="space-y-4">
        {members.map((m, idx) => (
          <div
            key={m.id}
            className="rounded-card border border-border bg-page p-5 shadow-ambient"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-ink text-xs font-bold text-page">
                  {idx + 1}
                </span>
                <span className="text-sm font-bold text-ink">
                  {m.name || `Committee Member #${idx + 1}`}
                </span>
                <span className="rounded-full bg-surface-soft px-2.5 py-0.5 text-[11px] font-semibold text-ink">
                  {m.role}
                </span>
              </div>
              {members.length > 2 && (
                <button
                  type="button"
                  onClick={() => removeMember(idx)}
                  aria-label={`Remove ${m.name || 'committee member'}`}
                  className="rounded-full border border-border p-1.5 text-error hover:border-error"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-charcoal">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={m.name}
                  onChange={(e) => updateMember(idx, { name: e.target.value })}
                  className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-charcoal">
                  Committee Role *
                </label>
                <select
                  value={m.role}
                  onChange={(e) =>
                    updateMember(idx, {
                      role: e.target.value as ConferenceCommitteeRole,
                    })
                  }
                  className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink focus:outline-none"
                >
                  {COMMITTEE_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-charcoal">
                  Institution *
                </label>
                <input
                  type="text"
                  value={m.institution}
                  onChange={(e) =>
                    updateMember(idx, { institution: e.target.value })
                  }
                  className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-charcoal">
                  Country *
                </label>
                <input
                  type="text"
                  value={m.country}
                  onChange={(e) =>
                    updateMember(idx, { country: e.target.value })
                  }
                  className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-charcoal">
                  Academic Designation *
                </label>
                <input
                  type="text"
                  value={m.designation}
                  onChange={(e) =>
                    updateMember(idx, { designation: e.target.value })
                  }
                  className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-charcoal">
                  Official Email *
                </label>
                <input
                  type="email"
                  value={m.officialEmail}
                  onChange={(e) =>
                    updateMember(idx, { officialEmail: e.target.value })
                  }
                  className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-charcoal">
                  Short Academic Biography *
                </label>
                <textarea
                  rows={2}
                  value={m.biography}
                  onChange={(e) =>
                    updateMember(idx, { biography: e.target.value })
                  }
                  className="w-full rounded-card border border-border bg-page p-3 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
