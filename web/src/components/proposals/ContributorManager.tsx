import { ArrowDown, ArrowUp, Plus, Trash2, UserCheck } from 'lucide-react';
import type { ContributorRole, ProposalContributor } from '@xilvoraink/contracts';

const ROLES: ContributorRole[] = [
  'Lead Author',
  'Co-author',
  'Volume Editor',
  'Series Editor',
  'Corresponding Author',
  'Contributing Editor',
];

export interface ContributorManagerProps {
  contributors: ProposalContributor[];
  onChange: (next: ProposalContributor[]) => void;
  errorMessage?: string;
}

export function ContributorManager({
  contributors,
  onChange,
  errorMessage,
}: ContributorManagerProps) {
  const addContributor = () => {
    const newItem: ProposalContributor = {
      id: `contrib-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      fullName: '',
      academicDesignation: '',
      department: '',
      institution: '',
      country: '',
      officialEmail: '',
      orcid: '',
      biography: '',
      role: contributors.length === 0 ? 'Lead Author' : 'Co-author',
      isCorresponding: contributors.length === 0,
    };
    onChange([...contributors, newItem]);
  };

  const updateContributor = (
    idx: number,
    patch: Partial<ProposalContributor>,
  ) => {
    const next = contributors.map((item, i) => {
      if (i === idx) {
        return { ...item, ...patch };
      }
      if (patch.isCorresponding) {
        return { ...item, isCorresponding: false };
      }
      return item;
    });
    onChange(next);
  };

  const removeContributor = (idx: number) => {
    if (contributors.length <= 1) return;
    const removedWasCorresponding = contributors[idx]?.isCorresponding;
    const next = contributors.filter((_, i) => i !== idx);
    if (removedWasCorresponding && next[0]) {
      next[0] = { ...next[0], isCorresponding: true };
    }
    onChange(next);
  };

  const moveContributor = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= contributors.length) return;
    const copy = [...contributors];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    onChange(copy);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-ink">
            Authors &amp; Volume Editors ({contributors.length})
          </h3>
          <p className="text-xs text-muted">
            Add all authors or editors, reorder appearance, and mark the Corresponding Contact.
          </p>
        </div>
        <button
          type="button"
          onClick={addContributor}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-lime px-4 py-1.5 text-xs font-bold text-ink hover:bg-lime-hover"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Contributor</span>
        </button>
      </div>

      {errorMessage && (
        <p role="alert" className="rounded-card border border-error/40 bg-error/5 px-4 py-2 text-xs font-semibold text-error">
          {errorMessage}
        </p>
      )}

      <div className="space-y-5">
        {contributors.map((c, idx) => (
          <div
            key={c.id}
            className="rounded-card border border-border bg-page p-5 shadow-ambient"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-ink text-xs font-bold text-page">
                  {idx + 1}
                </span>
                <span className="text-sm font-bold text-ink">
                  {c.fullName || `Contributor #${idx + 1}`}
                </span>
                {c.isCorresponding && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-lime px-2.5 py-0.5 text-[11px] font-bold text-ink">
                    <UserCheck className="h-3 w-3" aria-hidden="true" />
                    Corresponding Author/Editor
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveContributor(idx, -1)}
                  aria-label={`Move ${c.fullName || 'contributor'} up`}
                  className="rounded-full border border-border p-1.5 text-ink hover:border-ink disabled:opacity-40"
                >
                  <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={idx === contributors.length - 1}
                  onClick={() => moveContributor(idx, 1)}
                  aria-label={`Move ${c.fullName || 'contributor'} down`}
                  className="rounded-full border border-border p-1.5 text-ink hover:border-ink disabled:opacity-40"
                >
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                {contributors.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeContributor(idx)}
                    aria-label={`Remove ${c.fullName || 'contributor'}`}
                    className="rounded-full border border-border p-1.5 text-error hover:border-error"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-charcoal">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={c.fullName}
                  onChange={(e) =>
                    updateContributor(idx, { fullName: e.target.value })
                  }
                  placeholder="e.g., Prof. Clara Linwood"
                  className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-charcoal">
                  Contributor Role *
                </label>
                <select
                  value={c.role}
                  onChange={(e) =>
                    updateContributor(idx, {
                      role: e.target.value as ContributorRole,
                    })
                  }
                  className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink focus:outline-none"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-charcoal">
                  Academic Designation *
                </label>
                <input
                  type="text"
                  value={c.academicDesignation}
                  onChange={(e) =>
                    updateContributor(idx, { academicDesignation: e.target.value })
                  }
                  placeholder="e.g., Associate Professor"
                  className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-charcoal">
                  Department / Unit *
                </label>
                <input
                  type="text"
                  value={c.department}
                  onChange={(e) =>
                    updateContributor(idx, { department: e.target.value })
                  }
                  placeholder="e.g., Department of Computer Science"
                  className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-charcoal">
                  Institution / Organization *
                </label>
                <input
                  type="text"
                  value={c.institution}
                  onChange={(e) =>
                    updateContributor(idx, { institution: e.target.value })
                  }
                  placeholder="e.g., Meridian Valley University"
                  className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-charcoal">
                  Country *
                </label>
                <input
                  type="text"
                  value={c.country}
                  onChange={(e) =>
                    updateContributor(idx, { country: e.target.value })
                  }
                  placeholder="e.g., United Kingdom"
                  className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-charcoal">
                  Official Email *
                </label>
                <input
                  type="email"
                  value={c.officialEmail}
                  onChange={(e) =>
                    updateContributor(idx, { officialEmail: e.target.value })
                  }
                  placeholder="name@university.edu"
                  className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-charcoal">
                  ORCID iD (Recommended)
                </label>
                <input
                  type="text"
                  value={c.orcid}
                  onChange={(e) =>
                    updateContributor(idx, { orcid: e.target.value })
                  }
                  placeholder="0000-0000-0000-0000"
                  className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-charcoal">
                  Short Academic Biography *
                </label>
                <textarea
                  rows={2}
                  value={c.biography}
                  onChange={(e) =>
                    updateContributor(idx, { biography: e.target.value })
                  }
                  placeholder="Key publications, teaching roles, and editorial credentials (20+ chars)..."
                  className="w-full rounded-card border border-border bg-page p-3 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink">
                  <input
                    type="radio"
                    name="corresponding-contributor"
                    checked={c.isCorresponding}
                    onChange={() =>
                      updateContributor(idx, { isCorresponding: true })
                    }
                    className="h-4 w-4 accent-[#050505]"
                  />
                  <span>Designate as Primary Corresponding Author / Editor</span>
                </label>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
