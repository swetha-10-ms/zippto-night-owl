import React, { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartCard } from '../components/ChartCard';
import { type ColumnDef, DataTable } from '../components/DataTable';
import { KpiCard } from '../components/KpiCard';
import { useTheme } from '../context/ThemeContext';
import type { FactSlice } from '../types/analytics';
import { aggregateFacts, computeHourRollups, computeWeekRollups } from '../utils/calculations';
import { formatINR, formatPct } from '../utils/formatters';

interface OperationsPageProps {
  filteredFacts: FactSlice[];
}

export const OperationsPage: React.FC<OperationsPageProps> = ({ filteredFacts }) => {
  const { chartTheme } = useTheme();
  const c = chartTheme.colors;

  const nightMetrics = useMemo(
    () => aggregateFacts(filteredFacts.filter((r) => r.isNight)),
    [filteredFacts]
  );
  const dayMetrics = useMemo(
    () => aggregateFacts(filteredFacts.filter((r) => !r.isNight)),
    [filteredFacts]
  );

  const hourRollups = useMemo(() => computeHourRollups(filteredFacts), [filteredFacts]);
  const weekRollups = useMemo(() => computeWeekRollups(filteredFacts), [filteredFacts]);

  const hourlyOpsData = hourRollups.map((h) => ({
    label: h.hourBand.replace(':00–', '–').replace(':59', '').replace(':00', ''),
    hourBand: h.hourBand,
    onTimePct: Number(h.metrics.onTimeRatePct.toFixed(2)),
    refundPct: Number(h.metrics.refundRatePct.toFixed(2)),
  }));

  const weeklyCustomerData = weekRollups.map((w) => ({
    label: w.label,
    dateRange: w.dateRange,
    nightRepeatPct: Number(w.night.repeatRatePct.toFixed(2)),
    dayRepeatPct: Number(w.day.repeatRatePct.toFixed(2)),
  }));

  const behaviorCompareData = [
    { metric: 'Repeat Rate %', Night: Number(nightMetrics.repeatRatePct.toFixed(2)), Day: Number(dayMetrics.repeatRatePct.toFixed(2)) },
    { metric: 'On-Time Rate %', Night: Number(nightMetrics.onTimeRatePct.toFixed(2)), Day: Number(dayMetrics.onTimeRatePct.toFixed(2)) },
    { metric: 'Refund Rate %', Night: Number(nightMetrics.refundRatePct.toFixed(2)), Day: Number(dayMetrics.refundRatePct.toFixed(2)) },
  ];

  const columns: ColumnDef<(typeof hourRollups)[number]>[] = [
    { key: 'hourBand', label: 'Hour Band (IST)', sortable: true, sortValue: (r) => r.hourBand, render: (r) => <span className="font-mono text-ink">{r.hourBand}</span> },
    {
      key: 'window',
      label: 'Window',
      render: (r) => (
        <span className={r.isNight ? 'text-accent font-medium' : 'text-neutral-series font-medium'}>
          {r.isNight ? 'Night' : 'Day'}
        </span>
      ),
    },
    { key: 'onTime', label: 'On-Time %', align: 'right', sortable: true, sortValue: (r) => r.metrics.onTimeRatePct, render: (r) => formatPct(r.metrics.onTimeRatePct) },
    { key: 'avgMins', label: 'Avg Delivery (min)', align: 'right', sortable: true, sortValue: (r) => r.metrics.avgDeliveryMins, render: (r) => `${r.metrics.avgDeliveryMins.toFixed(1)} min` },
    { key: 'refund', label: 'Refund %', align: 'right', sortable: true, sortValue: (r) => r.metrics.refundRatePct, render: (r) => formatPct(r.metrics.refundRatePct) },
    { key: 'repeat', label: 'Repeat %', align: 'right', sortable: true, sortValue: (r) => r.metrics.repeatRatePct, render: (r) => formatPct(r.metrics.repeatRatePct) },
    { key: 'aov', label: 'AOV', align: 'right', sortable: true, sortValue: (r) => r.metrics.aov, render: (r) => formatINR(r.metrics.aov, 0) },
  ];

  return (
    <div className="space-y-6">
      {/* Split Hero: Editorial Heading + Featured Repeat Loyalty Monument */}
      <section className="editorial-hero rounded-3xl p-6 lg:p-7">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-center">
          <div className="xl:col-span-5 space-y-2.5">
            <div className="text-[11.5px] font-semibold text-accent tracking-wide">
              Service Quality &amp; Retention
            </div>
            <h1 className="font-display text-[30px] lg:text-[34px] font-semibold text-ink leading-tight">
              Operations &amp; Customer Behavior
            </h1>
            <p className="text-[13.5px] text-ink-secondary leading-relaxed">
              Late-night customers return habitually, yet delivery times lengthen and refund rates rise sharply after 02:00 IST.
            </p>
          </div>

          {/* 3 Visual SLA Gauge Tracks */}
          <div className="xl:col-span-7 grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {[
              {
                label: 'On-Time SLA',
                night: formatPct(nightMetrics.onTimeRatePct, 1),
                day: formatPct(dayMetrics.onTimeRatePct, 1),
                nightPct: nightMetrics.onTimeRatePct,
                dayPct: dayMetrics.onTimeRatePct,
                color: c.gain,
              },
              {
                label: 'Refund Rate',
                night: formatPct(nightMetrics.refundRatePct, 2),
                day: formatPct(dayMetrics.refundRatePct, 2),
                nightPct: Math.min(100, nightMetrics.refundRatePct * 14),
                dayPct: Math.min(100, dayMetrics.refundRatePct * 14),
                color: c.loss,
              },
              {
                label: 'Avg Delivery Time',
                night: `${nightMetrics.avgDeliveryMins.toFixed(1)}m`,
                day: `${dayMetrics.avgDeliveryMins.toFixed(1)}m`,
                nightPct: Math.min(100, (nightMetrics.avgDeliveryMins / 38) * 100),
                dayPct: Math.min(100, (dayMetrics.avgDeliveryMins / 38) * 100),
                color: c.accent,
              },
            ].map((gauge) => (
              <div key={gauge.label} className="rounded-xl bg-surface/85 border border-line p-4 space-y-3">
                <div className="text-[12px] font-semibold text-ink">{gauge.label}</div>
                <div className="space-y-2">
                  <div>
                    <div className="flex justify-between text-[11px] font-mono tabular-nums mb-1">
                      <span className="text-ink-muted">Night</span>
                      <span className="text-ink font-semibold">{gauge.night}</span>
                    </div>
                    <div className="h-2 rounded-full bg-sidebar overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${gauge.nightPct}%`, backgroundColor: gauge.color }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] font-mono tabular-nums mb-1">
                      <span className="text-ink-muted">Day</span>
                      <span className="text-ink-secondary">{gauge.day}</span>
                    </div>
                    <div className="h-2 rounded-full bg-sidebar overflow-hidden">
                      <div className="h-full rounded-full opacity-55" style={{ width: `${gauge.dayPct}%`, backgroundColor: c.neutral }} />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Repeat Monument + Compact Ops KPIs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5">
          <KpiCard
            label="Night Repeat Customer Rate"
            value={formatPct(nightMetrics.repeatRatePct)}
            tone="gain"
            statusText="Habitual demand"
            featured
            sublabel={`Day repeat rate: ${formatPct(dayMetrics.repeatRatePct)} · Confirms sticky midnight usage`}
          >
            <div className="h-[46px] w-full">
              <ResponsiveContainer width="100%" height={46}>
                <AreaChart data={weeklyCustomerData} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="repSpark" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={c.gain} stopOpacity={0.35} />
                      <stop offset="100%" stopColor={c.gain} stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="nightRepeatPct" stroke={c.gain} strokeWidth={2} fill="url(#repSpark)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </KpiCard>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <KpiCard label="Night On-Time Rate" value={formatPct(nightMetrics.onTimeRatePct)} tone={nightMetrics.onTimeRatePct >= 88 ? 'gain' : 'accent'} sublabel={`Day: ${formatPct(dayMetrics.onTimeRatePct)}`} />
          <KpiCard label="Night Refund Rate" value={formatPct(nightMetrics.refundRatePct)} tone={nightMetrics.refundRatePct > 3.5 ? 'loss' : 'accent'} sublabel={`Day: ${formatPct(dayMetrics.refundRatePct)}`} />
          <KpiCard label="Avg Night Speed" value={`${nightMetrics.avgDeliveryMins.toFixed(1)} min`} tone="accent" sublabel={`Day: ${dayMetrics.avgDeliveryMins.toFixed(1)} min`} />
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <ChartCard
          eyebrow="Reliability Curve"
          title="Hourly On-Time Delivery & Refund Rate"
          subtitle="Shaded region highlights the Night Owl window (00:00–03:59 IST)"
          className="xl:col-span-7"
        >
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={hourlyOpsData} margin={{ top: 12, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid stroke={chartTheme.gridStroke} strokeDasharray="3 3" vertical={false} />
              <ReferenceArea x1={hourlyOpsData[0]?.label} x2={hourlyOpsData[3]?.label} fill={c.accent} fillOpacity={0.08} />
              <XAxis dataKey="label" tick={chartTheme.axisTick} axisLine={false} tickLine={false} />
              <YAxis yAxisId="left" domain={[65, 100]} tick={chartTheme.axisTick} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
              <YAxis yAxisId="right" orientation="right" domain={[0, 8]} tick={chartTheme.axisTick} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
              <Tooltip
                contentStyle={chartTheme.tooltipStyle}
                labelStyle={chartTheme.tooltipLabelStyle}
                labelFormatter={(_, payload) => payload?.[0]?.payload?.hourBand ?? ''}
                formatter={(v, n) => [`${Number(v ?? 0).toFixed(2)}%`, String(n ?? '')]}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line yAxisId="left" type="monotone" dataKey="onTimePct" name="On-Time %" stroke={c.gain} strokeWidth={2.5} dot={{ r: 3.5, fill: c.gain, strokeWidth: 0 }} />
              <Line yAxisId="right" type="monotone" dataKey="refundPct" name="Refund %" stroke={c.loss} strokeWidth={2.25} dot={{ r: 3.5, fill: c.loss, strokeWidth: 0 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          eyebrow="Segment Contrast"
          title="Night vs Day Behavior Summary"
          subtitle="Habitual loyalty vs weaker SLA and higher refunds"
          className="xl:col-span-5"
        >
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={behaviorCompareData} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid stroke={chartTheme.gridStroke} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="metric" tick={chartTheme.axisTick} axisLine={false} tickLine={false} />
              <YAxis tick={chartTheme.axisTick} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
              <Tooltip
                contentStyle={chartTheme.tooltipStyle}
                labelStyle={chartTheme.tooltipLabelStyle}
                formatter={(v, n) => [`${Number(v ?? 0).toFixed(2)}%`, String(n ?? '')]}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="Night" fill={c.accent} radius={[5, 5, 0, 0]} barSize={32} />
              <Bar dataKey="Day" fill={c.neutral} radius={[5, 5, 0, 0]} barSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Repeat Trend */}
      <ChartCard
        eyebrow="Retention"
        title="Weekly Repeat Customer Rate: Night vs Day (W9–W16)"
        subtitle="Consistent repeat ordering validates ongoing late-night consumer demand"
        note="Limitation noted in README: Cross-window daytime spillover of night users cannot be established without full session-level logs beyond the eight post-launch weeks."
      >
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={weeklyCustomerData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="nightRepGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={c.gain} stopOpacity={0.32} />
                <stop offset="100%" stopColor={c.gain} stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="dayRepGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={c.neutral} stopOpacity={0.22} />
                <stop offset="100%" stopColor={c.neutral} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={chartTheme.gridStroke} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="label" tick={chartTheme.axisTick} axisLine={false} tickLine={false} />
            <YAxis domain={[70, 95]} tick={chartTheme.axisTick} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
            <Tooltip
              contentStyle={chartTheme.tooltipStyle}
              labelStyle={chartTheme.tooltipLabelStyle}
              formatter={(v, n) => [`${Number(v ?? 0).toFixed(2)}%`, String(n ?? '')]}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Area type="monotone" dataKey="nightRepeatPct" name="Night Repeat %" stroke={c.gain} strokeWidth={2.5} fill="url(#nightRepGrad)" dot={{ r: 3.5, fill: c.gain, strokeWidth: 0 }} />
            <Area type="monotone" dataKey="dayRepeatPct" name="Day Repeat %" stroke={c.neutral} strokeWidth={2} fill="url(#dayRepGrad)" dot={{ r: 3, fill: c.neutral, strokeWidth: 0 }} />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Hourly Table */}
      <ChartCard eyebrow="SLA Ledger" title="Hourly Delivery Operations Table" subtitle="Sortable metrics by IST hour band">
        <DataTable rows={hourRollups} columns={columns} rowKey={(r) => r.hourBand} defaultSortKey="hourBand" defaultSortDir="asc" />
      </ChartCard>
    </div>
  );
};
