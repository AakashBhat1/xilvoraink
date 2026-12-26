import { ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLibrary } from '../../context/LibraryContext';
import { Modal } from '../common/Modal';

export interface CookieConsentProps {
  externalOpen?: boolean;
  onExternalClose?: () => void;
}

export function CookieConsent({
  externalOpen = false,
  onExternalClose,
}: CookieConsentProps) {
  const { cookiePreferences, updateCookiePreferences } = useLibrary();

  const [modalOpen, setModalOpen] = useState(false);
  const [analyticsDemo, setAnalyticsDemo] = useState(
    cookiePreferences?.analyticsDemo ?? false,
  );
  const [personalizationDemo, setPersonalizationDemo] = useState(
    cookiePreferences?.personalizationDemo ?? false,
  );

  const analyticsId = useId();
  const personalizationId = useId();

  useEffect(() => {
    if (externalOpen) {
      setAnalyticsDemo(cookiePreferences?.analyticsDemo ?? false);
      setPersonalizationDemo(cookiePreferences?.personalizationDemo ?? false);
      setModalOpen(true);
    }
  }, [externalOpen, cookiePreferences]);

  const closePreferencesModal = () => {
    setModalOpen(false);
    onExternalClose?.();
  };

  const handleAcceptAll = () => {
    updateCookiePreferences({
      essential: true,
      analyticsDemo: true,
      personalizationDemo: true,
    });
    closePreferencesModal();
  };

  const handleEssentialOnly = () => {
    updateCookiePreferences({
      essential: true,
      analyticsDemo: false,
      personalizationDemo: false,
    });
    closePreferencesModal();
  };

  const handleSaveCustom = () => {
    updateCookiePreferences({
      essential: true,
      analyticsDemo,
      personalizationDemo,
    });
    closePreferencesModal();
  };

  const showBanner = cookiePreferences === null && !modalOpen;

  return (
    <>
      {showBanner && (
        <section
          aria-label="Cookie and local storage notice"
          className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-white shadow-2xl"
        >
          <div className="mx-auto flex max-w-container flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
            <div className="flex items-start gap-3">
              <ShieldCheck
                className="mt-0.5 h-5 w-5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <div className="min-w-0 text-sm text-ink">
                <p className="font-semibold text-navy">
                  Local Storage & Demonstration Cookie Preferences
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted sm:text-sm">
                  Xilvora Ink stores saved articles, reading history, and demo
                  cart state strictly in your browser&apos;s LocalStorage with
                  zero external tracking servers. Read our{' '}
                  <Link
                    to="/policies/cookies"
                    className="font-bold text-ink underline decoration-lime decoration-2 underline-offset-2"
                  >
                    Cookie Policy
                  </Link>
                  .
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setAnalyticsDemo(false);
                  setPersonalizationDemo(false);
                  setModalOpen(true);
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-border bg-surface px-4 text-sm font-medium text-ink hover:border-ink"
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                <span>Preferences</span>
              </button>
              <button
                type="button"
                onClick={handleEssentialOnly}
                className="inline-flex min-h-[40px] items-center rounded-full border border-ink bg-page px-4 text-sm font-bold text-ink hover:bg-surface"
              >
                Essential Only
              </button>
              <button
                type="button"
                onClick={handleAcceptAll}
                className="inline-flex min-h-[40px] items-center rounded-full bg-lime px-5 text-sm font-bold text-ink hover:bg-lime-hover"
              >
                Accept All
              </button>
            </div>
          </div>
        </section>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={closePreferencesModal}
        title="Privacy & Storage Preferences (Demo)"
        subtitle="Manage client-side LocalStorage categories used in this frontend demonstration."
        size="md"
      >
        <div className="space-y-4">
          <div className="rounded-card border border-border bg-surface p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-navy">
                  Essential Platform Storage
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Required for saved reading list items, demonstration cart
                  state, and consent persistence in LocalStorage.
                </p>
              </div>
              <span className="shrink-0 rounded-editorial bg-lightBlue px-2.5 py-1 text-xs font-bold text-primary">
                Always Active
              </span>
            </div>
          </div>

          <label
            htmlFor={analyticsId}
            className="flex cursor-pointer items-start justify-between gap-4 rounded-card border border-border bg-white p-4 hover:border-primary/60"
          >
            <div>
              <span className="block text-sm font-bold text-navy">
                Analytics (Demo)
              </span>
              <span className="mt-1 block text-xs leading-relaxed text-muted">
                Simulates local readership telemetry preferences without sending
                any data to external servers.
              </span>
            </div>
            <input
              id={analyticsId}
              type="checkbox"
              checked={analyticsDemo}
              onChange={(e) => setAnalyticsDemo(e.target.checked)}
              className="mt-1 h-5 w-5 shrink-0 accent-primary"
            />
          </label>

          <label
            htmlFor={personalizationId}
            className="flex cursor-pointer items-start justify-between gap-4 rounded-card border border-border bg-white p-4 hover:border-primary/60"
          >
            <div>
              <span className="block text-sm font-bold text-navy">
                Personalization (Demo)
              </span>
              <span className="mt-1 block text-xs leading-relaxed text-muted">
                Remembers recent search queries and recently viewed scholarly
                records locally in your browser.
              </span>
            </div>
            <input
              id={personalizationId}
              type="checkbox"
              checked={personalizationDemo}
              onChange={(e) => setPersonalizationDemo(e.target.checked)}
              className="mt-1 h-5 w-5 shrink-0 accent-primary"
            />
          </label>

          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-border pt-4">
            <button
              type="button"
              onClick={handleEssentialOnly}
              className="inline-flex min-h-[44px] items-center rounded-editorial border border-border bg-white px-4 text-sm font-semibold text-ink hover:border-primary"
            >
              Essential Only
            </button>
            <button
              type="button"
              onClick={handleSaveCustom}
              className="inline-flex min-h-[44px] items-center rounded-editorial bg-primary px-5 text-sm font-semibold text-white hover:bg-secondary"
            >
              Save Preferences
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}

export default CookieConsent;
