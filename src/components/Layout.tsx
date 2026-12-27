import React, { useState } from 'react';
import {
  Activity,
  BarChart3,
  Download,
  FlaskConical,
  LayoutDashboard,
  MapPin,
  Menu,
  Moon,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import {
  ALL_HOUR_BANDS,
  CITIES,
  EXPERIMENT_GROUPS,
  VERIFIED_ANCHORS,
  WEEK_META,
} from '../data/verifiedSnapshot';
import type { CityName, ExperimentGroup, FilterState, HourBand, PageId } from '../types/analytics';
import { countActiveFilters } from '../utils/calculations';

interface LayoutProps {
  activePage: PageId;
  onSelectPage: (page: PageId) => void;
  filters: FilterState;
  onChangeFilters: (next: FilterState) => void;
  onResetFilters: () => void;
  onExportCsv: () => void;
  onOpenCsvImport: () => void;
  dataSourceMode: 'snapshot' | 'uploaded';
  children: React.ReactNode;
}

const PRIMARY_NAV: Array<{
  id: PageId;
  label: string;
  caption: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Executive Overview', caption: 'Verdict & KPIs', icon: LayoutDashboard },
  { id: 'unit-economics', label: 'Unit Economics', caption: 'Margin & P&L', icon: BarChart3 },
  { id: 'experiment', label: 'Free Delivery Test', caption: 'A/B Lift & CI', icon: FlaskConical },
  { id: 'city-performance', label: 'City Performance', caption: '4 Markets', icon: MapPin },
];

const SECONDARY_NAV: Array<{
  id: PageId;
  label: string;
  caption: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'operations', label: 'Ops & Customers', caption: 'SLA & Repeat', icon: Activity },
  { id: 'data-quality', label: 'Data Quality', caption: 'Audit & Limits', icon: ShieldCheck },
];

const PAGE_TITLES: Record<PageId, string> = {
  overview: 'Executive Overview',
  'unit-economics': 'Unit Economics',
  experiment: 'Free Delivery Experiment',
  'city-performance': 'City Performance',
  operations: 'Operations & Customers',
  'data-quality': 'Data Quality & Methodology',
};

