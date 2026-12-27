import React, { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Info } from 'lucide-react';
import { ChartCard } from '../components/ChartCard';
import { type ColumnDef, DataTable } from '../components/DataTable';
import { KpiCard } from '../components/KpiCard';
import { useTheme } from '../context/ThemeContext';
import { EXPERIMENT_SUMMARY_VERIFIED, WEEK_META } from '../data/verifiedSnapshot';
import type { FactSlice } from '../types/analytics';
import { computeGroupComparison, computeWeekRollups } from '../utils/calculations';
import { formatINR, formatINRSigned, formatNumber, formatPct, formatPctSigned } from '../utils/formatters';

interface ExperimentPageProps {
  filteredFacts: FactSlice[];
}

export const ExperimentPage: React.FC<ExperimentPageProps> = ({ filteredFacts }) => {
  const { chartTheme } = useTheme();
  const c = chartTheme.colors;
  const exp = EXPERIMENT_SUMMARY_VERIFIED;
  const nightFacts = useMemo(() => filteredFacts.filter((r) => r.isNight), [filteredFacts]);
  const groupStats = useMemo(() => computeGroupComparison(nightFacts), [nightFacts]);
  const weekRollups = useMemo(() => computeWeekRollups(filteredFacts), [filteredFacts]);

  const weeklyLiftData = useMemo(
    () =>
      WEEK_META.map((wm) => {
        const filteredWeek = weekRollups.find((r) => r.week === wm.week);
        return {
          label: wm.shortLabel,
          dateRange: wm.dateRange,
          liftPct: wm.experimentLiftPct,
          freeCmFiltered: filteredWeek ? Number(filteredWeek.freeNightCmPerOrder.toFixed(2)) : 0,
          controlCmFiltered: filteredWeek ? Number(filteredWeek.controlNightCmPerOrder.toFixed(2)) : 0,
        };
      }),
    [weekRollups]
  );

  const scaleMin = -18;
  const scaleMax = 4;
  const toPct = (v: number) => ((v - scaleMin) / (scaleMax - scaleMin)) * 100;

  const armRows = [
    {
      arm: 'Free Delivery (Treatment)',
      assignedUsers: exp.freeUsers,
      nightOrdersPerUser: exp.freeNightOrdersPerUser,
      conversionProxyPct: exp.freeConversionProxyPct,
      aov: exp.freeAov,
      varCmPerUser: exp.freeVarCmPerUser,
      filteredNightOrders: groupStats['Free Delivery'].orders,
      filteredCmPerOrder: groupStats['Free Delivery'].cmPerOrder,
    },
    {
      arm: 'Control (Standard Fee)',
      assignedUsers: exp.controlUsers,
      nightOrdersPerUser: exp.controlNightOrdersPerUser,
      conversionProxyPct: exp.controlConversionProxyPct,
      aov: exp.controlAov,
      varCmPerUser: exp.controlVarCmPerUser,
      filteredNightOrders: groupStats.Control.orders,
      filteredCmPerOrder: groupStats.Control.cmPerOrder,
    },
  ];

  const columns: ColumnDef<(typeof armRows)[number]>[] = [
    { key: 'arm', label: 'Experiment Arm', render: (r) => <span className="font-medium text-ink">{r.arm}</span> },
    { key: 'users', label: 'Assigned Users*', align: 'right', render: (r) => formatNumber(r.assignedUsers) },
    { key: 'ordersPerUser', label: 'Night Orders / User*', align: 'right', render: (r) => r.nightOrdersPerUser.toFixed(3) },
    { key: 'conv', label: 'Conv. Proxy*', align: 'right', render: (r) => formatPct(r.conversionProxyPct, 1) },
    { key: 'aov', label: 'AOV*', align: 'right', render: (r) => formatINR(r.aov, 0) },
    {
      key: 'varCm',
      label: 'Var. CM / User*',
      align: 'right',
      render: (r) => (
        <span className={r.varCmPerUser >= 0 ? 'text-gain font-medium' : 'text-loss font-medium'}>
          {formatINRSigned(r.varCmPerUser)}
        </span>
      ),
    },
    { key: 'filteredOrders', label: 'Filtered Night Orders', align: 'right', render: (r) => formatNumber(r.filteredNightOrders) },
    {
      key: 'filteredCm',
      label: 'Filtered CM / Order',
      align: 'right',
      render: (r) => (
        <span className={r.filteredCmPerOrder >= 0 ? 'text-gain font-medium' : 'text-loss font-medium'}>
          {formatINRSigned(r.filteredCmPerOrder)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Head-to-Head Experiment Arena Hero */}
      <section className="editorial-hero rounded-3xl p-6 lg:p-7 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-[11.5px] font-semibold text-accent tracking-wide mb-1.5">
              Randomized A/B Readout · Intention-to-Treat
            </div>
            <h1 className="font-display text-[30px] lg:text-[34px] font-semibold text-ink leading-tight">
              Free Delivery Experiment
            </h1>
            <p className="text-[13.5px] text-ink-secondary mt-1.5 max-w-2xl">
              Demand grew when delivery fees were waived, yet margin per assigned user fell significantly as basket sizes shrank and lift decayed.
            </p>
          </div>
          <div className="text-[12.5px] font-mono text-ink-secondary tabular-nums">
            p = {exp.pValue.toFixed(3)} · 95% CI [{formatINRSigned(exp.varCmCiLow)}, {formatINRSigned(exp.varCmCiHigh)}]
          </div>
        </div>

        {/* Two-Arm Head-to-Head Cards with Center Delta */}
        <div className="grid grid-cols-1 lg:grid-cols-11 gap-4 items-stretch">
          <div className="lg:col-span-4 rounded-2xl bg-surface/90 border border-loss-border p-5 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold text-loss">Treatment · Free Delivery</span>
              <span className="font-mono text-[11.5px] text-ink-muted">{formatNumber(exp.freeUsers)} users*</span>
            </div>
            <div>
              <div className="text-[11px] text-ink-muted">Night Orders / User*</div>
              <div className="font-mono text-[32px] font-semibold text-ink tabular-nums leading-tight">
                {exp.freeNightOrdersPerUser.toFixed(3)}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-line/80 text-[12px]">
              <div>
                <div className="text-ink-muted">AOV*</div>
                <div className="font-mono font-semibold text-ink">{formatINR(exp.freeAov, 0)}</div>
              </div>
              <div>
                <div className="text-ink-muted">Var. CM / User*</div>
                <div className="font-mono font-semibold text-loss">{formatINRSigned(exp.freeVarCmPerUser)}</div>
              </div>
            </div>
          </div>

          {/* Center Delta Monument */}
          <div className="lg:col-span-3 rounded-2xl bg-elevated border border-accent-border p-5 flex flex-col items-center justify-center text-center gap-3">
            <div className="text-[11px] font-semibold text-accent tracking-wide">Net Treatment Delta</div>
            <div>
              <div className="font-mono text-[26px] font-semibold text-gain tabular-nums leading-none">
                {formatPctSigned(exp.ordersPerUserLiftPct)}
              </div>
              <div className="text-[11px] text-ink-muted mt-1">night orders / user</div>
            </div>
            <div className="w-12 h-px bg-line-strong" />
            <div>
              <div className="font-mono text-[26px] font-semibold text-loss tabular-nums leading-none">
                {formatINRSigned(exp.varCmDiffPerUser)}
              </div>
              <div className="text-[11px] text-ink-muted mt-1">variable CM / user (p = 0.020)</div>
            </div>
          </div>

          <div className="lg:col-span-4 rounded-2xl bg-surface/90 border border-gain-border p-5 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold text-gain">Control · Standard Fee</span>
              <span className="font-mono text-[11.5px] text-ink-muted">{formatNumber(exp.controlUsers)} users*</span>
            </div>
            <div>
              <div className="text-[11px] text-ink-muted">Night Orders / User*</div>
              <div className="font-mono text-[32px] font-semibold text-ink tabular-nums leading-tight">
                {exp.controlNightOrdersPerUser.toFixed(3)}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-line/80 text-[12px]">
              <div>
                <div className="text-ink-muted">AOV*</div>
                <div className="font-mono font-semibold text-ink">{formatINR(exp.controlAov, 0)}</div>
              </div>
              <div>
                <div className="text-ink-muted">Var. CM / User*</div>
                <div className="font-mono font-semibold text-gain">{formatINRSigned(exp.controlVarCmPerUser)}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Proxy notice */}
      <div className="px-4 py-3.5 rounded-xl editorial-card flex items-start gap-3 text-[12.5px] text-ink-secondary leading-relaxed">
        <Info className="w-4 h-4 text-accent shrink-0 mt-0.5" />
        <div>
          <span className="text-ink font-semibold">Conversion proxy notice:</span> App exposure/visit logs are unavailable, so conversion is a proxy (assigned users with at least one delivered night order). Lift (+14.86%), margin difference (−₹7.47/user), 95% CI (−₹13.77 to −₹1.16), p = 0.020, and decay (+36.6% → ~0%) match README.md exactly.
        </div>
      </div>

      {/* Compact metric strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Conversion Proxy (Free)*" value={formatPct(exp.freeConversionProxyPct, 1)} tone="accent" compact sublabel={`vs Control ${formatPct(exp.controlConversionProxyPct, 1)}`} />
        <KpiCard label="Lift Decay (W9 → W16)" value="+36.6% → 0%" tone="loss" compact sublabel="Novelty effect fades out" />
        <KpiCard label="Statistical Confidence" value="p = 0.020" tone="accent" compact statusText="Sig." sublabel="Rejects null at α = 0.05" />
        <KpiCard label="AOV Compression*" value={formatINRSigned(exp.freeAov - exp.controlAov, 0)} tone="loss" compact sublabel="Smaller baskets on free fee" />
      </div>

      {/* Charts: Area Decay + Forest Plot */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <ChartCard
          eyebrow="Novelty Curve"
          title="Weekly Free-Delivery Lift Decay (W9–W16)"
          subtitle="Incremental night orders per assigned user erodes to zero by Week 16"
          note="Once early adopters trial late-night delivery, waiving the fee stops creating net-new orders while continuing to forfeit fee revenue."
          className="xl:col-span-7"
        >
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={weeklyLiftData} margin={{ top: 14, right: 16, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="liftAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={c.accent} stopOpacity={0.42} />
                  <stop offset="100%" stopColor={c.accent} stopOpacity={0.03} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={chartTheme.gridStroke} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" tick={chartTheme.axisTick} axisLine={false} tickLine={false} />
              <YAxis tick={chartTheme.axisTick} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
              <ReferenceLine y={0} stroke={chartTheme.zeroStroke} strokeWidth={1.25} />
              <Tooltip
                contentStyle={chartTheme.tooltipStyle}
                labelStyle={chartTheme.tooltipLabelStyle}
                labelFormatter={(label, payload) => {
                  const range = payload?.[0]?.payload?.dateRange;
                  return range ? `${label} · ${range}` : String(label);
                }}
                formatter={(value) => [`+${Number(value ?? 0).toFixed(1)}%`, 'Weekly Lift']}
              />
              <Area
                type="monotone"
                dataKey="liftPct"
                name="Weekly Lift %"
                stroke={c.accent}
                strokeWidth={2.5}
                fill="url(#liftAreaGrad)"
                dot={{ r: 4, fill: c.accent, strokeWidth: 0 }}
                activeDot={{ r: 6 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Sculpted Forest Plot */}
        <ChartCard
          eyebrow="Statistical Precision"
          title="95% Confidence Interval"
          subtitle="Variable CM difference per assigned user (Free − Control)"
          note="The entire 95% confidence interval sits left of ₹0, confirming a statistically significant unit margin loss."
          className="xl:col-span-5"
        >
          <div className="flex flex-col justify-center h-[270px] px-2">
            <div className="relative h-28 w-full flex items-center rounded-xl bg-sidebar/50 border border-line/70 px-3">
              {/* Loss region shading left of 0 */}
              <div
                className="absolute top-0 bottom-0 left-0 rounded-l-xl bg-loss-soft/70 pointer-events-none"
                style={{ width: `${toPct(0)}%` }}
              />
              <div className="w-full h-px bg-line-strong relative z-10" />
              <div
                className="absolute top-2 bottom-2 w-px bg-ink-secondary z-10"
                style={{ left: `${toPct(0)}%` }}
              >
                <span className="absolute -top-5 -translate-x-1/2 text-[10.5px] font-mono text-ink-secondary whitespace-nowrap">
                  ₹0 breakeven
                </span>
              </div>
              {/* CI Bar */}
              <div
                className="absolute top-1/2 -translate-y-1/2 h-3 rounded-full bg-loss/35 border border-loss z-20"
                style={{
                  left: `${toPct(exp.varCmCiLow)}%`,
                  width: `${toPct(exp.varCmCiHigh) - toPct(exp.varCmCiLow)}%`,
                }}
              />
              <div
                className="absolute top-1/2 -translate-y-1/2 w-0.5 h-6 bg-loss z-20"
                style={{ left: `${toPct(exp.varCmCiLow)}%` }}
              />
              <div
                className="absolute top-1/2 -translate-y-1/2 w-0.5 h-6 bg-loss z-20"
                style={{ left: `${toPct(exp.varCmCiHigh)}%` }}
              />
              <div
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4.5 h-4.5 rounded-full bg-loss border-2 border-surface shadow-md z-30"
                style={{ left: `${toPct(exp.varCmDiffPerUser)}%` }}
              />
            </div>

            <div className="relative h-6 w-full text-[11px] font-mono text-ink-muted tabular-nums mt-2">
              {[-18, -14, -10, -6, -2, 0, 2, 4].map((tick) => (
                <span
                  key={tick}
                  className="absolute -translate-x-1/2"
                  style={{ left: `${toPct(tick)}%` }}
                >
                  {tick > 0 ? `+₹${tick}` : tick < 0 ? `−₹${Math.abs(tick)}` : '₹0'}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-line">
              {[
                { label: 'Lower 95%', value: exp.varCmCiLow },
                { label: 'Estimate', value: exp.varCmDiffPerUser },
                { label: 'Upper 95%', value: exp.varCmCiHigh },
              ].map((row) => (
                <div key={row.label} className="text-center">
                  <div className="text-[11px] text-ink-muted">{row.label}</div>
                  <div className="font-mono text-[15px] font-semibold text-loss mt-0.5 tabular-nums">
                    {formatINRSigned(row.value)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>
      </div>

      {/* Filtered Comparison */}
      <ChartCard
        eyebrow="Cohort View"
        title="Weekly Night CM / Order by Experiment Group"
        subtitle="Dynamically reflects active City, Week, and Hour Band filters"
      >
        <ResponsiveContainer width="100%" height={265}>
          <BarChart data={weeklyLiftData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid stroke={chartTheme.gridStroke} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="label" tick={chartTheme.axisTick} axisLine={false} tickLine={false} />
            <YAxis tick={chartTheme.axisTick} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}`} />
            <ReferenceLine y={0} stroke={chartTheme.zeroStroke} strokeWidth={1.25} />
            <Tooltip
              contentStyle={chartTheme.tooltipStyle}
              labelStyle={chartTheme.tooltipLabelStyle}
              formatter={(v, n) => [formatINRSigned(Number(v ?? 0)), String(n ?? '')]}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="freeCmFiltered" name="Free Delivery CM/Order" fill={c.loss} radius={[5, 5, 0, 0]} />
            <Bar dataKey="controlCmFiltered" name="Control CM/Order" fill={c.gain} radius={[5, 5, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Summary & Table */}
      <section className="editorial-card rounded-2xl p-6">
        <h3 className="font-display text-[18px] font-semibold text-ink">Outcome Summary &amp; Recommendation</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4 text-[13.5px] text-ink-secondary leading-relaxed">
          <div className="p-4 rounded-xl bg-gain-soft border border-gain-border">
            <div className="text-gain font-semibold mb-1">Did free delivery increase demand?</div>
            Yes — assigned users placed <span className="font-mono text-ink font-medium">+14.86%</span> more night orders on average, though weekly lift eroded from <span className="font-mono text-ink font-medium">+36.6%</span> down to <span className="font-mono text-ink font-medium">~0%</span> by Week 16.
          </div>
          <div className="p-4 rounded-xl bg-loss-soft border border-loss-border">
            <div className="text-loss font-semibold mb-1">Did free delivery improve profitability?</div>
            No — variable CM/user fell by <span className="font-mono text-loss font-medium">₹7.47</span> (p = 0.020). <span className="text-ink font-semibold">Discontinue blanket free delivery</span> and evaluate MOV-gated waivers instead.
          </div>
        </div>
      </section>

      <ChartCard
        eyebrow="Arm Summary"
        title="Treatment vs Control Comparison Table"
        subtitle="*Denotes user-level summary anchored to README / reconciled illustration when experiment_assignment.csv is not uploaded"
      >
        <DataTable rows={armRows} columns={columns} rowKey={(r) => r.arm} />
      </ChartCard>
    </div>
  );
};
