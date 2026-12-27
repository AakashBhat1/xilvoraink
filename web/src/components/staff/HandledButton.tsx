import { Check, RotateCcw } from 'lucide-react';
import { useStaffChange } from '../../staff/inbox';
import { SECONDARY_BUTTON } from '../account/fields';

/** Marks something as dealt with, or puts it back among the open ones. */
export function HandledButton({ path, label, handled }: { path: string; label: string; handled: boolean }) {
  const change = useStaffChange();
  const Icon = handled ? RotateCcw : Check;
  return (
    <button
      type="button"
      disabled={change.isPending}
      aria-label={handled ? `Reopen ${label}` : `Mark ${label} as handled`}
      onClick={() =>
        change.mutate({
          method: 'PUT',
          path: `${path}/handled`,
          body: { handled: !handled },
          done: handled ? `${label} is open again` : `${label} is handled`,
        })
      }
      className={SECONDARY_BUTTON}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      <span>{handled ? 'Reopen' : 'Mark as handled'}</span>
    </button>
  );
}
