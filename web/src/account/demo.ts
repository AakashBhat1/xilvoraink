import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { DemoRole, SignInResult } from '@xilvoraink/contracts';
import { useLocation, useNavigate } from 'react-router-dom';
import { apiSend, describeError } from '../api/client';
import { useToast } from '../context/ToastContext';
import { readReturnPath } from './returnPath';
import { applyAccount } from './session';

const SIGN_IN_PAGES = new Set(['/login', '/register', '/sign-in']);

/** Signs in without a password. Works only on a demo server. */
export function useDemoSignIn() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const { showToast } = useToast();
  return useMutation({
    mutationFn: (role: DemoRole) => apiSend<SignInResult>('POST', '/auth/demo', { role }),
    onSuccess: (result, role) => {
      if (result.status !== 'signed_in') return;
      applyAccount(queryClient, result.account);
      showToast({
        title: role === 'staff' ? 'You are now demo staff' : 'You are now a demo customer',
        variant: 'success',
      });
      if (SIGN_IN_PAGES.has(pathname)) {
        const next = readReturnPath(search);
        void navigate(role === 'staff' && next === '/account' ? '/staff/inbox' : next, { replace: true });
      } else if (role === 'staff') {
        void navigate('/staff/inbox');
      } else if (pathname.startsWith('/staff')) {
        void navigate('/account');
      }
    },
    onError: (error) =>
      showToast({ title: 'The demo could not start', message: describeError(error), variant: 'error' }),
  });
}
