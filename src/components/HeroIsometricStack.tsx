import React from 'react';
import { Moon, TrendingDown, TrendingUp } from 'lucide-react';
import { formatINRSigned, formatPct } from '../utils/formatters';

interface HeroIsometricStackProps {
  nightCmPerOrder: number;
  dayCmPerOrder: number;
  nightSharePct: number;
  liftPct: number;
}

/**
 * Pure CSS 3D floating ledger planes visualizing night vs day margin tension
 * without WebGL or Three.js dependencies. Separates softly on hover.
 */
export const HeroIsometricStack: React.FC<HeroIsometricStackProps> = ({
  nightCmPerOrder,
  dayCmPerOrder,
  nightSharePct,
  liftPct,
}) => {
  return (
    <div className="iso-stage w-full flex items-center justify-center py-2 select-none" aria-hidden="true">
      <div className="iso-stack max-w-[300px]">
        {/* Back plane — Daytime profitability */}
        <div className="iso-plane iso-plane-back px-4 py-3 flex items-center justify-between gap-3">
          <div>
            <div className="text-[10px] font-medium text-ink-muted tracking-wide">
              Day Window · 04–24 IST
            </div>
            <div className="font-mono text-[16px] font-semibold text-gain mt-0.5 tabular-nums">
              {formatINRSigned(dayCmPerOrder)}
            </div>
          </div>
          <div className="w-7 h-7 rounded-lg bg-gain-soft border border-gain-border flex items-center justify-center shrink-0">
            <TrendingUp className="w-3.5 h-3.5 text-gain" />
          </div>
        </div>

        {/* Middle plane — Night Owl demand share & experiment lift */}
        <div className="iso-plane iso-plane-mid px-4 py-3 flex items-center justify-between gap-3">
          <div>
            <div className="text-[10px] font-medium text-ink-muted tracking-wide">
              Night Share · Free Deliv. Lift
            </div>
            <div className="flex items-baseline gap-2 mt-0.5 font-mono tabular-nums">
              <span className="text-[15px] font-semibold text-accent">
                {formatPct(nightSharePct, 1)}
              </span>
              <span className="text-[11px] text-ink-secondary">
                +{liftPct.toFixed(1)}% vol
              </span>
            </div>
          </div>
          <div className="w-7 h-7 rounded-lg bg-accent-soft border border-accent-border flex items-center justify-center shrink-0">
            <Moon className="w-3.5 h-3.5 text-accent" />
          </div>
        </div>

        {/* Front plane — Night Owl contribution loss */}
        <div className="iso-plane iso-plane-front px-4 py-3.5 flex items-center justify-between gap-3 border-loss-border">
          <div>
            <div className="text-[10px] font-semibold text-loss tracking-wide">
              Night Window · 00–04 IST
            </div>
            <div className="font-mono text-[19px] font-semibold text-loss mt-0.5 tabular-nums">
              {formatINRSigned(nightCmPerOrder)}
              <span className="text-[10px] font-sans font-normal text-ink-muted ml-1">
                / order
              </span>
            </div>
          </div>
          <div className="w-8 h-8 rounded-lg bg-loss-soft border border-loss-border flex items-center justify-center shrink-0">
            <TrendingDown className="w-4 h-4 text-loss" />
          </div>
        </div>
      </div>
    </div>
  );
};
