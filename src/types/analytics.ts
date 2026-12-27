export type PageId =
  | 'overview'
  | 'unit-economics'
  | 'experiment'
  | 'city-performance'
  | 'operations'
  | 'data-quality';

export type CityName = 'Bengaluru' | 'Mumbai' | 'Gurugram' | 'Hyderabad';

export type ExperimentGroup = 'Free Delivery' | 'Control';

export type PeriodSegment = 'Night' | 'Day';

export type HourBand =
  | '00:00–00:59'
  | '01:00–01:59'
  | '02:00–02:59'
  | '03:00–03:59'
  | '04:00–07:59'
  | '08:00–11:59'
  | '12:00–15:59'
  | '16:00–19:59'
  | '20:00–23:59';

export interface FilterState {
  city: 'All' | CityName;
  hourBand: 'All' | 'Night Only' | 'Day Only' | HourBand;
  week: 'All' | number;
  experimentGroup: 'All' | ExperimentGroup;
}

/**
 * Aggregated fact grain (City x Week x HourBand x ExperimentGroup)
 * Allows instant cross-filtering across all 6 pages without browser memory bloat,
 * and can also be constructed dynamically from an uploaded orders_clean.csv file.
 */
export interface FactSlice {
  city: CityName;
  week: number; // 9..16 (8 post-launch weeks starting 28 Sep 2026)
  weekLabel: string; // e.g., "W9 (28 Sep)"
  hourBand: HourBand;
  isNight: boolean;
  experimentGroup: ExperimentGroup;
  orders: number;
  gmv: number;
  discounts: number;
  deliveryFee: number;
  netRevenue: number; // 22% * (gmv - discounts) + deliveryFee
  riderCost: number;
  packagingCost: number;
  nightStoreCost: number; // ₹2,300 per night-enabled store-night allocated
  contributionMargin: number; // netRevenue - riderCost - packagingCost - nightStoreCost
  repeatOrders: number;
  onTimeOrders: number;
  refundOrders: number;
  avgDeliveryMinsTotal: number;
}

export interface WeekMeta {
  week: number;
  shortLabel: string;
  dateRange: string;
  experimentLiftPct: number;
  freeOrdersPerUser: number;
  controlOrdersPerUser: number;
  freeVarCmPerUser: number;
  controlVarCmPerUser: number;
}

export interface ExperimentSummary {
  freeUsers: number;
  controlUsers: number;
  freeNightOrdersPerUser: number;
  controlNightOrdersPerUser: number;
  ordersPerUserLiftPct: number;
  freeConversionProxyPct: number;
  controlConversionProxyPct: number;
  freeAov: number;
  controlAov: number;
  freeVarCmPerUser: number;
  controlVarCmPerUser: number;
  varCmDiffPerUser: number; // -₹7.47 (verified README)
  varCmCiLow: number; // -₹13.77 (verified README)
  varCmCiHigh: number; // -₹1.16 (verified README)
  pValue: number; // 0.020 (verified README)
  adjustedMarginNote: string;
  isVerifiedExact: boolean;
}

export interface DataAuditStep {
  step: string;
  category: 'Cleaning' | 'Normalization' | 'Exclusion' | 'Linkage';
  affectedRecords: number | null;
  status: 'Verified' | 'Audit Note' | 'Source Missing';
  detail: string;
}

export interface DrilldownPayload {
  type: 'city' | 'hour' | 'week';
  title: string;
  subtitle: string;
  rows: Array<{ label: string; value: string; tone?: 'gain' | 'loss' | 'warn' | 'neutral' }>;
  note?: string;
}

export interface DataSourceInfo {
  mode: 'snapshot' | 'uploaded';
  label: string;
  fileName?: string;
  rowCount?: number;
  loadedAt?: string;
}
