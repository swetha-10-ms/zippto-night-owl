import { ALL_HOUR_BANDS, CITIES, WEEK_META } from '../data/verifiedSnapshot';
import type { CityName, ExperimentGroup, FactSlice, FilterState, HourBand } from '../types/analytics';

export interface AggregateMetrics {
  orders: number;
  gmv: number;
  discounts: number;
  netGmv: number;
  deliveryFee: number;
  netRevenue: number;
  riderCost: number;
  packagingCost: number;
  nightStoreCost: number;
  totalCost: number;
  contributionMargin: number;
  aov: number;
  netRevPerOrder: number;
  riderPerOrder: number;
  packagingPerOrder: number;
  storeCostPerOrder: number;
  discountPerOrder: number;
  deliveryFeePerOrder: number;
  cmPerOrder: number;
  repeatRatePct: number;
  onTimeRatePct: number;
  refundRatePct: number;
  avgDeliveryMins: number;
}

export function applyFilters(facts: FactSlice[], filters: FilterState): FactSlice[] {
  return facts.filter((row) => {
    if (filters.city !== 'All' && row.city !== filters.city) return false;
    if (filters.week !== 'All' && row.week !== filters.week) return false;
    if (filters.experimentGroup !== 'All' && row.experimentGroup !== filters.experimentGroup) return false;
    if (filters.hourBand === 'Night Only' && !row.isNight) return false;
    if (filters.hourBand === 'Day Only' && row.isNight) return false;
    if (
      filters.hourBand !== 'All' &&
      filters.hourBand !== 'Night Only' &&
      filters.hourBand !== 'Day Only' &&
      row.hourBand !== filters.hourBand
    ) {
      return false;
    }
    return true;
  });
}

export function aggregateFacts(rows: FactSlice[]): AggregateMetrics {
  if (rows.length === 0) {
    return {
      orders: 0,
      gmv: 0,
      discounts: 0,
      netGmv: 0,
      deliveryFee: 0,
      netRevenue: 0,
      riderCost: 0,
      packagingCost: 0,
      nightStoreCost: 0,
      totalCost: 0,
      contributionMargin: 0,
      aov: 0,
      netRevPerOrder: 0,
      riderPerOrder: 0,
      packagingPerOrder: 0,
      storeCostPerOrder: 0,
      discountPerOrder: 0,
      deliveryFeePerOrder: 0,
      cmPerOrder: 0,
      repeatRatePct: 0,
      onTimeRatePct: 0,
      refundRatePct: 0,
      avgDeliveryMins: 0,
    };
  }

  let orders = 0;
  let gmv = 0;
  let discounts = 0;
  let deliveryFee = 0;
  let netRevenue = 0;
  let riderCost = 0;
  let packagingCost = 0;
  let nightStoreCost = 0;
  let contributionMargin = 0;
  let repeatOrders = 0;
  let onTimeOrders = 0;
  let refundOrders = 0;
  let deliveryMinsTotal = 0;

  for (const r of rows) {
    orders += r.orders;
    gmv += r.gmv;
    discounts += r.discounts;
    deliveryFee += r.deliveryFee;
    netRevenue += r.netRevenue;
    riderCost += r.riderCost;
    packagingCost += r.packagingCost;
    nightStoreCost += r.nightStoreCost;
    contributionMargin += r.contributionMargin;
    repeatOrders += r.repeatOrders;
    onTimeOrders += r.onTimeOrders;
    refundOrders += r.refundOrders;
    deliveryMinsTotal += r.avgDeliveryMinsTotal;
  }

  const netGmv = gmv - discounts;
  const totalCost = riderCost + packagingCost + nightStoreCost;

  return {
    orders,
    gmv,
    discounts,
    netGmv,
    deliveryFee,
    netRevenue,
    riderCost,
    packagingCost,
    nightStoreCost,
    totalCost,
    contributionMargin,
    aov: orders > 0 ? gmv / orders : 0,
    netRevPerOrder: orders > 0 ? netRevenue / orders : 0,
    riderPerOrder: orders > 0 ? riderCost / orders : 0,
    packagingPerOrder: orders > 0 ? packagingCost / orders : 0,
    storeCostPerOrder: orders > 0 ? nightStoreCost / orders : 0,
    discountPerOrder: orders > 0 ? discounts / orders : 0,
    deliveryFeePerOrder: orders > 0 ? deliveryFee / orders : 0,
    cmPerOrder: orders > 0 ? contributionMargin / orders : 0,
    repeatRatePct: orders > 0 ? (repeatOrders / orders) * 100 : 0,
    onTimeRatePct: orders > 0 ? (onTimeOrders / orders) * 100 : 0,
    refundRatePct: orders > 0 ? (refundOrders / orders) * 100 : 0,
    avgDeliveryMins: orders > 0 ? deliveryMinsTotal / orders : 0,
  };
}

export interface CityRollup {
  city: CityName;
  night: AggregateMetrics;
  day: AggregateMetrics;
  all: AggregateMetrics;
  nightSharePct: number;
  freeNightCmPerOrder: number;
  controlNightCmPerOrder: number;
  freeNightOrders: number;
  controlNightOrders: number;
  status: 'Profitable' | 'Near Breakeven' | 'Loss-Making' | 'Critical Loss';
  recommendation: string;
}

