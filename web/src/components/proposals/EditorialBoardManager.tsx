import { useRef } from 'react';
import { FileSpreadsheet, Plus, Trash2 } from 'lucide-react';
import type {
  EditorialBoardRole,
  ProposedEditorialBoardMember,
} from '@xilvoraink/contracts';
import { useToast } from '../../context/ToastContext';

const BOARD_ROLES: EditorialBoardRole[] = [
  'Proposed Editor-in-Chief',
  'Associate Editor',
  'Section Editor',
  'Editorial Board Member',
  'Advisory Board Member',
];

export interface EditorialBoardManagerProps {
  members: ProposedEditorialBoardMember[];
  onChange: (next: ProposedEditorialBoardMember[]) => void;
  errorMessage?: string;
}

export function EditorialBoardManager({
  members,
  onChange,
  errorMessage,
}: EditorialBoardManagerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { showToast } = useToast();

  const addMember = () => {
    const nextItem: ProposedEditorialBoardMember = {
      id: `eb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      fullName: '',
      academicDesignation: '',
      institution: '',
      country: '',
      officialEmail: '',
      orcid: '',
      researchAreas: '',
      academicBiography: '',
      proposedEditorialRole:
        members.length === 0 ? 'Proposed Editor-in-Chief' : 'Associate Editor',
      relevantPublishingExperience: '',
    };
    onChange([...members, nextItem]);
  };

  const updateMember = (
    idx: number,
    patch: Partial<ProposedEditorialBoardMember>,
  ) => {
    onChange(members.map((m, i) => (i === idx ? { ...m, ...patch } : m)));
  };

  const removeMember = (idx: number) => {
    if (members.length <= 2) return;
    onChange(members.filter((_, i) => i !== idx));
  };

  const handleSpreadsheetImport = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const rows = text
        .split(/\r?\n/)
        .map((r) => r.trim())
        .filter(Boolean);
      const parsed: ProposedEditorialBoardMember[] = [];
      for (let i = 0; i < rows.length; i += 1) {
        const cols = rows[i]
          .split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)|\t/)
          .map((col) => col.replace(/^"|"$/g, '').trim());
        if (i === 0 && /name/i.test(cols[0] ?? '')) continue;
        if (!cols[0]) continue;
        const roleMatch = BOARD_ROLES.find(
          (r) => r.toLowerCase() === (cols[6] ?? '').toLowerCase(),
        );
        parsed.push({
          id: `eb-csv-${Date.now()}-${i}`,
          fullName: cols[0] ?? '',
          academicDesignation: cols[1] || 'Faculty Member',
          institution: cols[2] || 'Academic Institution',
          country: cols[3] || 'International',
          officialEmail: cols[4] || 'member@institution.example',
          orcid: cols[5] || '',
          proposedEditorialRole: roleMatch ?? 'Editorial Board Member',
          researchAreas: cols[7] || 'Domain Research',
          academicBiography:
            cols[8] ||
            `${cols[0]} serves in editorial leadership covering ${cols[7] || 'core journal scope'}.`,
          relevantPublishingExperience: 'Editorial / peer review service',
        });
      }
      if (parsed.length > 0) {
        onChange([...members, ...parsed]);
        showToast({
          variant: 'success',
          title: 'Board Spreadsheet Imported',
          message: `Added ${parsed.length} proposed editorial member(s) from ${file.name}.`,
        });
      }
    } catch {
      showToast({
        variant: 'error',
        title: 'Spreadsheet Import Failed',
        message: 'Upload a UTF-8 CSV or tab-delimited sheet exported from Excel.',
      });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-ink">
            Proposed Editorial Leadership ({members.length})
          </h3>
          <p className="text-xs text-muted">
            Include at least 1 Proposed Editor-in-Chief and geographically diverse Associate / Advisory Editors.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.tsv,.txt"
            onChange={handleSpreadsheetImport}
            className="hidden"
            aria-label="Import editorial board CSV spreadsheet"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-ink bg-page px-4 py-1.5 text-xs font-semibold text-ink hover:bg-surface"
          >
            <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
            <span>Import Board CSV</span>
          </button>
          <button
            type="button"
            onClick={addMember}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-lime px-4 py-1.5 text-xs font-bold text-ink hover:bg-lime-hover"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Board Member</span>
          </button>
        </div>
      </div>

      {errorMessage && (
        <p role="alert" className="rounded-card border border-error/40 bg-error/5 px-4 py-2 text-xs font-semibold text-error">
          {errorMessage}
        </p>
      )}

      <div className="space-y-5">
        {members.map((member, idx) => (
          <div
            key={member.id}
            className="rounded-card border border-border bg-page p-5 shadow-ambient"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-ink text-xs font-bold text-page">
                  {idx + 1}
                </span>
                <span className="text-sm font-bold text-ink">
                  {member.fullName || `Editorial Member #${idx + 1}`}
                </span>
                <span className="rounded-full bg-surface-soft px-2.5 py-0.5 text-[11px] font-semibold text-ink">
                  {member.proposedEditorialRole}
                </span>
              </div>

              {members.length > 2 && (
                <button
                  type="button"
                  onClick={() => removeMember(idx)}
                  aria-label={`Remove ${member.fullName || 'editorial member'}`}
                  className="rounded-full border border-border p-1.5 text-error hover:border-error"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-charcoal">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={member.fullName}
                  onChange={(e) =>
                    updateMember(idx, { fullName: e.target.value })
                  }
                  className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-charcoal">
                  Proposed Editorial Role *
                </label>
                <select
                  value={member.proposedEditorialRole}
                  onChange={(e) =>
                    updateMember(idx, {
                      proposedEditorialRole: e.target.value as EditorialBoardRole,
                    })
                  }
                  className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink focus:outline-none"
                >
                  {BOARD_ROLES.map((r) => (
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
                  value={member.academicDesignation}
                  onChange={(e) =>
                    updateMember(idx, { academicDesignation: e.target.value })
                  }
                  className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-charcoal">
                  Institution *
                </label>
                <input
                  type="text"
                  value={member.institution}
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
                  value={member.country}
                  onChange={(e) =>
                    updateMember(idx, { country: e.target.value })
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
                  value={member.officialEmail}
                  onChange={(e) =>
                    updateMember(idx, { officialEmail: e.target.value })
                  }
                  className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-charcoal">
                  ORCID iD
                </label>
                <input
                  type="text"
                  value={member.orcid}
                  onChange={(e) =>
                    updateMember(idx, { orcid: e.target.value })
                  }
                  className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-charcoal">
                  Research Areas *
                </label>
                <input
                  type="text"
                  value={member.researchAreas}
                  onChange={(e) =>
                    updateMember(idx, { researchAreas: e.target.value })
                  }
                  className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-charcoal">
                  Relevant Publishing &amp; Editorial Experience *
                </label>
                <input
                  type="text"
                  value={member.relevantPublishingExperience}
                  onChange={(e) =>
                    updateMember(idx, {
                      relevantPublishingExperience: e.target.value,
                    })
                  }
                  placeholder="e.g., 6 years Associate Editor at IEEE/Elsevier periodicals..."
                  className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-charcoal">
                  Academic Biography *
                </label>
                <textarea
                  rows={2}
                  value={member.academicBiography}
                  onChange={(e) =>
                    updateMember(idx, { academicBiography: e.target.value })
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
