import { VERIFIED_ANCHORS, WEEK_META } from '../data/verifiedSnapshot';
import type { CityName, ExperimentGroup, FactSlice, HourBand } from '../types/analytics';

/**
 * Lightweight client-side CSV parser supporting quoted fields and mapping
 * standard orders_clean.csv columns into aggregated FactSlice buckets.
 */
function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function normalizeCity(raw: string): CityName {
  const v = raw.toLowerCase();
  if (v.includes('beng') || v.includes('bang')) return 'Bengaluru';
  if (v.includes('mumb') || v.includes('bomb')) return 'Mumbai';
  if (v.includes('guru') || v.includes('gurg')) return 'Gurugram';
  return 'Hyderabad';
}

function mapHourToBand(hour: number): { band: HourBand; isNight: boolean } {
  if (hour === 0) return { band: '00:00–00:59', isNight: true };
  if (hour === 1) return { band: '01:00–01:59', isNight: true };
  if (hour === 2) return { band: '02:00–02:59', isNight: true };
  if (hour === 3) return { band: '03:00–03:59', isNight: true };
  if (hour < 8) return { band: '04:00–07:59', isNight: false };
  if (hour < 12) return { band: '08:00–11:59', isNight: false };
  if (hour < 16) return { band: '12:00–15:59', isNight: false };
  if (hour < 20) return { band: '16:00–19:59', isNight: false };
  return { band: '20:00–23:59', isNight: false };
}

function normalizeGroup(raw: string): ExperimentGroup {
  const v = raw.toLowerCase();
  if (v.includes('free') || v.includes('treat') || v === '1' || v === 'test') {
    return 'Free Delivery';
  }
  return 'Control';
}

function findColumnIndex(headers: string[], candidates: string[]): number {
  for (const cand of candidates) {
    const idx = headers.findIndex((h) => h === cand || h.includes(cand));
    if (idx !== -1) return idx;
  }
  return -1;
}

export interface CsvParseResult {
  facts: FactSlice[];
  rowCount: number;
  skippedCount: number;
  detectedColumns: string[];
}

