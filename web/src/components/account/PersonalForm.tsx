import { Fragment, type ReactNode } from 'react';
import { usePublishingStore } from '../../store/usePublishingStore';

/** Empties the form inside when personal data is cleared, also from another tab. */
export function PersonalForm({ children }: { children: ReactNode }) {
  const personalDataId = usePublishingStore((s) => s.personalDataId);
  return <Fragment key={personalDataId}>{children}</Fragment>;
}
