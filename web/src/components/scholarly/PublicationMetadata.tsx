import { useId } from 'react';
import type { ReactNode } from 'react';

export interface PublicationMetadataRow {
  label: string;
  value: ReactNode;
}

export interface PublicationMetadataProps {
  rows: PublicationMetadataRow[];
  caption: string;
}

export function PublicationMetadata({
  rows,
  caption,
}: PublicationMetadataProps) {
  const captionId = useId();

  if (rows.length === 0) {
    return null;
  }

  return (
    <div
      tabIndex={0}
      role="region"
      aria-labelledby={captionId}
      className="scholarly-table-container rounded-card border border-border bg-page focus-visible:outline-2 focus-visible:outline-primary"
    >
      <table className="w-full text-left text-sm">
        <caption
          id={captionId}
          className="border-b border-border bg-surface px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-navy"
        >
          {caption}
        </caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Metadata Field</th>
            <th scope="col">Value</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row) => (
            <tr key={row.label} className="align-top transition-colors hover:bg-surface/60">
              <th
                scope="row"
                className="w-48 bg-surface/50 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted sm:w-56"
              >
                {row.label}
              </th>
              <td
                data-label={row.label}
                className="px-4 py-3 text-sm text-ink break-words"
              >
                {row.value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default PublicationMetadata;
