import { ChevronDown, Filter, RotateCcw } from 'lucide-react';
import { useId, useState } from 'react';
import type { FilterGroup } from '../../types/search';

export interface FilterSidebarProps {
  groups: FilterGroup[];
  selected: Record<string, string[]>;
  yearRange?: { min: number; max: number; from?: number; to?: number };
  onToggleOption: (groupId: string, value: string) => void;
  onYearChange?: (from: number, to: number) => void;
  onClearAll: () => void;
  totalCount: number;
  className?: string;
}

export function FilterSidebar({
  groups,
  selected,
  yearRange,
  onToggleOption,
  onYearChange,
  onClearAll,
  totalCount,
  className = '',
}: FilterSidebarProps) {
  const baseId = useId();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const group of groups) {
      initial[group.id] = group.defaultOpen ?? true;
    }
    return initial;
  });

  const activeFilterCount = Object.values(selected).reduce(
    (sum, list) => sum + list.length,
    0,
  ) + (yearRange && (yearRange.from !== undefined || yearRange.to !== undefined) ? 1 : 0);

  const toggleGroup = (groupId: string) => {
    setOpenGroups((prev) => ({
      ...prev,
      [groupId]: !(prev[groupId] ?? true),
    }));
  };

  const yearFromId = `${baseId}-year-from`;
  const yearToId = `${baseId}-year-to`;
  const mobileDrawerId = `${baseId}-mobile-filters`;

  const renderFiltersBody = () => (
    <div className="divide-y divide-border rounded-card border border-border bg-page shadow-ambient">
      <div className="flex items-center justify-between gap-2 bg-surface px-4 py-3.5">
        <div>
          <h2 className="text-sm font-bold text-ink">Filters</h2>
          <p className="text-xs text-muted">
            {totalCount} {totalCount === 1 ? 'match' : 'matches'}
            {activeFilterCount > 0 ? ` · ${activeFilterCount} active` : ''}
          </p>
        </div>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-full px-2.5 text-xs font-bold text-ink underline decoration-lime decoration-2 underline-offset-4 hover:text-olive"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear all</span>
          </button>
        )}
      </div>

      {yearRange && onYearChange && (
        <div className="px-4 py-4">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-ink">
              Publication Year
            </p>
            <span className="text-xs font-bold text-ink">
              {yearRange.from ?? yearRange.min} – {yearRange.to ?? yearRange.max}
            </span>
          </div>
          <input
            aria-label="Minimum publication year"
            type="range"
            min={yearRange.min}
            max={yearRange.max}
            value={yearRange.from ?? yearRange.min}
            onChange={(e) => {
              const val = Number.parseInt(e.target.value, 10);
              if (Number.isFinite(val)) {
                onYearChange(val, yearRange.to ?? yearRange.max);
              }
            }}
            className="lime-slider mb-3 w-full"
          />
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label
                htmlFor={yearFromId}
                className="mb-1 block text-xs font-medium text-muted"
              >
                From
              </label>
              <input
                id={yearFromId}
                type="number"
                min={yearRange.min}
                max={yearRange.max}
                value={yearRange.from ?? yearRange.min}
                onChange={(e) => {
                  const val = Number.parseInt(e.target.value, 10);
                  if (Number.isFinite(val)) {
                    onYearChange(val, yearRange.to ?? yearRange.max);
                  }
                }}
                className="min-h-[40px] w-full rounded-full border border-border bg-page px-3 text-sm text-ink focus:border-ink"
              />
            </div>
            <div>
              <label
                htmlFor={yearToId}
                className="mb-1 block text-xs font-medium text-muted"
              >
                To
              </label>
              <input
                id={yearToId}
                type="number"
                min={yearRange.min}
                max={yearRange.max}
                value={yearRange.to ?? yearRange.max}
                onChange={(e) => {
                  const val = Number.parseInt(e.target.value, 10);
                  if (Number.isFinite(val)) {
                    onYearChange(yearRange.from ?? yearRange.min, val);
                  }
                }}
                className="min-h-[40px] w-full rounded-full border border-border bg-page px-3 text-sm text-ink focus:border-ink"
              />
            </div>
          </div>
        </div>
      )}

      {groups.map((group) => {
        const isOpen = openGroups[group.id] ?? true;
        const triggerId = `${baseId}-grp-btn-${group.id}`;
        const panelId = `${baseId}-grp-panel-${group.id}`;
        const groupSelected = selected[group.id] ?? [];

        return (
          <div key={group.id}>
            <h3 className="m-0">
              <button
                id={triggerId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggleGroup(group.id)}
                className="flex min-h-[44px] w-full items-center justify-between gap-2 px-4 py-2.5 text-left text-xs font-bold uppercase tracking-wider text-ink hover:bg-surface/70"
              >
                <span>
                  {group.label}
                  {groupSelected.length > 0 && (
                    <span className="ml-1.5 rounded-full bg-lime px-2 py-0.5 text-[11px] font-bold text-ink">
                      {groupSelected.length}
                    </span>
                  )}
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-muted transition-transform ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
            </h3>

            <div
              id={panelId}
              aria-labelledby={triggerId}
              hidden={!isOpen}
              className="px-4 pb-3 pt-1"
            >
              <div className="space-y-1">
                {group.options.map((option) => {
                  const checked = groupSelected.includes(option.value);
                  return (
                    <label
                      key={option.value}
                      className="flex min-h-[40px] cursor-pointer items-center justify-between gap-2 rounded-editorial px-1.5 py-1 text-sm text-ink hover:bg-surface"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => onToggleOption(group.id, option.value)}
                          className="h-4 w-4 shrink-0 rounded accent-ink"
                        />
                        <span className="truncate">{option.label}</span>
                      </span>
                      {typeof option.count === 'number' && (
                        <span className="shrink-0 text-xs text-muted">
                          {option.count}
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <aside aria-label="Catalog filters" className={`min-w-0 ${className}`}>
      <div className="mb-3 lg:hidden">
        <button
          type="button"
          aria-expanded={mobileOpen}
          aria-controls={mobileDrawerId}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="flex min-h-[44px] w-full items-center justify-between rounded-full border border-border bg-page px-5 py-2 text-sm font-bold text-ink shadow-ambient hover:border-ink"
        >
          <span className="inline-flex items-center gap-2">
            <Filter className="h-4 w-4 text-olive" aria-hidden="true" />
            <span>
              Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
            </span>
          </span>
          <ChevronDown
            className={`h-4 w-4 text-muted transition-transform ${
              mobileOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>
      </div>

      <div
        id={mobileDrawerId}
        className={`${mobileOpen ? 'block' : 'hidden'} lg:block`}
      >
        {renderFiltersBody()}
      </div>
    </aside>
  );
}

export default FilterSidebar;
