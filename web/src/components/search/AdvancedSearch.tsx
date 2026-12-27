import { ChevronDown, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useEffect, useId, useState, type FormEvent } from 'react';
import { useCatalogues } from '../../api/catalogue';
import type { AccessModel, SubjectSlug } from '../../types/publishing';
import type { SearchFilters, SearchScope } from '../../types/search';

export interface AdvancedSearchProps {
  filters: SearchFilters;
  onApply: (next: SearchFilters) => void;
  onReset: () => void;
  collapsible?: boolean;
  defaultExpanded?: boolean;
  className?: string;
}

const ACCESS_MODELS: AccessModel[] = [
  'Open Access',
  'Hybrid OA',
  'Subscription',
];

const SCOPE_OPTIONS: { value: SearchScope; label: string }[] = [
  { value: 'all', label: 'All Publications & Profiles' },
  { value: 'articles', label: 'Articles' },
  { value: 'journals', label: 'Journals' },
  { value: 'books', label: 'Books' },
  { value: 'chapters', label: 'Book Chapters' },
  { value: 'proceedings', label: 'Conference Proceedings' },
  { value: 'authors', label: 'Authors' },
  { value: 'topics', label: 'Topics' },
];

export function AdvancedSearch({
  filters,
  onApply,
  onReset,
  collapsible = false,
  defaultExpanded = true,
  className = '',
}: AdvancedSearchProps) {
  const [allSubjects] = useCatalogues('subjects');
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [draft, setDraft] = useState<SearchFilters>(filters);

  const panelId = useId();
  const keywordsId = useId();
  const authorId = useId();
  const doiId = useId();
  const scopeId = useId();
  const subjectId = useId();
  const yearFromId = useId();
  const yearToId = useId();

  useEffect(() => {
    setDraft(filters);
  }, [filters]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onApply(draft);
  };

  const toggleAccessModel = (model: AccessModel) => {
    setDraft((prev) => {
      const exists = prev.accessModels.includes(model);
      return {
        ...prev,
        accessModels: exists
          ? prev.accessModels.filter((m) => m !== model)
          : [...prev.accessModels, model],
      };
    });
  };

  const handleSubjectSelect = (value: string) => {
    setDraft((prev) => ({
      ...prev,
      subjects: value ? [value as SubjectSlug] : [],
    }));
  };

  const handleReset = () => {
    onReset();
  };

  return (
    <section
      aria-label="Advanced Search Builder"
      className={`rounded-card border border-border bg-surface/60 ${className}`}
    >
      {collapsible ? (
        <div className="flex items-center justify-between px-4 py-3 sm:px-5">
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={panelId}
            onClick={() => setExpanded((prev) => !prev)}
            className="flex min-h-[44px] w-full items-center justify-between gap-3 text-left text-sm font-semibold text-navy"
          >
            <span className="inline-flex items-center gap-2">
              <SlidersHorizontal
                className="h-4 w-4 text-primary"
                aria-hidden="true"
              />
              <span>Advanced Search & Boolean Field Filters</span>
            </span>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-primary transition-transform ${
                expanded ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>
        </div>
      ) : (
        <div className="border-b border-border px-4 py-3.5 sm:px-6">
          <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-navy">
            <SlidersHorizontal
              className="h-4 w-4 text-primary"
              aria-hidden="true"
            />
            <span>Advanced Field Search</span>
          </h2>
        </div>
      )}

      <div
        id={panelId}
        hidden={collapsible && !expanded}
        className="border-t border-border bg-white p-4 sm:p-6"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label
                htmlFor={keywordsId}
                className="mb-1.5 block text-sm font-semibold text-navy"
              >
                Keywords / Title / Abstract
              </label>
              <input
                id={keywordsId}
                type="text"
                value={draft.query}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, query: e.target.value }))
                }
                placeholder="e.g., neural verification OR consensus"
                className="min-h-[44px] w-full rounded-editorial border border-border bg-white px-3 text-base text-ink placeholder:text-muted focus:border-primary"
              />
            </div>

            <div>
              <label
                htmlFor={authorId}
                className="mb-1.5 block text-sm font-semibold text-navy"
              >
                Author / Editor Name
              </label>
              <input
                id={authorId}
                type="text"
                value={draft.authorQuery ?? ''}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    authorQuery: e.target.value || undefined,
                  }))
                }
                placeholder="e.g., Vance, Takahashi"
                className="min-h-[44px] w-full rounded-editorial border border-border bg-white px-3 text-base text-ink placeholder:text-muted focus:border-primary"
              />
            </div>

            <div>
              <label
                htmlFor={doiId}
                className="mb-1.5 block text-sm font-semibold text-navy"
              >
                Sample DOI / ISBN / ISSN
              </label>
              <input
                id={doiId}
                type="text"
                value={draft.doiOrIsbnQuery ?? ''}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    doiOrIsbnQuery: e.target.value || undefined,
                  }))
                }
                placeholder="e.g., 10.0000/demo.xilvora"
                className="min-h-[44px] w-full rounded-editorial border border-border bg-white px-3 text-base text-ink placeholder:text-muted focus:border-primary"
              />
            </div>

            <div>
              <label
                htmlFor={scopeId}
                className="mb-1.5 block text-sm font-semibold text-navy"
              >
                Publication Scope
              </label>
              <select
                id={scopeId}
                value={draft.scope}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    scope: e.target.value as SearchScope,
                  }))
                }
                className="min-h-[44px] w-full rounded-editorial border border-border bg-white px-3 text-base text-ink focus:border-primary"
              >
                {SCOPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor={subjectId}
                className="mb-1.5 block text-sm font-semibold text-navy"
              >
                Primary Discipline
              </label>
              <select
                id={subjectId}
                value={draft.subjects[0] ?? ''}
                onChange={(e) => handleSubjectSelect(e.target.value)}
                className="min-h-[44px] w-full rounded-editorial border border-border bg-white px-3 text-base text-ink focus:border-primary"
              >
                <option value="">{`All ${allSubjects.length} Subject Areas`}</option>
                {allSubjects.map((subject) => (
                  <option key={subject.slug} value={subject.slug}>
                    {subject.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor={yearFromId}
                  className="mb-1.5 block text-sm font-semibold text-navy"
                >
                  Year From
                </label>
                <input
                  id={yearFromId}
                  type="number"
                  min={2010}
                  max={2030}
                  value={draft.yearFrom ?? ''}
                  onChange={(e) => {
                    const num = Number.parseInt(e.target.value, 10);
                    setDraft((prev) => ({
                      ...prev,
                      yearFrom: Number.isFinite(num) ? num : undefined,
                    }));
                  }}
                  placeholder="2020"
                  className="min-h-[44px] w-full rounded-editorial border border-border bg-white px-3 text-base text-ink placeholder:text-muted focus:border-primary"
                />
              </div>
              <div>
                <label
                  htmlFor={yearToId}
                  className="mb-1.5 block text-sm font-semibold text-navy"
                >
                  Year To
                </label>
                <input
                  id={yearToId}
                  type="number"
                  min={2010}
                  max={2030}
                  value={draft.yearTo ?? ''}
                  onChange={(e) => {
                    const num = Number.parseInt(e.target.value, 10);
                    setDraft((prev) => ({
                      ...prev,
                      yearTo: Number.isFinite(num) ? num : undefined,
                    }));
                  }}
                  placeholder="2026"
                  className="min-h-[44px] w-full rounded-editorial border border-border bg-white px-3 text-base text-ink placeholder:text-muted focus:border-primary"
                />
              </div>
            </div>
          </div>

          <fieldset>
            <legend className="mb-2 text-sm font-semibold text-navy">
              Access Model
            </legend>
            <div className="flex flex-wrap gap-3">
              {ACCESS_MODELS.map((model) => {
                const checked = draft.accessModels.includes(model);
                return (
                  <label
                    key={model}
                    className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-editorial border px-3.5 py-2 text-sm font-medium transition-colors ${
                      checked
                        ? 'border-primary bg-lightBlue text-navy'
                        : 'border-border bg-white text-ink hover:border-primary/50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAccessModel(model)}
                      className="h-4 w-4 accent-primary"
                    />
                    <span>{model}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-editorial border border-border bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-primary hover:text-primary"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset Filters</span>
            </button>
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-editorial bg-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-secondary"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>Apply Search Filters</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

export default AdvancedSearch;