export const Layout: React.FC<LayoutProps> = ({
  activePage,
  onSelectPage,
  filters,
  onChangeFilters,
  onResetFilters,
  onExportCsv,
  onOpenCsvImport,
  dataSourceMode,
  children,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const activeCount = countActiveFilters(filters);

  const selectClass =
    'w-full bg-surface border border-line hover:border-line-strong rounded-lg px-2.5 py-1.5 text-[12.5px] text-ink focus:border-accent focus:outline-none cursor-pointer';

  const renderNavItem = (item: (typeof PRIMARY_NAV)[number]) => {
    const Icon = item.icon;
    const active = activePage === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => {
          onSelectPage(item.id);
          setMobileOpen(false);
        }}
        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all duration-150 cursor-pointer border ${
          active
            ? 'nav-active-float'
            : 'border-transparent text-ink-secondary hover:text-ink hover:bg-hover/80'
        }`}
      >
        <div
          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${
            active
              ? 'bg-accent-soft border-accent-border text-accent'
              : 'bg-surface/70 border-line/70 text-ink-muted'
          }`}
        >
          <Icon className="w-3.5 h-3.5" />
        </div>
        <div className="min-w-0 leading-tight">
          <div className={`text-[12.5px] truncate ${active ? 'font-semibold text-ink' : 'font-medium'}`}>
            {item.label}
          </div>
          <div className="text-[10.5px] text-ink-muted truncate mt-0.5">{item.caption}</div>
        </div>
      </button>
    );
  };

  const sidebarContent = (
    <div className="h-full flex flex-col editorial-sidebar-float rounded-2xl overflow-hidden">
      {/* Brand identity crest */}
      <div className="px-4 py-4 border-b border-line flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-soft via-surface to-elevated border border-accent-border flex items-center justify-center shrink-0 shadow-sm">
            <Moon className="w-4.5 h-4.5 text-accent" strokeWidth={2} />
          </div>
          <div className="min-w-0">
            <div className="font-display font-semibold text-[18px] text-ink whitespace-nowrap truncate leading-none">
              Zippto
            </div>
            <div className="text-[11px] font-medium text-accent whitespace-nowrap truncate mt-1">
              Night Owl Analytics
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded-lg text-ink-secondary hover:text-ink hover:bg-hover cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation groups */}
      <nav className="px-3 py-4 flex flex-col gap-4 overflow-y-auto flex-1" aria-label="Dashboard sections">
        <div className="space-y-1">
          <div className="px-2 pb-1 text-[10.5px] font-semibold text-ink-muted tracking-wide">
            Performance
          </div>
          {PRIMARY_NAV.map(renderNavItem)}
        </div>

        <div className="space-y-1">
          <div className="px-2 pb-1 text-[10.5px] font-semibold text-ink-muted tracking-wide">
            Operations &amp; Audit
          </div>
          {SECONDARY_NAV.map(renderNavItem)}
        </div>

        {/* Recessed Filter Well */}
        <div className="filter-well rounded-xl p-3 mt-1 space-y-2.5">
          <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-line/70">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-ink">
              <SlidersHorizontal className="w-3 h-3 text-accent" />
              Filters {activeCount > 0 ? `(${activeCount})` : ''}
            </span>
            {activeCount > 0 && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent hover:underline cursor-pointer"
              >
                <RotateCcw className="w-2.5 h-2.5" />
                Reset
              </button>
            )}
          </div>

          <div>
            <label htmlFor="filter-city" className="block text-[11px] text-ink-muted mb-1">
              City
            </label>
            <select
              id="filter-city"
              value={filters.city}
              onChange={(e) =>
                onChangeFilters({ ...filters, city: e.target.value as 'All' | CityName })
              }
              className={selectClass}
            >
              <option value="All">All Cities</option>
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-hour" className="block text-[11px] text-ink-muted mb-1">
              Hour Band (IST)
            </label>
            <select
              id="filter-hour"
              value={filters.hourBand}
              onChange={(e) =>
                onChangeFilters({
                  ...filters,
                  hourBand: e.target.value as 'All' | 'Night Only' | 'Day Only' | HourBand,
                })
              }
              className={selectClass}
            >
              <option value="All">All Hours (00–24)</option>
              <option value="Night Only">Night Only (00–04)</option>
              <option value="Day Only">Day Only (04–24)</option>
              <optgroup label="Specific Bands">
                {ALL_HOUR_BANDS.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          <div>
            <label htmlFor="filter-week" className="block text-[11px] text-ink-muted mb-1">
              Post-Launch Week
            </label>
            <select
              id="filter-week"
              value={String(filters.week)}
              onChange={(e) =>
                onChangeFilters({
                  ...filters,
                  week: e.target.value === 'All' ? 'All' : Number(e.target.value),
                })
              }
              className={selectClass}
            >
              <option value="All">All Weeks (W9–W16)</option>
              {WEEK_META.map((w) => (
                <option key={w.week} value={String(w.week)}>
                  {w.shortLabel} · {w.dateRange}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-group" className="block text-[11px] text-ink-muted mb-1">
              Experiment Group
            </label>
            <select
              id="filter-group"
              value={filters.experimentGroup}
              onChange={(e) =>
                onChangeFilters({
                  ...filters,
                  experimentGroup: e.target.value as 'All' | ExperimentGroup,
                })
              }
              className={selectClass}
            >
              <option value="All">All Groups</option>
              {EXPERIMENT_GROUPS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
        </div>
      </nav>

      {/* Footer note */}
      <div className="px-4 py-3 border-t border-line text-[11px] text-ink-muted leading-snug">
        {VERIFIED_ANCHORS.nightDefinition} · {dataSourceMode === 'uploaded' ? 'Live CSV' : 'README Snapshot'}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen ambient-canvas text-ink flex">
      {/* Detached Floating Desktop Sidebar */}
      <aside className="hidden lg:block w-[274px] shrink-0 sticky top-0 h-screen p-3.5 pr-0 z-20">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex p-3 bg-black/55 backdrop-blur-[2px] modal-backdrop"
          onClick={() => setMobileOpen(false)}
        >
          <aside className="w-[280px] max-w-[88vw] h-full drawer-enter" onClick={(e) => e.stopPropagation()}>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col relative z-10">
        {/* Detached Floating Glass Top Bar */}
        <div className="sticky top-0 z-30 px-3.5 lg:px-6 pt-3.5 pb-1">
          <header className="h-14 px-4 lg:px-5 editorial-topbar-float rounded-2xl flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden p-1.5 rounded-lg text-ink-secondary hover:text-ink hover:bg-hover cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2.5 min-w-0 truncate">
                <span className="font-display font-semibold text-ink truncate text-[16px] lg:text-[17px]">
                  {PAGE_TITLES[activePage]}
                </span>
                <span className="hidden xl:inline text-line-strong">/</span>
                <span className="hidden xl:inline text-ink-muted text-[12px] whitespace-nowrap">
                  {VERIFIED_ANCHORS.reportingPeriod}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {/* Tactile Segmented Theme Switch */}
              <div
                className="inline-flex items-center p-0.5 rounded-xl bg-sidebar border border-line"
                role="group"
                aria-label="Color theme"
              >
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  aria-label="Light mode"
                  aria-pressed={theme === 'light'}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[9px] text-[12px] font-medium transition-all cursor-pointer ${
                    theme === 'light'
                      ? 'bg-surface text-accent shadow-sm'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Light</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  aria-label="Dark mode"
                  aria-pressed={theme === 'dark'}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[9px] text-[12px] font-medium transition-all cursor-pointer ${
                    theme === 'dark'
                      ? 'bg-surface text-accent shadow-sm'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Dark</span>
                </button>
              </div>

              <button
                type="button"
                onClick={onOpenCsvImport}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface hover:bg-hover border border-line hover:border-line-strong text-[12.5px] font-medium text-ink whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-accent" />
                <span className="hidden sm:inline">Load CSV</span>
              </button>

              <button
                type="button"
                onClick={onExportCsv}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-cta hover:bg-cta-hover text-cta-ink text-[12.5px] font-semibold whitespace-nowrap shrink-0 transition-all duration-150 hover:-translate-y-[1px] shadow-sm cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden xs:inline sm:inline">Export</span>
              </button>
            </div>
          </header>
        </div>

        {/* Active Filter Bar */}
        {activeCount > 0 && (
          <div className="px-3.5 lg:px-6 pt-2">
            <div className="px-4 py-2 rounded-xl bg-accent-soft border border-accent-border flex flex-wrap items-center justify-between gap-2 text-[12px]">
              <div className="flex flex-wrap items-center gap-2 text-ink">
                <span className="font-semibold text-accent">Active filters:</span>
                {filters.city !== 'All' && <span>City {filters.city}</span>}
                {filters.hourBand !== 'All' && <span>· Hours {filters.hourBand}</span>}
                {filters.week !== 'All' && <span>· Week W{filters.week}</span>}
                {filters.experimentGroup !== 'All' && <span>· {filters.experimentGroup}</span>}
              </div>
              <button
                type="button"
                onClick={onResetFilters}
                className="text-accent hover:underline font-semibold cursor-pointer whitespace-nowrap"
              >
                Reset all
              </button>
            </div>
          </div>
        )}

        {/* Viewport */}
        <main
          key={activePage}
          className="page-enter flex-1 w-full max-w-[1440px] mx-auto px-3.5 lg:px-6 py-5"
        >
          {children}
        </main>
      </div>
    </div>
  );
};
