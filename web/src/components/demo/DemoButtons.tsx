import type { DemoRole } from '@xilvoraink/contracts';
import { useDemoSignIn } from '../../account/demo';
import { useAccount } from '../../account/session';

const LABELS: Record<DemoRole, string> = { customer: 'Try as customer', staff: 'Try as staff' };

/** One button for each side of the site the visitor is not on yet. */
export function DemoButtons({ className }: { className: string }) {
  const { account } = useAccount();
  const signIn = useDemoSignIn();
  const now: DemoRole | null = account ? (account.staffAccess ? 'staff' : 'customer') : null;
  return (['customer', 'staff'] as const)
    .filter((role) => role !== now)
    .map((role) => (
      <button
        key={role}
        type="button"
        disabled={signIn.isPending}
        onClick={() => signIn.mutate(role)}
        className={className}
      >
        {LABELS[role]}
      </button>
    ));
}
