import { useId } from 'react';
import type { SortOption } from '../../types/search';

export interface SortDropdownProps {
  value: SortOption;
  options?: { value: SortOption; label: string }[];
  onChange: (next: SortOption) => void;
  id?: string;
  className?: string;
}

const DEFAULT_SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'title-asc', label: 'Title A–Z' },
  { value: 'title-desc', label: 'Title Z–A' },
  { value: 'most-cited', label: 'Most Cited (Demo)' },
];

export function SortDropdown({
  value,
  options = DEFAULT_SORT_OPTIONS,
  onChange,
  id,
  className = '',
}: SortDropdownProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <label
        htmlFor={selectId}
        className="shrink-0 text-sm font-medium text-muted"
      >
        Sort:
      </label>
      <select
        id={selectId}
        value={value}
        onChange={(e) => onChange(e.target.value as SortOption)}
        className="min-h-[40px] cursor-pointer rounded-full border border-border bg-page px-4 text-sm font-medium text-ink focus:border-ink"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default SortDropdown;