export function parseOrdersCsv(text: string): CsvParseResult {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) {
    throw new Error('CSV file must include a header row and at least one data row.');
  }

  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase().trim());

  const cityIdx = findColumnIndex(headers, ['city', 'market']);
  const hourIdx = findColumnIndex(headers, ['hour_ist', 'hour', 'order_hour']);
  const weekIdx = findColumnIndex(headers, ['week', 'week_num', 'week_number']);
  const groupIdx = findColumnIndex(headers, ['experiment_group', 'variant', 'group', 'arm', 'treatment']);
  const gmvIdx = findColumnIndex(headers, ['gmv', 'order_value', 'subtotal', 'basket_value']);
  const discountIdx = findColumnIndex(headers, ['discount', 'discounts', 'promo']);
  const feeIdx = findColumnIndex(headers, ['delivery_fee', 'fee']);
  const netRevIdx = findColumnIndex(headers, ['net_revenue', 'net_rev', 'revenue']);
  const riderIdx = findColumnIndex(headers, ['rider_cost', 'delivery_cost']);
  const packIdx = findColumnIndex(headers, ['packaging_cost', 'packaging']);
  const storeIdx = findColumnIndex(headers, ['night_store_cost', 'store_cost', 'allocated_store_cost']);
  const cmIdx = findColumnIndex(headers, ['contribution_margin', 'contribution', 'cm']);
  const repeatIdx = findColumnIndex(headers, ['is_repeat', 'repeat_order', 'repeat']);
  const onTimeIdx = findColumnIndex(headers, ['is_on_time', 'on_time', 'ontime']);
  const refundIdx = findColumnIndex(headers, ['is_refund', 'refunded', 'has_refund', 'refund']);
  const minsIdx = findColumnIndex(headers, ['delivery_mins', 'delivery_time', 'eta_actual']);

  if (cityIdx === -1 || gmvIdx === -1) {
    throw new Error(
      'Required columns missing. Expected at least a city column and a GMV / order_value column.'
    );
  }

  const bucketMap = new Map<string, FactSlice>();
  let rowCount = 0;
  let skippedCount = 0;

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    if (cols.length < 2) {
      skippedCount += 1;
      continue;
    }

    const city = normalizeCity(cols[cityIdx] || '');
    const hourNum = hourIdx !== -1 ? Math.max(0, Math.min(23, Math.floor(Number(cols[hourIdx]) || 0))) : 1;
    const { band, isNight } = mapHourToBand(hourNum);

    let week = 9;
    if (weekIdx !== -1) {
      const parsedW = parseInt(String(cols[weekIdx]).replace(/[^0-9]/g, ''), 10);
      if (!Number.isNaN(parsedW)) {
        week = Math.max(9, Math.min(16, parsedW < 9 ? parsedW + 8 : parsedW));
      }
    }
    const wm = WEEK_META.find((w) => w.week === week) ?? WEEK_META[0];
    const experimentGroup = groupIdx !== -1 ? normalizeGroup(cols[groupIdx] || '') : 'Control';

    const gmv = Number(cols[gmvIdx]) || 0;
    const discounts = discountIdx !== -1 ? Number(cols[discountIdx]) || 0 : 0;
    const deliveryFee = feeIdx !== -1 ? Number(cols[feeIdx]) || 0 : experimentGroup === 'Free Delivery' && isNight ? 0 : 29;
    const netRevenue =
      netRevIdx !== -1
        ? Number(cols[netRevIdx]) || 0
        : VERIFIED_ANCHORS.commissionRate * (gmv - discounts) + deliveryFee;
    const riderCost = riderIdx !== -1 ? Number(cols[riderIdx]) || 0 : isNight ? 62 : 41;
    const packagingCost = packIdx !== -1 ? Number(cols[packIdx]) || 0 : isNight ? 14.5 : 13;
    const nightStoreCost = storeIdx !== -1 ? Number(cols[storeIdx]) || 0 : isNight ? 32 : 0;
    const contributionMargin =
      cmIdx !== -1 ? Number(cols[cmIdx]) || 0 : netRevenue - riderCost - packagingCost - nightStoreCost;

    const toBool = (idx: number): number => {
      if (idx === -1) return 0;
      const s = String(cols[idx]).toLowerCase();
      return s === '1' || s === 'true' || s === 'yes' || s === 'y' ? 1 : 0;
    };

    const repeat = toBool(repeatIdx);
    const onTime = toBool(onTimeIdx);
    const refund = toBool(refundIdx);
    const deliveryMins = minsIdx !== -1 ? Number(cols[minsIdx]) || 22 : isNight ? 25 : 18;

    const key = `${city}|${week}|${band}|${experimentGroup}`;
    const existing = bucketMap.get(key);
    if (existing) {
      existing.orders += 1;
      existing.gmv += gmv;
      existing.discounts += discounts;
      existing.deliveryFee += deliveryFee;
      existing.netRevenue += netRevenue;
      existing.riderCost += riderCost;
      existing.packagingCost += packagingCost;
      existing.nightStoreCost += nightStoreCost;
      existing.contributionMargin += contributionMargin;
      existing.repeatOrders += repeat;
      existing.onTimeOrders += onTime;
      existing.refundOrders += refund;
      existing.avgDeliveryMinsTotal += deliveryMins;
    } else {
      bucketMap.set(key, {
        city,
        week: wm.week,
        weekLabel: `${wm.shortLabel} (${wm.dateRange.split(' – ')[0]})`,
        hourBand: band,
        isNight,
        experimentGroup,
        orders: 1,
        gmv,
        discounts,
        deliveryFee,
        netRevenue,
        riderCost,
        packagingCost,
        nightStoreCost,
        contributionMargin,
        repeatOrders: repeat,
        onTimeOrders: onTime,
        refundOrders: refund,
        avgDeliveryMinsTotal: deliveryMins,
      });
    }
    rowCount += 1;
  }

  return {
    facts: Array.from(bucketMap.values()),
    rowCount,
    skippedCount,
    detectedColumns: headers,
  };
}
