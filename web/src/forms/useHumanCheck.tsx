import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { useAccount } from '../account/session';
import { loadTurnstile } from './turnstile';

export interface HumanCheck {
  /** Sent with the form. Absent while Turnstile is turned off or still running. */
  token: string | undefined;
  /** Why the form cannot be sent yet. */
  problem: string | undefined;
  /** Each token works once, so ask for a new one after every attempt. */
  renew: () => void;
  /** Starts again after a failure, and leaves a check that is still running alone. */
  retry: () => void;
  /** Place this inside the form. Most visitors never see anything. */
  widget: ReactNode;
}

/** Runs Cloudflare Turnstile when the server asks for it, from the moment `active` is true. */
export function useHumanCheck(active: boolean): HumanCheck {
  const { turnstileSiteKey } = useAccount();
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [round, setRound] = useState(0);
  const [token, setToken] = useState<string>();
  const [failed, setFailed] = useState(false);
  const running = active && turnstileSiteKey !== null;

  useEffect(() => {
    if (!running || !container) return undefined;
    let widgetId: string | undefined;
    let ended = false;
    let remove: ((id: string) => void) | undefined;
    loadTurnstile()
      .then((turnstile) => {
        if (ended) return;
        remove = turnstile.remove;
        widgetId = turnstile.render(container, {
          sitekey: turnstileSiteKey,
          appearance: 'interaction-only',
          callback: (value) => {
            setFailed(false);
            setToken(value);
          },
          'expired-callback': () => setToken(undefined),
          'error-callback': () => setFailed(true),
        });
      })
      .catch((error: unknown) => {
        console.warn('The security check could not start', error);
        if (!ended) setFailed(true);
      });
    return () => {
      ended = true;
      if (widgetId !== undefined) remove?.(widgetId);
    };
  }, [running, container, turnstileSiteKey, round]);

  const renew = useCallback(() => {
    setToken(undefined);
    setFailed(false);
    setRound((current) => current + 1);
  }, []);

  const describeProblem = (): string | undefined => {
    if (turnstileSiteKey === null || token) return undefined;
    return failed
      ? 'The security check could not run. Allow challenges.cloudflare.com in your browser, then try again.'
      : 'The security check is still running. Please try again in a moment.';
  };

  return {
    token,
    problem: describeProblem(),
    renew,
    retry: () => {
      if (failed) renew();
    },
    widget: running ? <div ref={setContainer} /> : null,
  };
}
