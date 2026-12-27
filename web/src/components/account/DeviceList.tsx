import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Account, SessionSummary } from '@xilvoraink/contracts';
import { recheckSessionAfter } from '../../account/session';
import { apiGet, apiSend, describeError } from '../../api/client';
import { formatMoment } from '../../utils/dates';
import { FormError, SECONDARY_BUTTON } from './fields';

const BROWSERS: [RegExp, string][] = [
  [/Edg\//, 'Edge'],
  [/OPR\//, 'Opera'],
  [/Firefox\//, 'Firefox'],
  [/Chrome\//, 'Chrome'],
  [/Safari\//, 'Safari'],
];
const SYSTEMS: [RegExp, string][] = [
  [/iPhone|iPad/, 'iPhone or iPad'],
  [/Android/, 'Android'],
  [/Windows/, 'Windows'],
  [/Mac OS X/, 'Mac'],
  [/Linux/, 'Linux'],
];

function describeDevice(userAgent: string): string {
  const find = (names: [RegExp, string][]) => names.find(([pattern]) => pattern.test(userAgent))?.[1];
  const parts = [find(BROWSERS), find(SYSTEMS)].filter(Boolean);
  return parts.length > 0 ? parts.join(' on ') : 'Unknown device';
}

export function DeviceList({ account }: { account: Account }) {
  const queryClient = useQueryClient();
  const queryKey = ['me', account.id, 'sessions'];
  const { data: sessions = [], error } = useQuery({
    queryKey,
    queryFn: async ({ signal }) =>
      (await apiGet<SessionSummary[]>('/me/sessions', undefined, signal)).data,
    staleTime: 0,
  });
  const end = useMutation({
    mutationFn: (path: string) => apiSend('DELETE', path),
    onError: (failure) => recheckSessionAfter(queryClient, failure),
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });
  const failure = end.error ?? error;

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-bold text-ink">Signed-in devices</h3>
      <FormError message={failure ? describeError(failure) : undefined} />
      <ul className="divide-y divide-border">
        {sessions.map((session) => (
          <li key={session.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
            <div>
              <p className="font-medium text-ink">
                {describeDevice(session.userAgent)}
                {session.current && ' (this device)'}
              </p>
              <p className="text-xs text-muted">Last used {formatMoment(session.lastSeenAt)}</p>
            </div>
            {!session.current && (
              <button
                type="button"
                disabled={end.isPending}
                onClick={() => end.mutate(`/me/sessions/${session.id}`)}
                className="text-xs font-semibold text-ink underline underline-offset-4"
              >
                Sign out
              </button>
            )}
          </li>
        ))}
      </ul>
      {sessions.length > 1 && (
        <button type="button" disabled={end.isPending} className={SECONDARY_BUTTON} onClick={() => end.mutate('/me/sessions')}>
          Sign out all other devices
        </button>
      )}
    </div>
  );
}
