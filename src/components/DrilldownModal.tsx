import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import type { DrilldownPayload } from '../types/analytics';

interface DrilldownModalProps {
  payload: DrilldownPayload | null;
  onClose: () => void;
}

const TONE_CLASS: Record<NonNullable<DrilldownPayload['rows'][number]['tone']>, string> = {
  gain: 'text-gain',
  loss: 'text-loss',
  warn: 'text-accent',
  neutral: 'text-ink',
};

export const DrilldownModal: React.FC<DrilldownModalProps> = ({ payload, onClose }) => {
  useEffect(() => {
    if (!payload) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [payload, onClose]);

  if (!payload) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-end bg-black/50 backdrop-blur-[2px] modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="drilldown-title"
    >
      <div
        className="w-full max-w-md h-full bg-sidebar border-l border-line p-6 flex flex-col justify-between overflow-y-auto drawer-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-line">
            <div>
              <div className="text-[11.5px] font-medium text-accent capitalize">
                {payload.type} detail
              </div>
              <h2 id="drilldown-title" className="text-[21px] font-semibold text-ink mt-0.5">
                {payload.title}
              </h2>
              <p className="text-[13px] text-ink-secondary mt-1">{payload.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close detail panel"
              className="p-2 rounded-lg text-ink-secondary hover:text-ink hover:bg-hover transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <dl className="divide-y divide-line/80 mt-2">
            {payload.rows.map((item) => (
              <div key={item.label} className="flex items-center justify-between gap-4 py-3">
                <dt className="text-[13px] text-ink-secondary">{item.label}</dt>
                <dd
                  className={`font-mono text-[14px] font-medium tabular-nums ${
                    TONE_CLASS[item.tone ?? 'neutral']
                  }`}
                >
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>

          {payload.note && (
            <div className="mt-5 p-4 rounded-lg bg-surface border border-line text-[12.5px] text-ink-secondary leading-relaxed">
              <div className="text-[11.5px] font-semibold text-ink mb-1">Recommended Action</div>
              {payload.note}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full py-2.5 px-4 rounded-lg bg-elevated hover:bg-hover border border-line text-[13px] font-medium text-ink transition-colors cursor-pointer"
        >
          Close panel
        </button>
      </div>
    </div>
  );
};
