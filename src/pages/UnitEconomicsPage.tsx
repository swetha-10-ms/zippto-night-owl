import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ReferenceArea,
  ReferenceLine,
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
import {
  aggregateFacts,
  computeCityRollups,
  computeGroupComparison,
  computeHourRollups,
} from '../utils/calculations';
import {
  formatINR,
  formatINRSigned,
  formatLakhs,
  formatLakhsSigned,
  formatNumber,
} from '../utils/formatters';

interface UnitEconomicsPageProps {
  filteredFacts: FactSlice[];
}

type SegmentScope = 'night' | 'all' | 'day';

export const UnitEconomicsPage: React.FC<UnitEconomicsPageProps> = ({ filteredFacts }) => {
  const { chartTheme } = useTheme();
  const c = chartTheme.colors;
  const [scope, setScope] = useState<SegmentScope>('night');

  const scopedFacts = useMemo(() => {
    if (scope === 'night') return filteredFacts.filter((r) => r.isNight);
    if (scope === 'day') return filteredFacts.filter((r) => !r.isNight);
    return filteredFacts;
  }, [filteredFacts, scope]);

  const metrics = useMemo(() => aggregateFacts(scopedFacts), [scopedFacts]);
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
  const groupComparison = useMemo(
    () => computeGroupComparison(filteredFacts.filter((r) => r.isNight)),
    [filteredFacts]
  );

  const breakdownData = [
    { item: 'Net Revenue', amount: Number(metrics.netRevPerOrder.toFixed(2)), fill: c.accent },
    { item: 'Rider Cost', amount: -Number(metrics.riderPerOrder.toFixed(2)), fill: c.neutral },
    { item: 'Packaging', amount: -Number(metrics.packagingPerOrder.toFixed(2)), fill: c.muted },
    { item: 'Store Cost', amount: -Number(metrics.storeCostPerOrder.toFixed(2)), fill: c.loss },
    {
      item: 'CM / Order',
      amount: Number(metrics.cmPerOrder.toFixed(2)),
      fill: metrics.cmPerOrder >= 0 ? c.gain : c.loss,
    },
  ];

  const hourlyCmData = hourRollups.map((h) => ({
    label: h.hourBand.replace(':00–', '–').replace(':59', '').replace(':00', ''),
    hourBand: h.hourBand,
    cmPerOrder: Number(h.metrics.cmPerOrder.toFixed(2)),
    isNight: h.isNight,
  }));

  const cityCompareData = cityRollups.map((item) => ({
    city: item.city,
    nightCm: Number(item.night.cmPerOrder.toFixed(2)),
    dayCm: Number(item.day.cmPerOrder.toFixed(2)),
    nightTotalLakhs: Number((item.night.contributionMargin / 100000).toFixed(2)),
  }));

  const freeVsControlData = [
    {
      metric: 'Net Revenue',
      free: Number(groupComparison['Free Delivery'].netRevPerOrder.toFixed(2)),
      control: Number(groupComparison.Control.netRevPerOrder.toFixed(2)),
    },
    {
      metric: 'Rider Cost',
      free: Number(groupComparison['Free Delivery'].riderPerOrder.toFixed(2)),
      control: Number(groupComparison.Control.riderPerOrder.toFixed(2)),
    },
    {
      metric: 'CM / Order',
      free: Number(groupComparison['Free Delivery'].cmPerOrder.toFixed(2)),
      control: Number(groupComparison.Control.cmPerOrder.toFixed(2)),
    },
  ];

  const tableRows = useMemo(() => {
    const groups: Array<{
      id: string;
      city: string;
      segment: string;
      orders: number;
      gmv: number;
      discounts: number;
      netGmv: number;
      netRevenue: number;
      riderCost: number;
      packagingCost: number;
      nightStoreCost: number;
      cmTotal: number;
      cmPerOrder: number;
    }> = [];

    for (const item of cityRollups) {
      if (item.night.orders > 0) {
        groups.push({
          id: `${item.city}-Night`,
          city: item.city,
          segment: 'Night',
          orders: item.night.orders,
          gmv: item.night.gmv,
          discounts: item.night.discounts,
          netGmv: item.night.netGmv,
          netRevenue: item.night.netRevenue,
          riderCost: item.night.riderCost,
          packagingCost: item.night.packagingCost,
          nightStoreCost: item.night.nightStoreCost,
          cmTotal: item.night.contributionMargin,
          cmPerOrder: item.night.cmPerOrder,
        });
      }
      if (item.day.orders > 0) {
        groups.push({
          id: `${item.city}-Day`,
          city: item.city,
          segment: 'Day',
          orders: item.day.orders,
          gmv: item.day.gmv,
          discounts: item.day.discounts,
          netGmv: item.day.netGmv,
          netRevenue: item.day.netRevenue,
          riderCost: item.day.riderCost,
          packagingCost: item.day.packagingCost,
          nightStoreCost: item.day.nightStoreCost,
          cmTotal: item.day.contributionMargin,
          cmPerOrder: item.day.cmPerOrder,
        });
      }
    }
    return groups;
  }, [cityRollups]);

  const columns: ColumnDef<(typeof tableRows)[number]>[] = [
    { key: 'city', label: 'City', sortable: true, sortValue: (r) => r.city, render: (r) => <span className="font-medium text-ink">{r.city}</span> },
    { key: 'segment', label: 'Window', sortable: true, sortValue: (r) => r.segment, render: (r) => <span className={r.segment === 'Night' ? 'text-accent font-medium' : 'text-neutral-series font-medium'}>{r.segment}</span> },
    { key: 'orders', label: 'Orders', align: 'right', sortable: true, sortValue: (r) => r.orders, render: (r) => formatNumber(r.orders) },
    { key: 'gmv', label: 'GMV', align: 'right', sortable: true, sortValue: (r) => r.gmv, render: (r) => formatLakhs(r.gmv, 1) },
    { key: 'discounts', label: 'Discounts', align: 'right', sortable: true, sortValue: (r) => r.discounts, render: (r) => formatLakhs(r.discounts, 1) },
    { key: 'netGmv', label: 'Net GMV', align: 'right', sortable: true, sortValue: (r) => r.netGmv, render: (r) => formatLakhs(r.netGmv, 1) },
    { key: 'netRevenue', label: 'Net Revenue', align: 'right', sortable: true, sortValue: (r) => r.netRevenue, render: (r) => formatLakhs(r.netRevenue, 1) },
    { key: 'riderCost', label: 'Rider Cost', align: 'right', sortable: true, sortValue: (r) => r.riderCost, render: (r) => formatLakhs(r.riderCost, 1) },
    { key: 'packagingCost', label: 'Packaging', align: 'right', sortable: true, sortValue: (r) => r.packagingCost, render: (r) => formatLakhs(r.packagingCost, 1) },
    { key: 'nightStoreCost', label: 'Night Store', align: 'right', sortable: true, sortValue: (r) => r.nightStoreCost, render: (r) => formatLakhs(r.nightStoreCost, 1) },
    {
      key: 'cmTotal',
      label: 'Total CM',
      align: 'right',
      sortable: true,
      sortValue: (r) => r.cmTotal,
      render: (r) => (
        <span className={r.cmTotal >= 0 ? 'text-gain font-medium' : 'text-loss font-medium'}>
          {formatLakhsSigned(r.cmTotal)}
        </span>
      ),
    },
    {
      key: 'cmPerOrder',
      label: 'CM / Order',
      align: 'right',
      sortable: true,
      sortValue: (r) => r.cmPerOrder,
      render: (r) => (
        <span className={r.cmPerOrder >= 0 ? 'text-gain font-medium' : 'text-loss font-medium'}>
          {formatINRSigned(r.cmPerOrder)} ({r.cmPerOrder >= 0 ? 'Profit' : 'Loss'})
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* P&L Hero Header with live Per-Order Equation Deck */}
      <section className="editorial-hero rounded-3xl p-6 lg:p-7 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-[11.5px] font-semibold text-accent tracking-wide mb-1.5">
              Financial Breakdown
            </div>
            <h1 className="font-display text-[30px] lg:text-[34px] font-semibold text-ink leading-tight">
              Unit Economics &amp; Margin Bridge
            </h1>
            <p className="text-[13.5px] text-ink-secondary mt-1.5 max-w-2xl">
              Per-order accounting identity across take-rate revenue, delivery fees, fulfillment costs, and allocated store-night overhead (₹2,300/store-night).
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-sidebar border border-line rounded-xl">
            {([
              { id: 'night', label: 'Night Only' },
              { id: 'day', label: 'Day Only' },
              { id: 'all', label: 'All Filtered' },
            ] as Array<{ id: SegmentScope; label: string }>).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setScope(tab.id)}
                className={`px-3.5 py-1.5 text-[12.5px] font-medium rounded-lg whitespace-nowrap transition-all cursor-pointer ${
                  scope === tab.id
                    ? 'bg-surface text-accent shadow-sm border border-accent-border'
                    : 'text-ink-secondary hover:text-ink border border-transparent'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Visual Live Per-Order Equation Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {[
            { label: 'Net Revenue', val: formatINR(metrics.netRevPerOrder, 2), sign: 'Inflow', tone: 'text-accent' },
            { label: 'Rider Payout', val: `−${formatINR(metrics.riderPerOrder, 2)}`, sign: 'Fulfillment', tone: 'text-neutral-series' },
            { label: 'Packaging', val: `−${formatINR(metrics.packagingPerOrder, 2)}`, sign: 'Variable', tone: 'text-ink-secondary' },
            { label: 'Night Store', val: `−${formatINR(metrics.storeCostPerOrder, 2)}`, sign: 'Fixed alloc.', tone: 'text-loss' },
            {
              label: '= Contribution / Order',
              val: formatINRSigned(metrics.cmPerOrder),
              sign: metrics.cmPerOrder >= 0 ? 'Profitable' : 'Loss-making',
              tone: metrics.cmPerOrder >= 0 ? 'text-gain' : 'text-loss',
            },
          ].map((item, idx) => (
            <div
              key={item.label}
              className={`rounded-xl p-3.5 border ${
                idx === 4
                  ? metrics.cmPerOrder >= 0
                    ? 'bg-gain-soft border-gain-border'
                    : 'bg-loss-soft border-loss-border'
                  : 'bg-surface/80 border-line'
              }`}
            >
              <div className="text-[11px] text-ink-muted">{item.sign}</div>
              <div className={`font-mono text-[19px] font-semibold mt-1 tabular-nums ${item.tone}`}>
                {item.val}
              </div>
              <div className="text-[11.5px] font-medium text-ink-secondary mt-0.5">{item.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Monument Totals + Compact Financial Rail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6">
          <KpiCard
            label="Contribution Margin (Total)"
            value={formatLakhsSigned(metrics.contributionMargin)}
            tone={metrics.contributionMargin >= 0 ? 'gain' : 'loss'}
            statusText={metrics.contributionMargin >= 0 ? 'Healthy' : 'Loss-making'}
            featured
            sublabel={`Across ${formatNumber(metrics.orders)} delivered orders · Net Rev ${formatLakhs(metrics.netRevenue)} vs Cost ${formatLakhs(metrics.totalCost)}`}
          />
        </div>
        <div className="lg:col-span-6">
          <KpiCard
            label="Contribution Margin / Order"
            value={formatINRSigned(metrics.cmPerOrder)}
            tone={metrics.cmPerOrder >= 0 ? 'gain' : 'loss'}
            statusText={metrics.cmPerOrder >= 0 ? 'Profitable' : 'Loss-making'}
            featured
            sublabel={`Night: ${formatINRSigned(nightMetrics.cmPerOrder)}/order · Day: ${formatINRSigned(dayMetrics.cmPerOrder)}/order`}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-3.5">
        <KpiCard label="GMV" value={formatLakhs(metrics.gmv, 1)} compact sublabel={`AOV ${formatINR(metrics.aov, 0)}`} />
        <KpiCard label="Discounts" value={formatLakhs(metrics.discounts, 1)} tone="accent" compact sublabel={`${formatINR(metrics.discountPerOrder, 0)}/ord`} />
        <KpiCard label="Net GMV" value={formatLakhs(metrics.netGmv, 1)} compact sublabel="After promo" />
        <KpiCard label="Net Revenue" value={formatLakhs(metrics.netRevenue, 1)} tone="accent" compact sublabel="22% + fee" />
        <KpiCard label="Rider Cost" value={formatLakhs(metrics.riderCost, 1)} tone="neutral" compact sublabel={`${formatINR(metrics.riderPerOrder, 0)}/ord`} />
        <KpiCard label="Packaging" value={formatLakhs(metrics.packagingCost, 1)} compact sublabel={`${formatINR(metrics.packagingPerOrder, 0)}/ord`} />
        <KpiCard label="Store Cost" value={formatLakhs(metrics.nightStoreCost, 1)} tone={metrics.nightStoreCost > 0 ? 'loss' : 'default'} compact sublabel={`${formatINR(metrics.storeCostPerOrder, 0)}/ord`} />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <ChartCard
          eyebrow="Per-Order Bridge"
          title="Revenue & Cost Breakdown per Order"
          subtitle={`Waterfall components for ${scope === 'night' ? 'Night' : scope === 'day' ? 'Day' : 'All Filtered'} orders`}
        >
          <ResponsiveContainer width="100%" height={295}>
            <BarChart data={breakdownData} margin={{ top: 14, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid stroke={chartTheme.gridStroke} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="item" tick={chartTheme.axisTick} axisLine={false} tickLine={false} />
              <YAxis tick={chartTheme.axisTick} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}`} />
              <ReferenceLine y={0} stroke={chartTheme.zeroStroke} strokeWidth={1.5} />
              <Tooltip
                contentStyle={chartTheme.tooltipStyle}
                labelStyle={chartTheme.tooltipLabelStyle}
                formatter={(value) => [formatINRSigned(Number(value ?? 0)), 'Per Order']}
              />
              <Bar dataKey="amount" name="Amount / Order" radius={[6, 6, 0, 0]} barSize={50}>
                {breakdownData.map((d) => (
                  <Cell key={d.item} fill={d.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          eyebrow="Hourly Erosion"
          title="Contribution Margin Curve by Hour Band"
          subtitle="Shaded region isolates Night Owl hours (00:00–03:59 IST) absorbing fixed store overhead"
        >
          <ResponsiveContainer width="100%" height={295}>
            <AreaChart data={hourlyCmData} margin={{ top: 14, right: 16, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="cmHourGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={c.gain} stopOpacity={0.35} />
                  <stop offset="70%" stopColor={c.loss} stopOpacity={0.18} />
                  <stop offset="100%" stopColor={c.loss} stopOpacity={0.40} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={chartTheme.gridStroke} strokeDasharray="3 3" vertical={false} />
              <ReferenceArea
                x1={hourlyCmData[0]?.label}
                x2={hourlyCmData[3]?.label}
                fill={c.loss}
                fillOpacity={0.09}
              />
              <XAxis dataKey="label" tick={chartTheme.axisTick} axisLine={false} tickLine={false} />
              <YAxis tick={chartTheme.axisTick} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}`} />
              <ReferenceLine y={0} stroke={chartTheme.zeroStroke} strokeWidth={1.5} />
              <Tooltip
                contentStyle={chartTheme.tooltipStyle}
                labelStyle={chartTheme.tooltipLabelStyle}
                labelFormatter={(_, payload) => payload?.[0]?.payload?.hourBand ?? ''}
                formatter={(value) => [formatINRSigned(Number(value ?? 0)), 'CM / Order']}
              />
              <Area
                type="monotone"
                dataKey="cmPerOrder"
                name="CM / Order"
                stroke={c.accent}
                strokeWidth={2.5}
                fill="url(#cmHourGrad)"
                dot={{ r: 4, fill: c.accent, strokeWidth: 0 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <ChartCard eyebrow="Window Gap" title="Night vs Day CM / Order" subtitle="Gap across all four markets">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={cityCompareData} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid stroke={chartTheme.gridStroke} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="city" tick={chartTheme.axisTick} axisLine={false} tickLine={false} />
              <YAxis tick={chartTheme.axisTick} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}`} />
              <ReferenceLine y={0} stroke={chartTheme.zeroStroke} strokeWidth={1.25} />
              <Tooltip
                contentStyle={chartTheme.tooltipStyle}
                labelStyle={chartTheme.tooltipLabelStyle}
                formatter={(v, n) => [formatINRSigned(Number(v ?? 0)), String(n ?? '')]}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="dayCm" name="Day CM" fill={c.gain} radius={[5, 5, 0, 0]} />
              <Bar dataKey="nightCm" name="Night CM" fill={c.loss} radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard eyebrow="P&L Total" title="Night Contribution by City" subtitle="Aggregate profit / loss (₹ Lakhs)">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={cityCompareData} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid stroke={chartTheme.gridStroke} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="city" tick={chartTheme.axisTick} axisLine={false} tickLine={false} />
              <YAxis tick={chartTheme.axisTick} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}L`} />
              <ReferenceLine y={0} stroke={chartTheme.zeroStroke} strokeWidth={1.25} />
              <Tooltip
                contentStyle={chartTheme.tooltipStyle}
                labelStyle={chartTheme.tooltipLabelStyle}
                formatter={(v) => {
                  const num = Number(v ?? 0);
                  return [`${num >= 0 ? '+' : '−'}₹${Math.abs(num).toFixed(2)}L`, 'Night CM Total'];
                }}
              />
              <Bar dataKey="nightTotalLakhs" name="Night CM (₹L)" radius={[5, 5, 0, 0]} barSize={38}>
                {cityCompareData.map((d) => (
                  <Cell key={d.city} fill={d.nightTotalLakhs >= 0 ? c.gain : c.loss} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard eyebrow="Fee Regime" title="Free Delivery vs Control" subtitle="Per-order night economics">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={freeVsControlData} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid stroke={chartTheme.gridStroke} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="metric" tick={chartTheme.axisTick} axisLine={false} tickLine={false} />
              <YAxis tick={chartTheme.axisTick} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}`} />
              <ReferenceLine y={0} stroke={chartTheme.zeroStroke} strokeWidth={1.25} />
              <Tooltip
                contentStyle={chartTheme.tooltipStyle}
                labelStyle={chartTheme.tooltipLabelStyle}
                formatter={(v, n) => [formatINRSigned(Number(v ?? 0)), String(n ?? '')]}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="free" name="Free Delivery" fill={c.loss} radius={[5, 5, 0, 0]} />
              <Bar dataKey="control" name="Control" fill={c.neutral} radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Ledger Table */}
      <ChartCard
        eyebrow="Full Ledger"
        title="City & Window Financial Ledger"
        subtitle="Sortable P&L view; profit and loss margins are explicitly labeled"
      >
        <DataTable
          rows={tableRows}
          columns={columns}
          rowKey={(r) => r.id}
          searchPlaceholder="Search city or window…"
          searchAccessor={(r) => `${r.city} ${r.segment}`}
          defaultSortKey="cmPerOrder"
          defaultSortDir="asc"
        />
      </ChartCard>
    </div>
  );
};
