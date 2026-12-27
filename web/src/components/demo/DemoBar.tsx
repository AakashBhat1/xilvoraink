import { useAccount } from '../../account/session';
import { DemoButtons } from './DemoButtons';

/** On every page of a demo server, so nobody takes it for the real shop. */
export function DemoBar() {
  const { demo } = useAccount();
  if (!demo) return null;
  return (
    <aside aria-label="Demo website" className="border-b border-ink bg-lime py-2 text-ink">
      <div className="mx-auto flex max-w-container flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 sm:px-6 lg:px-8">
        <p className="min-w-0 text-xs">
          <strong>This is a demo.</strong> Orders are not real, no emails are sent, and everything is
          deleted every night. Other visitors can read what you type, so do not enter real personal
          details.
        </p>
        <div className="flex flex-wrap gap-2">
          <DemoButtons className="inline-flex min-h-[34px] items-center rounded-full bg-ink px-4 text-xs font-bold text-page hover:bg-charcoal disabled:opacity-60" />
        </div>
      </div>
    </aside>
  );
}
