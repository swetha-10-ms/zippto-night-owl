/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { CsvImportModal } from './components/CsvImportModal';
import { DataSourceBanner } from './components/DataSourceBanner';
import { DrilldownModal } from './components/DrilldownModal';
import { Layout } from './components/Layout';
import { RECONCILED_FACTS } from './data/verifiedSnapshot';
import { CityPerformancePage } from './pages/CityPerformancePage';
import { DataQualityPage } from './pages/DataQualityPage';
import { ExperimentPage } from './pages/ExperimentPage';
import { OperationsPage } from './pages/OperationsPage';
import { OverviewPage } from './pages/OverviewPage';
import { UnitEconomicsPage } from './pages/UnitEconomicsPage';
import type {
  DataSourceInfo,
  DrilldownPayload,
  FactSlice,
  FilterState,
  PageId,
} from './types/analytics';
import { applyFilters } from './utils/calculations';
import { exportRowsToCsv } from './utils/formatters';

const DEFAULT_FILTERS: FilterState = {
  city: 'All',
  hourBand: 'All',
  week: 'All',
  experimentGroup: 'All',
};

const DEFAULT_SOURCE_INFO: DataSourceInfo = {
  mode: 'snapshot',
  label: 'README Snapshot + Reconciled Breakdown',
};

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('overview');
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [facts, setFacts] = useState<FactSlice[]>(RECONCILED_FACTS);
  const [sourceInfo, setSourceInfo] = useState<DataSourceInfo>(DEFAULT_SOURCE_INFO);
  const [drilldown, setDrilldown] = useState<DrilldownPayload | null>(null);
  const [csvModalOpen, setCsvModalOpen] = useState(false);

  const filteredFacts = useMemo(() => applyFilters(facts, filters), [facts, filters]);

  const handleResetFilters = () => setFilters(DEFAULT_FILTERS);

  const handleExportCsv = () => {
    const exportData = filteredFacts.map((row) => ({
      city: row.city,
      week: `W${row.week}`,
      week_label: row.weekLabel,
      hour_band_ist: row.hourBand,
      window: row.isNight ? 'Night' : 'Day',
      experiment_group: row.experimentGroup,
      orders: row.orders,
      gmv: Number(row.gmv.toFixed(2)),
      discounts: Number(row.discounts.toFixed(2)),
      delivery_fee: Number(row.deliveryFee.toFixed(2)),
      net_revenue: Number(row.netRevenue.toFixed(2)),
      rider_cost: Number(row.riderCost.toFixed(2)),
      packaging_cost: Number(row.packagingCost.toFixed(2)),
      night_store_cost: Number(row.nightStoreCost.toFixed(2)),
      contribution_margin: Number(row.contributionMargin.toFixed(2)),
      cm_per_order: Number((row.orders > 0 ? row.contributionMargin / row.orders : 0).toFixed(2)),
      repeat_orders: row.repeatOrders,
      on_time_orders: row.onTimeOrders,
      refund_orders: row.refundOrders,
    }));
    const suffix = filters.city === 'All' ? 'all_cities' : filters.city.toLowerCase();
    exportRowsToCsv(exportData, `zippto_night_owl_${suffix}_filtered.csv`);
  };

  const handleLoadFacts = (newFacts: FactSlice[], info: DataSourceInfo) => {
    setFacts(newFacts);
    setSourceInfo(info);
    setFilters(DEFAULT_FILTERS);
  };

  const handleResetToSnapshot = () => {
    setFacts(RECONCILED_FACTS);
    setSourceInfo(DEFAULT_SOURCE_INFO);
    setFilters(DEFAULT_FILTERS);
  };

  const isEmpty = activePage !== 'data-quality' && filteredFacts.length === 0;

  return (
    <Layout
      activePage={activePage}
      onSelectPage={setActivePage}
      filters={filters}
      onChangeFilters={setFilters}
      onResetFilters={handleResetFilters}
      onExportCsv={handleExportCsv}
      onOpenCsvImport={() => setCsvModalOpen(true)}
      dataSourceMode={sourceInfo.mode}
    >
      <DataSourceBanner
        sourceInfo={sourceInfo}
        onOpenImport={() => setCsvModalOpen(true)}
      />

      {isEmpty ? (
        <div className="editorial-card rounded-xl p-12 text-center">
          <h2 className="text-[18px] font-semibold text-ink">
            No orders match the current filter selection
          </h2>
          <p className="text-[13.5px] text-ink-secondary mt-1.5">
            Try broadening your city, hour band, week, or experiment group filters.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cta hover:bg-cta-hover text-cta-ink text-[13px] font-semibold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset all filters
          </button>
        </div>
      ) : (
        <>
          {activePage === 'overview' && (
            <OverviewPage
              filteredFacts={filteredFacts}
              onDrilldown={setDrilldown}
              onNavigate={setActivePage}
            />
          )}
          {activePage === 'unit-economics' && (
            <UnitEconomicsPage filteredFacts={filteredFacts} />
          )}
          {activePage === 'experiment' && (
            <ExperimentPage filteredFacts={filteredFacts} />
          )}
          {activePage === 'city-performance' && (
            <CityPerformancePage
              filteredFacts={filteredFacts}
              onDrilldown={setDrilldown}
            />
          )}
          {activePage === 'operations' && (
            <OperationsPage filteredFacts={filteredFacts} />
          )}
          {activePage === 'data-quality' && <DataQualityPage />}
        </>
      )}

      <DrilldownModal payload={drilldown} onClose={() => setDrilldown(null)} />
      <CsvImportModal
        open={csvModalOpen}
        onClose={() => setCsvModalOpen(false)}
        sourceInfo={sourceInfo}
        onLoadFacts={handleLoadFacts}
        onResetToSnapshot={handleResetToSnapshot}
      />
    </Layout>
  );
}