export function computeCityRollups(filteredFacts: FactSlice[]): CityRollup[] {
  return CITIES.map((city) => {
    const cityRows = filteredFacts.filter((r) => r.city === city);
    const nightRows = cityRows.filter((r) => r.isNight);
    const dayRows = cityRows.filter((r) => !r.isNight);
    const all = aggregateFacts(cityRows);
    const night = aggregateFacts(nightRows);
    const day = aggregateFacts(dayRows);
    const freeNight = aggregateFacts(nightRows.filter((r) => r.experimentGroup === 'Free Delivery'));
    const controlNight = aggregateFacts(nightRows.filter((r) => r.experimentGroup === 'Control'));

    let status: CityRollup['status'] = 'Near Breakeven';
    let recommendation = 'Run targeted delivery fee & MOV tests';

    if (night.orders === 0) {
      status = 'Near Breakeven';
      recommendation = 'No night orders in active filter slice';
    } else if (night.cmPerOrder >= 5) {
      status = 'Profitable';
      recommendation = 'Maintain night ops; optimize rider batching';
    } else if (night.cmPerOrder >= -15) {
      status = 'Near Breakeven';
      recommendation = 'Restore night delivery fee & raise minimum basket';
    } else if (night.cmPerOrder >= -38) {
      status = 'Loss-Making';
      recommendation = 'Trim 02:00–04:00 store hours & consolidate dark stores';
    } else {
      status = 'Critical Loss';
      recommendation = 'Pause blanket free delivery; evaluate store-night pause';
    }

    return {
      city,
      night,
      day,
      all,
      nightSharePct: all.orders > 0 ? (night.orders / all.orders) * 100 : 0,
      freeNightCmPerOrder: freeNight.cmPerOrder,
      controlNightCmPerOrder: controlNight.cmPerOrder,
      freeNightOrders: freeNight.orders,
      controlNightOrders: controlNight.orders,
      status,
      recommendation,
    };
  });
}

export interface HourRollup {
  hourBand: HourBand;
  isNight: boolean;
  metrics: AggregateMetrics;
}

export function computeHourRollups(filteredFacts: FactSlice[]): HourRollup[] {
  return ALL_HOUR_BANDS.map((hourBand) => {
    const rows = filteredFacts.filter((r) => r.hourBand === hourBand);
    return {
      hourBand,
      isNight: rows.some((r) => r.isNight) || hourBand.startsWith('00:') || hourBand.startsWith('01:') || hourBand.startsWith('02:') || hourBand.startsWith('03:'),
      metrics: aggregateFacts(rows),
    };
  });
}

export interface WeekRollup {
  week: number;
  label: string;
  dateRange: string;
  night: AggregateMetrics;
  day: AggregateMetrics;
  all: AggregateMetrics;
  nightSharePct: number;
  freeNightOrders: number;
  controlNightOrders: number;
  freeNightCmPerOrder: number;
  controlNightCmPerOrder: number;
  observedLiftPct: number;
}

export function computeWeekRollups(filteredFacts: FactSlice[]): WeekRollup[] {
  return WEEK_META.map((wm) => {
    const rows = filteredFacts.filter((r) => r.week === wm.week);
    const nightRows = rows.filter((r) => r.isNight);
    const dayRows = rows.filter((r) => !r.isNight);
    const freeNight = aggregateFacts(nightRows.filter((r) => r.experimentGroup === 'Free Delivery'));
    const controlNight = aggregateFacts(nightRows.filter((r) => r.experimentGroup === 'Control'));
    const all = aggregateFacts(rows);
    const night = aggregateFacts(nightRows);
    const day = aggregateFacts(dayRows);

    const observedLiftPct =
      controlNight.orders > 0
        ? ((freeNight.orders - controlNight.orders) / controlNight.orders) * 100
        : 0;

    return {
      week: wm.week,
      label: wm.shortLabel,
      dateRange: wm.dateRange,
      night,
      day,
      all,
      nightSharePct: all.orders > 0 ? (night.orders / all.orders) * 100 : 0,
      freeNightOrders: freeNight.orders,
      controlNightOrders: controlNight.orders,
      freeNightCmPerOrder: freeNight.cmPerOrder,
      controlNightCmPerOrder: controlNight.cmPerOrder,
      observedLiftPct,
    };
  });
}

export function computeGroupComparison(filteredFacts: FactSlice[]): Record<ExperimentGroup, AggregateMetrics> {
  return {
    'Free Delivery': aggregateFacts(filteredFacts.filter((r) => r.experimentGroup === 'Free Delivery')),
    Control: aggregateFacts(filteredFacts.filter((r) => r.experimentGroup === 'Control')),
  };
}

export function countActiveFilters(filters: FilterState): number {
  let count = 0;
  if (filters.city !== 'All') count += 1;
  if (filters.hourBand !== 'All') count += 1;
  if (filters.week !== 'All') count += 1;
  if (filters.experimentGroup !== 'All') count += 1;
  return count;
}
