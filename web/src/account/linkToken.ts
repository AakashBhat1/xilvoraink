import { accountTokenSchema } from '@xilvoraink/contracts';
import { useEffect, useState } from 'react';

/**
 * Reads the token from an emailed link once, then removes it from the address bar so it does not
 * stay in the browser history. It comes after `#`, which is never sent to a server.
 */
export function useLinkToken(): string | null {
  const [token] = useState(() => {
    const value = new URLSearchParams(window.location.hash.slice(1)).get('token');
    return accountTokenSchema.safeParse(value).success ? value : null;
  });
  useEffect(() => {
    if (window.location.hash) {
      window.history.replaceState(window.history.state, '', window.location.pathname);
    }
  }, []);
  return token;
}
