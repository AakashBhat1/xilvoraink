import { Settings } from 'lucide-react';
import { usePublishingStore } from '../../store/usePublishingStore';

export function ReadingSettings() {
  const readingPrefs = usePublishingStore((s) => s.readingPrefs);
  const setTextSize = usePublishingStore((s) => s.setTextSize);
  const toggleDyslexiaFriendly = usePublishingStore((s) => s.toggleDyslexiaFriendly);

  return (
    <section
      aria-labelledby="account-prefs-heading"
      className="rounded-card border border-border bg-surface p-6"
    >
      <h2
        id="account-prefs-heading"
        className="flex items-center gap-2 text-lg font-bold text-ink"
      >
        <Settings className="h-5 w-5" aria-hidden="true" />
        <span>Reading Accessibility Settings</span>
      </h2>

      <div className="mt-4 space-y-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            Article Text Size
          </p>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={() => setTextSize('standard')}
              className={`min-h-[40px] flex-1 rounded-full px-4 text-xs font-semibold transition-colors ${
                readingPrefs.textSize === 'standard'
                  ? 'bg-lime text-ink'
                  : 'border border-border bg-page text-charcoal'
              }`}
            >
              A Standard
            </button>
            <button
              type="button"
              onClick={() => setTextSize('large')}
              className={`min-h-[40px] flex-1 rounded-full px-4 text-xs font-semibold transition-colors ${
                readingPrefs.textSize === 'large'
                  ? 'bg-lime text-ink'
                  : 'border border-border bg-page text-charcoal'
              }`}
            >
              A+ Large Serif
            </button>
          </div>
        </div>

        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-card border border-border bg-page p-4">
          <div>
            <span className="block text-sm font-semibold text-ink">
              Dyslexia-Friendly Typography
            </span>
            <span className="block text-xs text-muted">
              Switches reading prose to open sans-serif letter spacing.
            </span>
          </div>
          <input
            type="checkbox"
            checked={readingPrefs.dyslexiaFriendly}
            onChange={toggleDyslexiaFriendly}
            className="h-5 w-5 accent-[#050505]"
          />
        </label>
      </div>
    </section>
  );
}
