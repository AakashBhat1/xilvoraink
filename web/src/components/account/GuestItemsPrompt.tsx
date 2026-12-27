import { describeError } from '../../api/client';
import { useGuestItems } from '../../account/reader';
import { useAccount } from '../../account/session';
import { FormError, PRIMARY_BUTTON, SECONDARY_BUTTON } from './fields';

/** Asks before adding what was saved while signed out: on a shared computer it may not be yours. */
export function GuestItemsPrompt() {
  const { account } = useAccount();
  const { savedCount, viewedCount, add, discard } = useGuestItems();
  if (!account || savedCount + viewedCount === 0) return null;
  const parts = [
    ...(savedCount ? [`${savedCount} saved ${savedCount === 1 ? 'item' : 'items'}`] : []),
    ...(viewedCount ? [`${viewedCount} recently viewed`] : []),
  ];
  return (
    <section
      aria-labelledby="guest-items-heading"
      className="space-y-4 rounded-card border border-border bg-surface p-6"
    >
      <div>
        <h2 id="guest-items-heading" className="text-lg font-bold text-ink">
          Add items saved in this browser?
        </h2>
        <p className="mt-1 text-sm text-charcoal">
          Before you signed in, this browser kept {parts.join(' and ')}. If you share this computer,
          they may belong to someone else.
        </p>
      </div>
      <FormError message={add.isError ? describeError(add.error) : undefined} />
      <div className="flex flex-wrap gap-3">
        <button type="button" className={PRIMARY_BUTTON} disabled={add.isPending} onClick={() => add.mutate()}>
          Add to my account
        </button>
        <button type="button" className={SECONDARY_BUTTON} disabled={add.isPending} onClick={discard}>
          Remove them
        </button>
      </div>
    </section>
  );
}
