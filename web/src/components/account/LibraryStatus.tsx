import { useLibrary } from '../../context/LibraryContext';
import { SECONDARY_BUTTON } from './fields';

/** Shown in place of a saved list that is not known yet, so it never looks empty by mistake. */
export function LibraryStatus() {
  const { status, retry } = useLibrary();
  if (status === 'ready') return null;
  if (status === 'loading') {
    return (
      <p role="status" className="mt-4 rounded-card bg-surface p-4 text-sm text-muted">
        Loading your library…
      </p>
    );
  }
  return (
    <div role="alert" className="mt-4 space-y-3 rounded-card bg-surface p-4 text-sm text-ink">
      <p>We could not load your library. Nothing in it was changed.</p>
      <button type="button" onClick={retry} className={SECONDARY_BUTTON}>
        Try again
      </button>
    </div>
  );
}
