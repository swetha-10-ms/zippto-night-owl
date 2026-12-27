import React from 'react';
import { AlertTriangle, CheckCircle2, FileWarning } from 'lucide-react';
import { ChartCard } from '../components/ChartCard';
import { type ColumnDef, DataTable } from '../components/DataTable';
import {
  DATA_AUDIT_STEPS,
  REPOSITORY_FILES_NOTE,
  VERIFIED_ANCHORS,
} from '../data/verifiedSnapshot';
import type { DataAuditStep } from '../types/analytics';
import { formatNumber } from '../utils/formatters';

export const DataQualityPage: React.FC = () => {
  const columns: ColumnDef<DataAuditStep>[] = [
    { key: 'step', label: 'Cleaning / Audit Step', sortable: true, sortValue: (r) => r.step, render: (r) => <span className="font-medium text-ink">{r.step}</span> },
    { key: 'category', label: 'Category', sortable: true, sortValue: (r) => r.category, render: (r) => <span className="text-ink-secondary">{r.category}</span> },
    {
      key: 'affected',
      label: 'Verified Count',
      align: 'right',
      sortable: true,
      sortValue: (r) => r.affectedRecords ?? -1,
      render: (r) =>
        r.affectedRecords !== null ? (
          <span className="font-mono text-ink font-medium">{formatNumber(r.affectedRecords)}</span>
        ) : (
          <span className="text-ink-muted">In audit CSV</span>
        ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      sortValue: (r) => r.status,
      render: (r) => {
        if (r.status === 'Audit Note') return <span className="text-accent font-semibold">Audit Note</span>;
        if (r.status === 'Source Missing') return <span className="text-loss font-semibold">Source Missing</span>;
        return <span className="text-gain font-semibold">Documented</span>;
      },
    },
    {
      key: 'detail',
      label: 'Details',
      render: (r) => <span className="text-ink-secondary whitespace-normal block max-w-xl leading-relaxed">{r.detail}</span>,
    },
  ];

  const pipelineStages = [
    { step: '01', title: 'Raw Orders CSV', val: 'Missing', sub: 'Not in Stage 1 ZIP', tone: 'text-loss', border: 'border-loss-border' },
    { step: '02', title: 'Test Rows Removed', val: '900', sub: 'Audited count (vs 917 claim)', tone: 'text-accent', border: 'border-accent-border' },
    { step: '03', title: 'UTC → IST & Dedup', val: '+05:30', sub: 'City & refund linkage', tone: 'text-neutral-series', border: 'border-line-strong' },
    { step: '04', title: 'Delivered Retained', val: '173,730', sub: '29,343 night (16.89%)', tone: 'text-gain', border: 'border-gain-border' },
  ];

  return (
    <div className="space-y-6">
      {/* Hero with Visual 4-Stage Pipeline */}
      <section className="editorial-hero rounded-3xl p-6 lg:p-7 space-y-6">
        <div>
          <div className="text-[11.5px] font-semibold text-accent tracking-wide mb-1.5">
            Transparency &amp; Auditability
          </div>
          <h1 className="font-display text-[30px] lg:text-[34px] font-semibold text-ink leading-tight">
            Data Quality &amp; Methodology
          </h1>
          <p className="text-[13.5px] text-ink-secondary mt-1.5 max-w-2xl">
            Full documentation of cleaning rules, contribution margin formulas, verified discrepancies, and known source limitations.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {pipelineStages.map((s) => (
            <div key={s.step} className={`rounded-2xl bg-surface/90 border ${s.border} p-4 flex flex-col justify-between gap-2`}>
              <div className="flex items-center justify-between">
                <span className="text-[11.5px] font-medium text-ink-secondary">{s.title}</span>
                <span className="font-display text-[20px] font-semibold text-line-strong leading-none">{s.step}</span>
              </div>
              <div className={`font-mono text-[26px] font-semibold tabular-nums leading-none ${s.tone}`}>
                {s.val}
              </div>
              <div className="text-[11.5px] text-ink-muted">{s.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Discrepancy Highlight + Missing Raw Notice */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <section className="xl:col-span-7 rounded-2xl bg-accent-soft border border-accent-border p-5 lg:p-6 flex items-start gap-3.5">
          <FileWarning className="w-5 h-5 text-accent shrink-0 mt-0.5" />
          <div className="text-[13px] text-ink-secondary leading-relaxed">
            <div className="text-[14.5px] font-semibold text-ink">
              Source Data Limitation — Missing Raw <span className="font-mono">orders.csv</span>
            </div>
            <p className="mt-1.5">
              Original <span className="font-mono text-ink">data/raw/orders.csv</span> is absent from the supplied Stage 1 archive, so raw cleaning scripts cannot be rerun independently without adding that file back to <span className="font-mono text-ink">data/raw/</span>.
            </p>
            <p className="mt-2">
              In this web dashboard preview, only the four documentation/config files were attached — headline numbers match <span className="font-mono text-ink">README.md</span> exactly. Drop your exported <span className="font-mono text-ink">orders_clean.csv</span> via <strong>Load CSV</strong> to recompute exact row-level figures.
            </p>
          </div>
        </section>

        <section className="xl:col-span-5 editorial-card rounded-2xl p-5 lg:p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="text-[11px] font-semibold text-accent tracking-wide">AI Verification Audit</div>
            <h3 className="font-display text-[17px] font-semibold text-ink mt-1">
              Test-Row Removal Discrepancy
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-gain-soft border border-gain-border p-3.5">
              <div className="text-[11px] text-gain font-semibold">Audited Pipeline</div>
              <div className="font-mono text-[26px] font-semibold text-gain mt-1 tabular-nums">
                {formatNumber(VERIFIED_ANCHORS.testRowsRemoved)}
              </div>
              <div className="text-[11px] text-ink-muted">Used in final report</div>
            </div>
            <div className="rounded-xl bg-sidebar border border-line p-3.5">
              <div className="text-[11px] text-ink-muted font-medium">Earlier AI Summary</div>
              <div className="font-mono text-[26px] font-semibold text-ink-muted line-through mt-1 tabular-nums">
                {formatNumber(VERIFIED_ANCHORS.aiSummaryDiscrepancyClaim)}
              </div>
              <div className="text-[11px] text-ink-muted">Flagged &amp; corrected</div>
            </div>
          </div>
        </section>
      </div>

      {/* Audit Table */}
      <ChartCard
        eyebrow="Audit Log"
        title="Data Cleaning Steps & Transparency"
        subtitle="Verified counts shown where available; omitted raw-pipeline counts explicitly noted"
      >
        <DataTable
          rows={DATA_AUDIT_STEPS}
          columns={columns}
          rowKey={(r) => r.step}
          searchPlaceholder="Search audit step…"
          searchAccessor={(r) => `${r.step} ${r.category} ${r.detail}`}
        />
      </ChartCard>

      {/* Formula Showcase & Rules */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="editorial-card rounded-2xl p-6 space-y-4">
          <div className="text-[11px] font-semibold text-accent tracking-wide">Accounting Identity</div>
          <h3 className="font-display text-[19px] font-semibold text-ink">Contribution Margin Formulas</h3>
          <div className="space-y-3 text-[13px] text-ink-secondary">
            <div className="p-4 rounded-xl bg-sidebar border border-line font-mono text-[12.5px] text-ink leading-relaxed shadow-inner">
              Net Revenue = 0.22 × (GMV − Discount) + Delivery Fee
            </div>
            <div className="p-4 rounded-xl bg-sidebar border border-line font-mono text-[12.5px] text-ink leading-relaxed shadow-inner">
              Contribution = Net Revenue − Rider − Packaging − Night Store Cost
            </div>
            <p className="leading-relaxed">
              Fixed night store cost (<span className="font-mono text-ink">₹2,300</span> per night-enabled store-night) is allocated over delivered orders fulfilled during <span className="font-mono text-ink">00:00–03:59 IST</span>. Low-density hours absorb disproportionately higher fixed overhead per order.
            </p>
          </div>
        </section>

        <section className="editorial-card rounded-2xl p-6 space-y-4">
          <div className="text-[11px] font-semibold text-gain tracking-wide">Definitions</div>
          <h3 className="font-display text-[19px] font-semibold text-ink">Scope &amp; Experiment Rules</h3>
          <ul className="space-y-2.5 text-[13px] text-ink-secondary leading-relaxed">
            <li>• <span className="text-ink font-medium">Night window:</span> 00:00–03:59 IST after converting UTC timestamps ending in <span className="font-mono">Z</span> to IST (+05:30).</li>
            <li>• <span className="text-ink font-medium">Post-launch scope:</span> 28 Sep 2026 00:00 IST onward (8 post-launch weeks).</li>
            <li>• <span className="text-ink font-medium">Order basis:</span> Cleaned delivered orders only; cancelled excluded; refund rows linked.</li>
            <li>• <span className="text-ink font-medium">Experiment method:</span> Assigned-user intention-to-treat (ITT) with proxy conversion notice.</li>
          </ul>
        </section>
      </div>

      {/* Repository Files */}
      <section className="editorial-card rounded-2xl p-6">
        <h3 className="font-display text-[18px] font-semibold text-ink mb-3">
          Referenced Repository File Status (per DEPLOYMENT.md)
        </h3>
        <div className="divide-y divide-line">
          {REPOSITORY_FILES_NOTE.map((item) => (
            <div key={item.path} className="py-2.5 flex flex-wrap items-center justify-between gap-3 text-[13px]">
              <div className="flex items-center gap-2.5">
                {item.present ? (
                  <CheckCircle2 className="w-4 h-4 text-gain shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-loss shrink-0" />
                )}
                <span className="font-mono text-ink">{item.path}</span>
              </div>
              <span className="text-ink-muted text-[12.5px]">{item.note}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
