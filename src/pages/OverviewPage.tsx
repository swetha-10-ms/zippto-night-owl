import React, { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, ArrowRight, ArrowUpRight } from 'lucide-react';
import { ChartCard } from '../components/ChartCard';
import { HeroIsometricStack } from '../components/HeroIsometricStack';
import { KpiCard } from '../components/KpiCard';
import { useTheme } from '../context/ThemeContext';
import { VERIFIED_ANCHORS } from '../data/verifiedSnapshot';
import type { DrilldownPayload, FactSlice, PageId } from '../types/analytics';
import {
  aggregateFacts,
  computeCityRollups,
  computeHourRollups,
  computeWeekRollups,
} from '../utils/calculations';
import {
  formatINR,
  formatINRSigned,
  formatLakhsSigned,
  formatNumber,
  formatPct,
} from '../utils/formatters';

interface OverviewPageProps {
  filteredFacts: FactSlice[];
  onDrilldown: (payload: DrilldownPayload) => void;
  onNavigate: (page: PageId) => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
  filteredFacts,
  onDrilldown,
  onNavigate,
}) => {
  const { chartTheme } = useTheme();
  const c = chartTheme.colors;

  const allMetrics = useMemo(() => aggregateFacts(filteredFacts), [filteredFacts]);
  const nightMetrics = useMemo(
    () => aggregateFacts(filteredFacts.filter((r) => r.isNight)),
    [filteredFacts]
  );
  const dayMetrics = useMemo(
    () => aggregateFacts(filteredFacts.filter((r) => !r.isNight)),
    [filteredFacts]
  );

  const cityRollups = useMemo(() => computeCityRollups(filteredFacts), [filteredFacts]);
  const hourRollups = useMemo(() => computeHourRollups(filteredFacts), [filteredFacts]);
  const weekRollups = useMemo(() => computeWeekRollups(filteredFacts), [filteredFacts]);

  const nightSharePct =
    allMetrics.orders > 0 ? (nightMetrics.orders / allMetrics.orders) * 100 : 0;
  const daySharePct = allMetrics.orders > 0 ? 100 - nightSharePct : 0;

  const weeklyChartData = weekRollups.map((w) => ({
    label: w.label,
    dateRange: w.dateRange,
    nightOrders: w.night.orders,
    dayOrders: w.day.orders,
    nightSharePct: Number(w.nightSharePct.toFixed(2)),
    nightCm: Number(w.night.cmPerOrder.toFixed(2)),
    dayCm: Number(w.day.cmPerOrder.toFixed(2)),
  }));

  const cityChartData = [...cityRollups]
    .sort((a, b) => b.night.cmPerOrder - a.night.cmPerOrder)
    .map((item) => ({
      city: item.city,
      nightCmPerOrder: Number(item.night.cmPerOrder.toFixed(2)),
      nightOrders: item.night.orders,
      status: item.status,
      totalCm: item.night.contributionMargin,
    }));

  const hourlyChartData = hourRollups.map((h) => ({
    hourBand: h.hourBand,
    shortLabel: h.hourBand.replace(':00–', '–').replace(':59', '').replace(':00', ''),
    orders: h.metrics.orders,
    cmPerOrder: Number(h.metrics.cmPerOrder.toFixed(2)),
    isNight: h.isNight,
  }));

  const weakestCity = useMemo(() => {
    const withNight = cityRollups.filter((item) => item.night.orders > 0);
    if (withNight.length === 0) return null;
    return withNight.reduce((prev, cur) =>
      cur.night.cmPerOrder < prev.night.cmPerOrder ? cur : prev
    );
  }, [cityRollups]);

  const marginGap = Math.abs(dayMetrics.cmPerOrder - nightMetrics.cmPerOrder);
  const firstWeek = weeklyChartData[0];
  const lastWeek = weeklyChartData[weeklyChartData.length - 1];
  const peakWeek = useMemo(() => {
    if (weeklyChartData.length === 0) return null;
    return weeklyChartData.reduce((best, cur) =>
      cur.nightOrders > best.nightOrders ? cur : best
    );
  }, [weeklyChartData]);

  // Day vs Night visual face-off rows
  const maxCostBar = Math.max(
    nightMetrics.netRevPerOrder,
    dayMetrics.netRevPerOrder,
    nightMetrics.riderPerOrder + nightMetrics.packagingPerOrder + nightMetrics.storeCostPerOrder,
    dayMetrics.riderPerOrder + dayMetrics.packagingPerOrder,
    1
  );

  const cityMaxAbsCm = Math.max(
    ...cityChartData.map((d) => Math.abs(d.nightCmPerOrder)),
    10
  );

  return (
    <div className="space-y-6">
      {/* 1. DRAMATIC SPLIT HERO WITH 3D ISOMETRIC LEDGER STACK */}
      <section className="editorial-hero rounded-3xl p-6 lg:p-8 relative overflow-hidden">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-center relative z-10">
          {/* Left: Editorial Headline + Brief */}
          <div className="xl:col-span-6 space-y-4">
            <div className="inline-flex items-center gap-2 text-[12px] font-semibold text-accent tracking-wide">
              <span>Zippto Night Owl</span>
              <span className="text-line-strong">·</span>
              <span className="text-ink-muted font-medium">{VERIFIED_ANCHORS.reportingPeriod}</span>
            </div>

            <h1 className="font-display text-[32px] sm:text-[38px] lg:text-[42px] font-semibold text-ink leading-[1.08] text-balance">
              Are late-night orders making or losing money?
            </h1>

            <p className="text-[14.5px] text-ink-secondary max-w-xl leading-relaxed">
              An executive unit-economics readout across Bengaluru, Mumbai, Gurugram, and Hyderabad contrasting midnight–4 AM grocery demand with daytime margins and the free-delivery test.
            </p>

            {/* Primary verdict pill-free editorial callout */}
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('experiment')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cta hover:bg-cta-hover text-cta-ink text-[13px] font-semibold shadow-sm transition-all hover:-translate-y-[1px] cursor-pointer"
              >
                Review Free Delivery Test
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('unit-economics')}
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-secondary hover:text-ink transition-colors cursor-pointer"
              >
                Explore P&amp;L breakdown
                <ArrowUpRight className="w-3.5 h-3.5 text-accent" />
              </button>
            </div>
          </div>

          {/* Middle/Right: 3D Isometric Stack + Verdict Monument */}
          <div className="xl:col-span-6 grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
            <div className="hidden md:block">
              <HeroIsometricStack
                nightCmPerOrder={nightMetrics.cmPerOrder}
                dayCmPerOrder={dayMetrics.cmPerOrder}
                nightSharePct={nightSharePct}
                liftPct={VERIFIED_ANCHORS.freeDeliveryLiftPct}
              />
            </div>

            <div className="rounded-2xl bg-surface/90 backdrop-blur-md border border-loss-border p-5 shadow-lg flex flex-col justify-between gap-4">
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-loss-soft border border-loss-border flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-4 h-4 text-loss" />
                </div>
                <div>
                  <div className="text-[11px] font-semibold text-loss tracking-wide">
                    Profitability Verdict
                  </div>
                  <p className="text-[13.5px] font-semibold text-ink mt-0.5 leading-snug">
                    Night delivery is generating demand, but its unit economics remain negative.
                  </p>
                </div>
              </div>

              <div>
                <div className="text-[11px] text-ink-muted">Night Contribution / Order</div>
                <div className="font-mono text-[34px] font-semibold text-loss leading-none mt-1 tabular-nums">
                  {formatINRSigned(nightMetrics.cmPerOrder)}
                </div>
                <div className="text-[12px] text-ink-secondary mt-1.5 tabular-nums">
                  {formatLakhsSigned(nightMetrics.contributionMargin)} total across {formatNumber(nightMetrics.orders)} orders
                </div>
              </div>

              {/* Balance bar comparing Night Loss vs Day Gain */}
              <div className="space-y-1.5 pt-2.5 border-t border-line/80">
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                  <span className="text-loss">Night {formatINRSigned(nightMetrics.cmPerOrder, 0)}</span>
                  <span className="text-gain">Day {formatINRSigned(dayMetrics.cmPerOrder, 0)}</span>
                </div>
                <div className="h-2 rounded-full bg-sidebar border border-line overflow-hidden flex">
                  <div
                    className="h-full"
                    style={{
                      width: `${Math.min(45, (Math.abs(nightMetrics.cmPerOrder) / Math.max(marginGap, 1)) * 100)}%`,
                      backgroundColor: c.loss,
                    }}
                  />
                  <div className="flex-1" />
                  <div
                    className="h-full"
                    style={{
                      width: `${Math.min(65, (Math.max(0, dayMetrics.cmPerOrder) / Math.max(marginGap, 1)) * 100)}%`,
                      backgroundColor: c.gain,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. LARGE FEATURED PROFITABILITY CARDS (Asymmetric, with embedded sparklines) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <KpiCard
          label="Night Contribution Margin / Order"
          value={formatINRSigned(nightMetrics.cmPerOrder)}
          tone={nightMetrics.cmPerOrder < 0 ? 'loss' : 'gain'}
          statusText={nightMetrics.cmPerOrder < 0 ? 'Loss-making' : 'Healthy'}
          featured
          sublabel={
            weakestCity
              ? `Weakest city: ${weakestCity.city} (${formatINRSigned(weakestCity.night.cmPerOrder)}) · Click for P&L`
              : `Total: ${formatLakhsSigned(nightMetrics.contributionMargin)}`
          }
          onClick={() => onNavigate('unit-economics')}
        >
          <div className="h-[52px] w-full">
            <ResponsiveContainer width="100%" height={52}>
              <AreaChart data={weeklyChartData} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="nightSparkFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={c.loss} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={c.loss} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="nightCm"
                  stroke={c.loss}
                  strokeWidth={2}
                  fill="url(#nightSparkFill)"
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </KpiCard>

        <KpiCard
          label="Day Contribution Margin / Order"
          value={formatINRSigned(dayMetrics.cmPerOrder)}
          tone={dayMetrics.cmPerOrder >= 0 ? 'gain' : 'loss'}
          statusText="Healthy baseline"
          featured
          sublabel={`Margin gap of ${formatINR(marginGap, 2)}/order vs Night · Total ${formatLakhsSigned(dayMetrics.contributionMargin)}`}
          onClick={() => onNavigate('unit-economics')}
        >
          <div className="h-[52px] w-full">
            <ResponsiveContainer width="100%" height={52}>
              <AreaChart data={weeklyChartData} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="daySparkFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={c.gain} stopOpacity={0.38} />
                    <stop offset="100%" stopColor={c.gain} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="dayCm"
                  stroke={c.gain}
                  strokeWidth={2}
                  fill="url(#daySparkFill)"
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </KpiCard>

        <KpiCard
          label="Night Order Share (00–04 IST)"
          value={formatPct(nightSharePct)}
          tone="accent"
          statusText={`${formatNumber(nightMetrics.orders)} orders`}
          featured
          sublabel={`${formatNumber(dayMetrics.orders)} day orders (${formatPct(daySharePct, 1)}) out of ${formatNumber(allMetrics.orders)} total`}
        >
          <div className="pt-3 pb-2 space-y-2">
            <div className="h-3.5 w-full rounded-full bg-sidebar border border-line overflow-hidden flex">
              <div
                className="h-full transition-all duration-300"
                style={{ width: `${nightSharePct}%`, backgroundColor: c.accent }}
                title={`Night: ${formatPct(nightSharePct)}`}
              />
              <div
                className="h-full transition-all duration-300"
                style={{ width: `${daySharePct}%`, backgroundColor: c.neutral }}
                title={`Day: ${formatPct(daySharePct)}`}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-ink-secondary">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-sm" style={{ backgroundColor: c.accent }} />
                Night {formatPct(nightSharePct, 1)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-sm" style={{ backgroundColor: c.neutral }} />
                Day {formatPct(daySharePct, 1)}
              </span>
            </div>
          </div>
        </KpiCard>
      </div>

      {/* 3. SUPPORTING KPI RAIL (Visibly smaller compact scale) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Total Delivered Orders"
          value={formatNumber(allMetrics.orders)}
          compact
          sublabel="W9–W16 post-launch"
        />
        <KpiCard
          label="Night Average Order Value"
          value={formatINR(nightMetrics.aov, 0)}
          compact
          sublabel={`Day AOV: ${formatINR(dayMetrics.aov, 0)}`}
        />
        <KpiCard
          label="Night Repeat Rate"
          value={formatPct(nightMetrics.repeatRatePct)}
          tone="gain"
          compact
          statusText="Loyal"
          sublabel="Habitual night buyers"
        />
        <KpiCard
          label="Night On-Time Rate"
          value={formatPct(nightMetrics.onTimeRatePct)}
          tone={nightMetrics.onTimeRatePct >= 88 ? 'gain' : 'accent'}
          compact
          statusText={nightMetrics.onTimeRatePct >= 88 ? 'On target' : 'Watch'}
          sublabel={`Day: ${formatPct(dayMetrics.onTimeRatePct)}`}
        />
      </div>

      {/* 4. FLAGSHIP WEEKLY PERFORMANCE STAGE WITH PULSE RAIL */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <ChartCard
          eyebrow="Trend Analysis"
          title="Weekly Order Volume & Night Share Trajectory"
          subtitle="Post-launch delivered orders across W9–W16 overlaid with Night Owl share percentage"
          className="xl:col-span-9"
        >
          <ResponsiveContainer width="100%" height={320}>
            <ComposedChart data={weeklyChartData} margin={{ top: 10, right: 12, left: 0, bottom: 4 }}>
              <defs>
                <linearGradient id="nightVolGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={c.accent} stopOpacity={0.95} />
                  <stop offset="100%" stopColor={c.accent} stopOpacity={0.55} />
                </linearGradient>
                <linearGradient id="dayVolGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={c.neutral} stopOpacity={0.62} />
                  <stop offset="100%" stopColor={c.neutral} stopOpacity={0.28} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={chartTheme.gridStroke} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" tick={chartTheme.axisTick} axisLine={false} tickLine={false} />
              <YAxis
                yAxisId="left"
                tick={chartTheme.axisTick}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `${Math.round(v / 1000)}k`}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                tick={chartTheme.axisTick}
                axisLine={false}
                tickLine={false}
                domain={[0, 'dataMax + 6']}
                tickFormatter={(v) => `${v}%`}
              />
              <Tooltip
                contentStyle={chartTheme.tooltipStyle}
                labelStyle={chartTheme.tooltipLabelStyle}
                labelFormatter={(label, payload) => {
                  const range = payload?.[0]?.payload?.dateRange;
                  return range ? `${label} · ${range}` : String(label);
                }}
                formatter={(value, name) =>
                  name === 'Night Share %'
                    ? [`${Number(value ?? 0).toFixed(2)}%`, String(name ?? '')]
                    : [formatNumber(Number(value ?? 0)), String(name ?? '')]
                }
              />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 6 }} />
              <Bar yAxisId="left" dataKey="dayOrders" stackId="vol" name="Day Orders" fill="url(#dayVolGrad)" barSize={36} />
              <Bar yAxisId="left" dataKey="nightOrders" stackId="vol" name="Night Orders" fill="url(#nightVolGrad)" radius={[6, 6, 0, 0]} barSize={36} />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="nightSharePct"
                name="Night Share %"
                stroke={c.gain}
                strokeWidth={2.5}
                dot={{ r: 4, fill: c.gain, strokeWidth: 0 }}
                activeDot={{ r: 6 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Pulse summary side rail */}
        <aside className="xl:col-span-3 editorial-card rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="text-[11px] font-semibold text-accent tracking-wide">Weekly Pulse</div>
            <h3 className="font-display text-[17px] font-semibold text-ink mt-1">
              Demand vs Margin Drift
            </h3>
          </div>

          <div className="space-y-4 divide-y divide-line/80">
            <div className="pt-1">
              <div className="text-[11px] text-ink-muted">Opening Week ({firstWeek?.label})</div>
              <div className="font-mono text-[18px] font-semibold text-ink tabular-nums mt-0.5">
                {formatNumber(firstWeek?.nightOrders ?? 0)}
                <span className="text-[11px] font-sans text-ink-muted ml-1.5">night orders</span>
              </div>
              <div className="font-mono text-[12px] text-loss mt-0.5">
                {formatINRSigned(firstWeek?.nightCm ?? 0)} / order
              </div>
            </div>

            <div className="pt-3.5">
              <div className="text-[11px] text-ink-muted">Peak Night Volume ({peakWeek?.label})</div>
              <div className="font-mono text-[18px] font-semibold text-accent tabular-nums mt-0.5">
                {formatNumber(peakWeek?.nightOrders ?? 0)}
                <span className="text-[11px] font-sans text-ink-muted ml-1.5">night orders</span>
              </div>
              <div className="font-mono text-[12px] text-ink-secondary mt-0.5">
                {formatPct(peakWeek?.nightSharePct ?? 0)} share
              </div>
            </div>

            <div className="pt-3.5">
              <div className="text-[11px] text-ink-muted">Latest Week ({lastWeek?.label})</div>
              <div className="font-mono text-[18px] font-semibold text-ink tabular-nums mt-0.5">
                {formatNumber(lastWeek?.nightOrders ?? 0)}
                <span className="text-[11px] font-sans text-ink-muted ml-1.5">night orders</span>
              </div>
              <div className="font-mono text-[12px] text-loss mt-0.5">
                {formatINRSigned(lastWeek?.nightCm ?? 0)} / order
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('city-performance')}
            className="w-full py-2 px-3 rounded-xl bg-elevated hover:bg-hover border border-line text-[12.5px] font-medium text-ink transition-colors cursor-pointer"
          >
            Compare cities →
          </button>
        </aside>
      </div>

      {/* 5 & 6. CITY PROFITABILITY + DAY VS NIGHT ECONOMICS FACE-OFF */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <ChartCard
          eyebrow="Market Split"
          title="City-Wise Night Profitability"
          subtitle="Click any city bar to open its full economics drill-down"
          className="xl:col-span-7"
        >
          <ResponsiveContainer width="100%" height={235}>
            <BarChart data={cityChartData} layout="vertical" margin={{ top: 6, right: 24, left: 12, bottom: 0 }}>
              <CartesianGrid stroke={chartTheme.gridStroke} strokeDasharray="3 3" horizontal={false} />
              <XAxis
                type="number"
                tick={chartTheme.axisTick}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `₹${v}`}
              />
              <YAxis
                type="category"
                dataKey="city"
                tick={{ ...chartTheme.axisTick, fontSize: 12.5, fontWeight: 500 }}
                axisLine={false}
                tickLine={false}
                width={82}
              />
              <ReferenceLine x={0} stroke={chartTheme.zeroStroke} strokeWidth={1.5} />
              <Tooltip
                contentStyle={chartTheme.tooltipStyle}
                labelStyle={chartTheme.tooltipLabelStyle}
                formatter={(value) => [formatINRSigned(Number(value ?? 0)), 'Night CM / Order']}
              />
              <Bar
                dataKey="nightCmPerOrder"
                name="Night CM / Order"
                radius={[0, 6, 6, 0]}
                barSize={26}
                cursor="pointer"
                onClick={(entry) => {
                  const clickedCity = (entry as { payload?: { city?: string } })?.payload?.city;
                  const found = cityRollups.find((item) => item.city === clickedCity);
                  if (!found) return;
                  onDrilldown({
                    type: 'city',
                    title: found.city,
                    subtitle: `${found.status} · Night Share ${formatPct(found.nightSharePct, 1)}`,
                    rows: [
                      { label: 'Night Orders', value: formatNumber(found.night.orders) },
                      { label: 'Night AOV', value: formatINR(found.night.aov, 0) },
                      {
                        label: 'Night CM / Order',
                        value: formatINRSigned(found.night.cmPerOrder),
                        tone: found.night.cmPerOrder >= 0 ? 'gain' : 'loss',
                      },
                      {
                        label: 'Total Night Contribution',
                        value: formatLakhsSigned(found.night.contributionMargin),
                        tone: found.night.contributionMargin >= 0 ? 'gain' : 'loss',
                      },
                      { label: 'Day CM / Order', value: formatINRSigned(found.day.cmPerOrder), tone: 'gain' },
                      { label: 'Night On-Time Rate', value: formatPct(found.night.onTimeRatePct) },
                      { label: 'Night Refund Rate', value: formatPct(found.night.refundRatePct) },
                    ],
                    note: found.recommendation,
                  });
                }}
              >
                {cityChartData.map((entry) => (
                  <Cell key={entry.city} fill={entry.nightCmPerOrder >= 0 ? c.gain : c.loss} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          {/* Instant city rank strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-line/70">
            {cityChartData.map((d, i) => (
              <div key={d.city} className="space-y-1">
                <div className="flex items-center justify-between text-[11.5px]">
                  <span className="text-ink-secondary font-medium">
                    #{i + 1} {d.city}
                  </span>
                </div>
                <div
                  className={`font-mono text-[14px] font-semibold tabular-nums ${
                    d.nightCmPerOrder >= 0 ? 'text-gain' : 'text-loss'
                  }`}
                >
                  {formatINRSigned(d.nightCmPerOrder)}
                </div>
                <div className="h-1 rounded-full bg-sidebar overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.max(8, (Math.abs(d.nightCmPerOrder) / cityMaxAbsCm) * 100)}%`,
                      backgroundColor: d.nightCmPerOrder >= 0 ? c.gain : c.loss,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </ChartCard>

        {/* Custom Day vs Night Economics Face-Off */}
        <ChartCard
          eyebrow="Unit Bridge"
          title="Day vs Night Economics"
          subtitle="Why midnight delivery flips from profit to loss on every order"
          className="xl:col-span-5"
        >
          <div className="space-y-5 pt-1">
            {[
              {
                label: 'Net Revenue / Order',
                night: nightMetrics.netRevPerOrder,
                day: dayMetrics.netRevPerOrder,
                tone: c.accent,
              },
              {
                label: 'Rider Cost / Order',
                night: nightMetrics.riderPerOrder,
                day: dayMetrics.riderPerOrder,
                tone: c.neutral,
              },
              {
                label: 'Night Store Allocation',
                night: nightMetrics.storeCostPerOrder,
                day: dayMetrics.storeCostPerOrder,
                tone: c.loss,
              },
            ].map((row) => (
              <div key={row.label} className="space-y-2">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="font-medium text-ink">{row.label}</span>
                  <span className="font-mono text-ink-muted tabular-nums">
                    Night {formatINR(row.night, 0)} · Day {formatINR(row.day, 0)}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5">
                    <span className="w-10 text-[10.5px] text-ink-muted">Night</span>
                    <div className="flex-1 h-2.5 rounded-full bg-sidebar overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.min(100, (row.night / maxCostBar) * 100)}%`,
                          backgroundColor: row.tone,
                        }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="w-10 text-[10.5px] text-ink-muted">Day</span>
                    <div className="flex-1 h-2.5 rounded-full bg-sidebar overflow-hidden">
                      <div
                        className="h-full rounded-full opacity-55 transition-all duration-300"
                        style={{
                          width: `${Math.min(100, (row.day / maxCostBar) * 100)}%`,
                          backgroundColor: c.gain,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <div className="pt-4 border-t border-line flex items-center justify-between gap-4">
              <div>
                <div className="text-[11px] text-ink-muted">Day-to-Night Margin Spread</div>
                <div className="font-mono text-[22px] font-semibold text-ink tabular-nums mt-0.5">
                  {formatINR(marginGap, 2)}
                  <span className="text-[12px] font-sans font-normal text-ink-muted ml-1">/ order</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('unit-economics')}
                className="text-[12.5px] font-semibold text-accent hover:underline cursor-pointer whitespace-nowrap"
              >
                Full P&amp;L →
              </button>
            </div>
          </div>
        </ChartCard>
      </div>

      {/* 7. HOURLY DEMAND RIBBON WITH NIGHT ZONE HIGHLIGHT */}
      <ChartCard
        eyebrow="Intraday Pattern"
        title="Hourly Order Distribution (IST)"
        subtitle="Shaded region highlights the Night Owl operating window (00:00–03:59 IST); click any band for drill-down"
      >
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={hourlyChartData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid stroke={chartTheme.gridStroke} strokeDasharray="3 3" vertical={false} />
            <ReferenceArea
              x1={hourlyChartData[0]?.shortLabel}
              x2={hourlyChartData[3]?.shortLabel}
              fill={c.accent}
              fillOpacity={0.08}
            />
            <XAxis dataKey="shortLabel" tick={chartTheme.axisTick} axisLine={false} tickLine={false} />
            <YAxis
              tick={chartTheme.axisTick}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${Math.round(v / 1000)}k`}
            />
            <Tooltip
              contentStyle={chartTheme.tooltipStyle}
              labelStyle={chartTheme.tooltipLabelStyle}
              labelFormatter={(_, payload) => payload?.[0]?.payload?.hourBand ?? ''}
              formatter={(value, name) => [
                name === 'Orders' ? formatNumber(Number(value ?? 0)) : formatINRSigned(Number(value ?? 0)),
                String(name ?? ''),
              ]}
            />
            <Bar
              dataKey="orders"
              name="Orders"
              radius={[6, 6, 0, 0]}
              barSize={44}
              cursor="pointer"
              onClick={(entry) => {
                const clickedBand = (entry as { payload?: { hourBand?: string } })?.payload?.hourBand;
                const found = hourRollups.find((h) => h.hourBand === clickedBand);
                if (!found) return;
                onDrilldown({
                  type: 'hour',
                  title: `${found.hourBand} IST`,
                  subtitle: found.isNight ? 'Night Owl Window' : 'Daytime Operating Window',
                  rows: [
                    { label: 'Delivered Orders', value: formatNumber(found.metrics.orders) },
                    { label: 'AOV', value: formatINR(found.metrics.aov, 0) },
                    { label: 'Net Revenue / Order', value: formatINR(found.metrics.netRevPerOrder, 2) },
                    { label: 'Rider Cost / Order', value: formatINR(found.metrics.riderPerOrder, 2) },
                    { label: 'Night Store Cost / Order', value: formatINR(found.metrics.storeCostPerOrder, 2) },
                    {
                      label: 'CM / Order',
                      value: formatINRSigned(found.metrics.cmPerOrder),
                      tone: found.metrics.cmPerOrder >= 0 ? 'gain' : 'loss',
                    },
                    { label: 'On-Time Rate', value: formatPct(found.metrics.onTimeRatePct) },
                  ],
                });
              }}
            >
              {hourlyChartData.map((entry) => (
                <Cell key={entry.hourBand} fill={entry.isNight ? c.accent : c.neutral} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* 8. EDITORIAL BRIEF — NUMBERED SERIF CARDS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {[
          {
            num: '01',
            heading: 'Calculated Findings',
            tone: 'text-gain',
            bullets: [
              'Night orders total 29,343 (16.89% of post-launch delivered orders) with 85.72% repeat rate.',
              'Night contribution margin is −₹21.52/order (~−₹6.31L to −₹6.32L total) vs +₹97.17/order by day.',
              'Free delivery lifted night orders/user by +14.86%, but cut variable CM/user by ₹7.47 (p = 0.020).',
              'City-level economics vary sharply: Hyderabad loses the most per order while Bengaluru nears breakeven.',
            ],
          },
          {
            num: '02',
            heading: 'Assumptions & Limits',
            tone: 'text-accent',
            bullets: [
              'App visits and impressions are absent; experiment conversion is strictly a proxy metric.',
              'Fee-restoration upside assumes control-group behavior scales across the full user base.',
              'Eight post-launch weeks cannot establish long-term retention or daytime spillover effects.',
            ],
          },
          {
            num: '03',
            heading: 'Management Decisions',
            tone: 'text-ink',
            bullets: [
              'End blanket free delivery — weekly demand lift faded from +36.6% to ~0% by Week 16.',
              'Intervene in Hyderabad first and trim low-density 02:00–04:00 dark-store hours.',
              'Test minimum-order-value (MOV) fee waivers selectively in Bengaluru and Mumbai.',
            ],
          },
        ].map((card) => (
          <div key={card.num} className="editorial-card editorial-card-hover rounded-2xl p-6 flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-line/70">
              <span className={`text-[12.5px] font-semibold ${card.tone}`}>{card.heading}</span>
              <span className="font-display text-[28px] font-semibold text-line-strong leading-none">
                {card.num}
              </span>
            </div>
            <ul className="space-y-2.5 text-[13px] text-ink-secondary leading-relaxed">
              {card.bullets.map((b) => (
                <li key={b}>• {b}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
};
