import React, { useRef, useState } from 'react';
import { RotateCcw, Upload, X } from 'lucide-react';
import { parseOrdersCsv } from '../utils/csvParser';
import type { DataSourceInfo, FactSlice } from '../types/analytics';

interface CsvImportModalProps {
  open: boolean;
  onClose: () => void;
  sourceInfo: DataSourceInfo;
  onLoadFacts: (facts: FactSlice[], info: DataSourceInfo) => void;
  onResetToSnapshot: () => void;
}

export const CsvImportModal: React.FC<CsvImportModalProps> = ({
  open,
  onClose,
  sourceInfo,
  onLoadFacts,
  onResetToSnapshot,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [parsing, setParsing] = useState(false);

  if (!open) return null;

  const handleFile = (file: File) => {
    setError(null);
    setParsing(true);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result || '');
        const parsed = parseOrdersCsv(text);
        onLoadFacts(parsed.facts, {
          mode: 'uploaded',
          label: `Uploaded CSV (${file.name})`,
          fileName: file.name,
          rowCount: parsed.rowCount,
          loadedAt: new Date().toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        });
        onClose();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to parse CSV file.');
      } finally {
        setParsing(false);
      }
    };
    reader.onerror = () => {
      setError('Failed to read the selected file.');
      setParsing(false);
    };
    reader.readAsText(file);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px] modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="csv-import-title"
    >
      <div
        className="w-full max-w-lg bg-surface border border-line-strong rounded-xl p-6 shadow-xl dialog-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-line">
          <div>
            <h2 id="csv-import-title" className="text-[18px] font-semibold text-ink">
              Load row-level orders CSV
            </h2>
            <p className="text-[13px] text-ink-secondary mt-1">
              Drop an exported <span className="font-mono text-ink">orders_clean.csv</span> to recompute every KPI, chart, and table locally in your browser.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close CSV loader"
            className="p-2 rounded-lg text-ink-secondary hover:text-ink hover:bg-hover cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files?.[0];
            if (f) handleFile(f);
          }}
          className="mt-5 border border-dashed border-line-strong rounded-xl p-8 text-center bg-canvas/70"
        >
          <Upload className="w-6 h-6 text-accent mx-auto mb-3" />
          <p className="text-[13.5px] font-medium text-ink">
            {parsing ? 'Parsing CSV records…' : 'Drop CSV file here, or choose from disk'}
          </p>
          <p className="text-[12px] text-ink-muted mt-1.5 leading-relaxed">
            Required: <span className="font-mono text-ink-secondary">city</span>, <span className="font-mono text-ink-secondary">gmv</span>. Optional: <span className="font-mono text-ink-secondary">hour_ist</span>, <span className="font-mono text-ink-secondary">week</span>, <span className="font-mono text-ink-secondary">experiment_group</span>, <span className="font-mono text-ink-secondary">discount</span>, <span className="font-mono text-ink-secondary">delivery_fee</span>, <span className="font-mono text-ink-secondary">rider_cost</span>, <span className="font-mono text-ink-secondary">packaging_cost</span>, <span className="font-mono text-ink-secondary">night_store_cost</span>.
          </p>
          <input
            ref={inputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
          />
          <button
            type="button"
            disabled={parsing}
            onClick={() => inputRef.current?.click()}
            className="mt-4 px-4 py-2 rounded-lg bg-cta hover:bg-cta-hover text-cta-ink text-[13px] font-semibold transition-colors cursor-pointer disabled:opacity-60"
          >
            Select CSV file
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-lg bg-loss-soft border border-loss-border text-[12.5px] text-loss">
            {error}
          </div>
        )}

        <div className="mt-5 pt-4 border-t border-line flex flex-wrap items-center justify-between gap-3 text-[12px] text-ink-muted">
          <span>
            Active source: <span className="text-ink font-medium">{sourceInfo.label}</span>
          </span>
          {sourceInfo.mode === 'uploaded' && (
            <button
              type="button"
              onClick={() => {
                onResetToSnapshot();
                onClose();
              }}
              className="inline-flex items-center gap-1.5 text-accent hover:underline font-medium cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restore verified README snapshot
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
