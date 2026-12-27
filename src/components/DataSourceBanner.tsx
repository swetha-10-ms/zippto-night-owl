import React from 'react';
import { Upload } from 'lucide-react';
import type { DataSourceInfo } from '../types/analytics';
import { formatNumber } from '../utils/formatters';

interface DataSourceBannerProps {
  sourceInfo: DataSourceInfo;
  onOpenImport: () => void;
}

export const DataSourceBanner: React.FC<DataSourceBannerProps> = ({
  sourceInfo,
  onOpenImport,
}) => {
  if (sourceInfo.mode === 'uploaded') {
    return (
      <div className="mb-5 px-4 py-2.5 rounded-lg editorial-card flex flex-wrap items-center justify-between gap-3 text-[12.5px]">
        <div className="text-ink-secondary">
          <span className="text-gain font-semibold">Live uploaded dataset</span>
          <span className="mx-2 text-line-strong">·</span>
          <span className="font-mono text-ink">{sourceInfo.fileName}</span>
          <span className="mx-2 text-line-strong">·</span>
          <span className="font-mono tabular-nums">
            {formatNumber(sourceInfo.rowCount ?? 0)} rows parsed
          </span>
          {sourceInfo.loadedAt && (
            <>
              <span className="mx-2 text-line-strong">·</span>
              <span>Loaded at {sourceInfo.loadedAt}</span>
            </>
          )}
        </div>
        <button
          type="button"
          onClick={onOpenImport}
          className="text-[12px] font-semibold text-accent hover:underline whitespace-nowrap shrink-0 cursor-pointer"
        >
          Replace CSV
        </button>
      </div>
    );
  }

  return (
    <div className="mb-5 px-4 py-2.5 rounded-lg editorial-card flex flex-wrap items-center justify-between gap-3 text-[12.5px]">
      <div className="text-ink-secondary leading-snug">
        <span className="text-ink font-semibold">Headline KPIs verified from README.md</span>
        <span className="mx-2 text-line-strong">·</span>
        <span>
          City/hour/week splits are reconciled illustrative breakdowns (<span className="font-mono text-ink">orders_clean.csv.gz</span> and raw <span className="font-mono text-ink">orders.csv</span> were not attached)
        </span>
      </div>
      <button
        type="button"
        onClick={onOpenImport}
        className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-accent hover:underline whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Upload className="w-3.5 h-3.5" />
        Load orders_clean.csv
      </button>
    </div>
  );
};
