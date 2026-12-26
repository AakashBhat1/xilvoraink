import { Plus, Trash2 } from 'lucide-react';
import type { TechnicalTrackItem } from '@xilvoraink/contracts';

export interface TechnicalTrackBuilderProps {
  tracks: TechnicalTrackItem[];
  onChange: (next: TechnicalTrackItem[]) => void;
  errorMessage?: string;
}

export function TechnicalTrackBuilder({
  tracks,
  onChange,
  errorMessage,
}: TechnicalTrackBuilderProps) {
  const addTrack = () => {
    onChange([
      ...tracks,
      {
        id: `trk-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        trackTitle: `Track ${tracks.length + 1}: `,
        description: '',
        researchAreas: '',
        trackChair: '',
      },
    ]);
  };

  const updateTrack = (idx: number, patch: Partial<TechnicalTrackItem>) => {
    onChange(tracks.map((t, i) => (i === idx ? { ...t, ...patch } : t)));
  };

  const removeTrack = (idx: number) => {
    if (tracks.length <= 1) return;
    onChange(tracks.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-ink">
            Conference Technical Tracks ({tracks.length})
          </h3>
          <p className="text-xs text-muted">
            Define technical tracks, sub-topics, and Track Chairs included in the Call for Papers.
          </p>
        </div>
        <button
          type="button"
          onClick={addTrack}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-lime px-4 py-1.5 text-xs font-bold text-ink hover:bg-lime-hover"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Track</span>
        </button>
      </div>

      {errorMessage && (
        <p role="alert" className="rounded-card border border-error/40 bg-error/5 px-4 py-2 text-xs font-semibold text-error">
          {errorMessage}
        </p>
      )}

      <div className="space-y-4">
        {tracks.map((track, idx) => (
          <div
            key={track.id}
            className="rounded-card border border-border bg-page p-5 shadow-ambient"
          >
            <div className="mb-3 flex items-center justify-between border-b border-border pb-2.5">
              <span className="text-sm font-bold text-ink">
                Track #{idx + 1}
              </span>
              {tracks.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeTrack(idx)}
                  aria-label={`Remove track ${idx + 1}`}
                  className="rounded-full border border-border p-1.5 text-error hover:border-error"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-charcoal">
                  Track Title *
                </label>
                <input
                  type="text"
                  value={track.trackTitle}
                  onChange={(e) =>
                    updateTrack(idx, { trackTitle: e.target.value })
                  }
                  placeholder="e.g., Track 1: Distributed Consensus & Edge Autonomy"
                  className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-charcoal">
                  Research Areas / Keywords *
                </label>
                <input
                  type="text"
                  value={track.researchAreas}
                  onChange={(e) =>
                    updateTrack(idx, { researchAreas: e.target.value })
                  }
                  placeholder="e.g., TLA+, Real-Time Scheduling, BFT"
                  className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-charcoal">
                  Track Chair *
                </label>
                <input
                  type="text"
                  value={track.trackChair}
                  onChange={(e) =>
                    updateTrack(idx, { trackChair: e.target.value })
                  }
                  placeholder="e.g., Prof. Henrik Lindstrom"
                  className="min-h-[42px] w-full rounded-full border border-border bg-page px-4 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-charcoal">
                  Track Scope Description *
                </label>
                <textarea
                  rows={2}
                  value={track.description}
                  onChange={(e) =>
                    updateTrack(idx, { description: e.target.value })
                  }
                  className="w-full rounded-card border border-border bg-page p-3 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
