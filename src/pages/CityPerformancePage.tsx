import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import { ChartCard } from '../components/ChartCard';
import { type ColumnDef, DataTable } from '../components/DataTable';
import { useTheme } from '../context/ThemeContext';
import type { DrilldownPayload, FactSlice } from '../types/analytics';
import { type CityRollup, computeCityRollups } from '../utils/calculations';
import {
  formatINR,
  formatINRSigned,
  formatLakhsSigned,
  formatNumber,
  formatPct,
} from '../utils/formatters';

interface CityPerformancePageProps {
  filteredFacts: FactSlice[];
  onDrilldown: (payload: DrilldownPayload) => void;
}

const STATUS_CLASS: Record<CityRollup['status'], string> = {
  Profitable: 'text-gain',
  'Near Breakeven': 'text-neutral-series',
  'Loss-Making': 'text-accent',
  'Critical Loss': 'text-loss',
};

export const CityPerformancePage: React.FC<CityPerformancePageProps> = ({
  filteredFacts,
  onDrilldown,
}) => {
  const { chartTheme } = useTheme();
  const c = chartTheme.colors;

  const cityRollups = useMemo(() => computeCityRollups(filteredFacts), [filteredFacts]);
  const rankedCities = useMemo(
    () => [...cityRollups].sort((a, b) => b.night.cmPerOrder - a.night.cmPerOrder),
    [cityRollups]
  );
  const activeCities = rankedCities.filter((item) => item.night.orders > 0);

  const cityIdentity: Record<string, string> = {
    Bengaluru: c.gain,
    Mumbai: c.neutral,
    Gurugram: c.accent,
    Hyderabad: c.loss,
  };

  const maxAbsCm = Math.max(
    ...activeCities.map((item) => Math.abs(item.night.cmPerOrder)),
    10
  );

  const minOrders = activeCities.length > 0 ? Math.min(...activeCities.map((x) => x.night.orders)) * 0.75 : 0;
  const maxOrders = activeCities.length > 0 ? Math.max(...activeCities.map((x) => x.night.orders)) * 1.15 : 10000;

  const volumeVsMargin = activeCities.map((item) => ({
    city: item.city,
    orders: item.night.orders,
    cmPerOrder: Number(item.night.cmPerOrder.toFixed(2)),
    aov: Number(item.night.aov.toFixed(0)),
    color: cityIdentity[item.city] ?? c.neutral,
  }));

  const scenarioData = activeCities.map((item) => ({
    city: item.city,
    freeCm: Number(item.freeNightCmPerOrder.toFixed(2)),
    controlCm: Number(item.controlNightCmPerOrder.toFixed(2)),
  }));

  const openCityDrilldown = (item: CityRollup) => {
    onDrilldown({
      type: 'city',
      title: `${item.city} — Night Performance`,
      subtitle: `${item.status} · Night Share ${formatPct(item.nightSharePct, 1)}`,
      rows: [
        { label: 'Night Orders', value: formatNumber(item.night.orders) },
        { label: 'Night AOV', value: formatINR(item.night.aov, 0) },
        {
          label: 'Night CM / Order',
          value: formatINRSigned(item.night.cmPerOrder),
          tone: item.night.cmPerOrder >= 0 ? 'gain' : 'loss',
        },
        {
          label: 'Total Night CM',
          value: formatLakhsSigned(item.night.contributionMargin),
          tone: item.night.contributionMargin >= 0 ? 'gain' : 'loss',
        },
        {
          label: 'Free Delivery CM / Order',
          value: formatINRSigned(item.freeNightCmPerOrder),
          tone: item.freeNightCmPerOrder >= 0 ? 'gain' : 'loss',
        },
        {
          label: 'Control CM / Order',
          value: formatINRSigned(item.controlNightCmPerOrder),
          tone: item.controlNightCmPerOrder >= 0 ? 'gain' : 'loss',
        },
        { label: 'Night Refund Rate', value: formatPct(item.night.refundRatePct) },
        { label: 'Night On-Time Rate', value: formatPct(item.night.onTimeRatePct) },
      ],
      note: item.recommendation,
    });
  };

  const columns: ColumnDef<CityRollup>[] = [
    {
      key: 'city',
      label: 'City',
      sortable: true,
      sortValue: (r) => r.city,
      render: (r) => (
        <span className="inline-flex items-center gap-2 font-medium text-ink">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: cityIdentity[r.city] ?? c.neutral }}
          />
          {r.city}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      sortValue: (r) => r.status,
      render: (r) => <span className={`font-semibold ${STATUS_CLASS[r.status]}`}>{r.status}</span>,
    },
    { key: 'orders', label: 'Night Orders', align: 'right', sortable: true, sortValue: (r) => r.night.orders, render: (r) => formatNumber(r.night.orders) },
    { key: 'aov', label: 'AOV', align: 'right', sortable: true, sortValue: (r) => r.night.aov, render: (r) => formatINR(r.night.aov, 0) },
    {
      key: 'cmPerOrder',
      label: 'CM / Order',
      align: 'right',
      sortable: true,
      sortValue: (r) => r.night.cmPerOrder,
      render: (r) => (
        <span className={r.night.cmPerOrder >= 0 ? 'text-gain font-semibold' : 'text-loss font-semibold'}>
          {formatINRSigned(r.night.cmPerOrder)}
        </span>
      ),
    },
    {
      key: 'totalCm',
      label: 'Total CM',
      align: 'right',
      sortable: true,
      sortValue: (r) => r.night.contributionMargin,
      render: (r) => (
        <span className={r.night.contributionMargin >= 0 ? 'text-gain font-medium' : 'text-loss font-medium'}>
          {formatLakhsSigned(r.night.contributionMargin)}
        </span>
      ),
    },
    { key: 'refund', label: 'Refund %', align: 'right', sortable: true, sortValue: (r) => r.night.refundRatePct, render: (r) => formatPct(r.night.refundRatePct) },
    { key: 'ontime', label: 'On-Time %', align: 'right', sortable: true, sortValue: (r) => r.night.onTimeRatePct, render: (r) => formatPct(r.night.onTimeRatePct) },
    {
      key: 'freeCm',
      label: 'Free Deliv. CM',
      align: 'right',
      sortable: true,
      sortValue: (r) => r.freeNightCmPerOrder,
      render: (r) => (
        <span className={r.freeNightCmPerOrder >= 0 ? 'text-gain font-medium' : 'text-loss font-medium'}>
          {formatINRSigned(r.freeNightCmPerOrder)}
        </span>
      ),
    },
    {
      key: 'controlCm',
      label: 'Control CM',
      align: 'right',
      sortable: true,
      sortValue: (r) => r.controlNightCmPerOrder,
      render: (r) => (
        <span className={r.controlNightCmPerOrder >= 0 ? 'text-gain font-medium' : 'text-loss font-medium'}>
          {formatINRSigned(r.controlNightCmPerOrder)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11.5px] font-semibold text-accent tracking-wide mb-1">
            Regional Portfolio
          </div>
          <h1 className="font-display text-[30px] lg:text-[34px] font-semibold text-ink leading-tight">
            City Performance Scoreboard
          </h1>
          <p className="text-[13.5px] text-ink-secondary mt-1 max-w-2xl">
            Ranked market economics guiding where to maintain, optimize, or pause late-night grocery operations.
          </p>
        </div>
        <div className="text-[12px] text-ink-muted">Click any city card or row for drill-down</div>
      </div>

      {/* 4-City Ranked 3D Scoreboard */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {rankedCities.map((item, idx) => (
          <div key={item.city} className="kpi-3d-shell">
            <button
              type="button"
              onClick={() => openCityDrilldown(item)}
              className={`kpi-3d-card ${
                item.night.cmPerOrder >= 0 ? 'kpi-tone-gain' : idx === rankedCities.length - 1 ? 'kpi-tone-loss' : 'kpi-tone-accent'
              } w-full h-full text-left rounded-2xl p-5 flex flex-col justify-between gap-4 cursor-pointer`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-2 font-display text-[20px] font-semibold text-ink">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: cityIdentity[item.city] ?? c.neutral }}
                    />
                    {item.city}
                  </span>
                  <div className={`text-[11.5px] font-semibold mt-0.5 ${STATUS_CLASS[item.status]}`}>
                    {item.status}
                  </div>
                </div>
                <span className="font-display text-[28px] font-semibold text-line-strong leading-none">
                  0{idx + 1}
                </span>
              </div>

              <div>
                <div className="text-[11px] text-ink-muted">Night CM / Order</div>
                <div
                  className={`font-mono text-[28px] font-semibold mt-0.5 tabular-nums ${
                    item.night.cmPerOrder >= 0 ? 'text-gain' : 'text-loss'
                  }`}
                >
                  {formatINRSigned(item.night.cmPerOrder)}
                </div>
                <div className="h-1.5 w-full rounded-full bg-sidebar overflow-hidden mt-2.5">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.max(8, (Math.abs(item.night.cmPerOrder) / maxAbsCm) * 100)}%`,
                      backgroundColor: item.night.cmPerOrder >= 0 ? c.gain : c.loss,
                    }}
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-line/70 space-y-1.5">
                <div className="flex items-center justify-between text-[12px] font-mono tabular-nums text-ink-secondary">
                  <span>{formatNumber(item.night.orders)} orders</span>
                  <span>{formatPct(item.night.onTimeRatePct, 1)} SLA</span>
                </div>
                <p className="text-[12px] text-ink-muted leading-snug">{item.recommendation}</p>
              </div>
            </button>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <ChartCard
          eyebrow="Portfolio Map"
          title="Night Volume vs Unit Margin Quadrant"
          subtitle="Shaded region marks loss-making markets below ₹0 CM/order; bubble size reflects AOV"
        >
          <ResponsiveContainer width="100%" height={295}>
            <ScatterChart margin={{ top: 14, right: 20, left: 0, bottom: 8 }}>
              <CartesianGrid stroke={chartTheme.gridStroke} strokeDasharray="3 3" />
              <ReferenceArea x1={minOrders} x2={maxOrders} y1={-80} y2={0} fill={c.loss} fillOpacity={0.07} />
              <XAxis
                type="number"
                dataKey="orders"
                name="Night Orders"
                domain={[minOrders, maxOrders]}
                tick={chartTheme.axisTick}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `${(v / 1000).toFixed(1)}k`}
              />
              <YAxis
                type="number"
                dataKey="cmPerOrder"
                name="CM / Order"
                tick={chartTheme.axisTick}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `₹${v}`}
              />
              <ZAxis type="number" dataKey="aov" range={[280, 740]} name="AOV" />
              <ReferenceLine y={0} stroke={chartTheme.zeroStroke} strokeWidth={1.5} />
              <Tooltip
                cursor={{ strokeDasharray: '3 3', stroke: chartTheme.zeroStroke }}
                contentStyle={chartTheme.tooltipStyle}
                labelStyle={chartTheme.tooltipLabelStyle}
                formatter={(value, name) => {
                  const num = Number(value ?? 0);
                  const label = String(name ?? '');
                  if (label === 'Night Orders') return [formatNumber(num), label];
                  if (label === 'CM / Order') return [formatINRSigned(num), label];
                  if (label === 'AOV') return [formatINR(num), label];
                  return [String(value ?? ''), label];
                }}
                labelFormatter={(_, payload) => payload?.[0]?.payload?.city ?? ''}
              />
              <Scatter
                name="Cities"
                data={volumeVsMargin}
                cursor="pointer"
                onClick={(entry) => {
                  const clickedCity = (entry as { payload?: { city?: string } })?.payload?.city;
                  const found = cityRollups.find((item) => item.city === clickedCity);
                  if (found) openCityDrilldown(found);
                }}
              >
                {volumeVsMargin.map((d) => (
                  <Cell key={d.city} fill={d.color} />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          eyebrow="Scenario Economics"
          title="Free Delivery vs Control by City"
          subtitle="Night CM per order comparing waived vs standard delivery fees"
        >
          <ResponsiveContainer width="100%" height={295}>
            <BarChart data={scenarioData} margin={{ top: 14, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid stroke={chartTheme.gridStroke} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="city" tick={chartTheme.axisTick} axisLine={false} tickLine={false} />
              <YAxis tick={chartTheme.axisTick} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}`} />
              <ReferenceLine y={0} stroke={chartTheme.zeroStroke} strokeWidth={1.5} />
              <Tooltip
                contentStyle={chartTheme.tooltipStyle}
                labelStyle={chartTheme.tooltipLabelStyle}
                formatter={(v, n) => [formatINRSigned(Number(v ?? 0)), String(n ?? '')]}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="freeCm" name="Free Delivery CM/Order" fill={c.loss} radius={[5, 5, 0, 0]} />
              <Bar dataKey="controlCm" name="Control CM/Order" fill={c.gain} radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Table */}
      <ChartCard
        eyebrow="Market Ledger"
        title="City Performance Comparison Table"
        subtitle="Sortable view with consistent city identity markers"
      >
        <DataTable
          rows={cityRollups}
          columns={columns}
          rowKey={(r) => r.city}
          searchPlaceholder="Search city or status…"
          searchAccessor={(r) => `${r.city} ${r.status}`}
          onRowClick={openCityDrilldown}
          defaultSortKey="cmPerOrder"
          defaultSortDir="asc"
        />
      </ChartCard>
    </div>
  );
};
