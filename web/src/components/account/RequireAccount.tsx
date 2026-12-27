import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { sessionQuery, useAccount } from '../../account/session';
import { signInPathFor } from '../../account/returnPath';
import { useQueryClient } from '@tanstack/react-query';
import { ErrorState } from '../common/ErrorState';
import { LoadingSkeleton } from '../common/LoadingSkeleton';

interface RequireAccountProps {
  children: ReactNode;
  /** Also needs a staff role and two-factor sign-in. The server checks the same for its data. */
  staff?: boolean;
}

/** Shows a page only to people who are signed in; others sign in first and come back. */
export function RequireAccount({ children, staff = false }: RequireAccountProps) {
  const { status, account } = useAccount();
  const { pathname, search } = useLocation();
  const queryClient = useQueryClient();

  if (status === 'loading') return <LoadingSkeleton variant="page" />;
  if (status === 'unavailable') {
    return (
      <ErrorState
        title="We could not check your sign-in"
        message="Check your connection and try again."
        onRetry={() => void queryClient.resetQueries({ queryKey: sessionQuery.queryKey })}
      />
    );
  }
  if (!account) return <Navigate to={signInPathFor(`${pathname}${search}`)} replace />;
  if (staff && !account.staffAccess) {
    const isStaff = account.roles.some((role) => role === 'editor' || role === 'admin');
    return (
      <ErrorState
        title={isStaff ? 'Two-factor sign-in is needed' : 'This page is for staff'}
        message={
          isStaff
            ? 'Turn on two-factor sign-in in your account to open the staff area.'
            : 'Your account does not have access to the staff area.'
        }
        homeTo={isStaff ? '/account' : '/'}
      />
    );
  }
  return children;
}
