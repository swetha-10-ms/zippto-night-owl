import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, Search } from 'lucide-react';

export interface ColumnDef<T> {
  key: string;
  label: string;
  align?: 'left' | 'right';
  sortable?: boolean;
  sortValue?: (row: T) => string | number;
  render: (row: T) => React.ReactNode;
}

interface DataTableProps<T> {
  rows: T[];
  columns: ColumnDef<T>[];
  rowKey: (row: T, idx: number) => string;
  searchPlaceholder?: string;
  searchAccessor?: (row: T) => string;
  onRowClick?: (row: T) => void;
  defaultSortKey?: string;
  defaultSortDir?: 'asc' | 'desc';
  emptyMessage?: string;
}

export function DataTable<T>({
  rows,
  columns,
  rowKey,
  searchPlaceholder = 'Search table…',
  searchAccessor,
  onRowClick,
  defaultSortKey,
  defaultSortDir = 'desc',
  emptyMessage = 'No records match the current filters.',
}: DataTableProps<T>) {
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<string | null>(defaultSortKey ?? null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>(defaultSortDir);

  const handleSort = (col: ColumnDef<T>) => {
    if (!col.sortable) return;
    if (sortKey === col.key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(col.key);
      setSortDir(col.align === 'right' ? 'desc' : 'asc');
    }
  };

  const processed = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = rows;
    if (q && searchAccessor) {
      list = rows.filter((r) => searchAccessor(r).toLowerCase().includes(q));
    }
    if (!sortKey) return list;
    const col = columns.find((c) => c.key === sortKey);
    if (!col || !col.sortValue) return list;
    const getter = col.sortValue;
    return [...list].sort((a, b) => {
      const av = getter(a);
      const bv = getter(b);
      if (typeof av === 'number' && typeof bv === 'number') {
        return sortDir === 'asc' ? av - bv : bv - av;
      }
      return sortDir === 'asc'
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });
  }, [rows, query, searchAccessor, sortKey, sortDir, columns]);

  return (
    <div className="w-full">
      {searchAccessor && (
        <div className="mb-3.5 flex items-center justify-between gap-3">
          <div className="relative w-full max-w-xs">
            <Search className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full bg-canvas border border-line rounded-lg pl-8 pr-3 py-1.5 text-[13px] text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
            />
          </div>
          <span className="text-[12px] text-ink-muted whitespace-nowrap shrink-0 tabular-nums">
            {processed.length} {processed.length === 1 ? 'row' : 'rows'}
          </span>
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-line">
        <table className="w-full text-[13px] border-collapse">
          <thead className="bg-elevated/80">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={`px-3.5 py-2.5 text-[11.5px] font-semibold text-ink-secondary border-b border-line whitespace-nowrap ${
                    col.align === 'right' ? 'text-right' : 'text-left'
                  }`}
                >
                  {col.sortable ? (
                    <button
                      type="button"
                      onClick={() => handleSort(col)}
                      className={`inline-flex items-center gap-1 hover:text-ink transition-colors cursor-pointer ${
                        col.align === 'right' ? 'flex-row-reverse' : ''
                      }`}
                    >
                      <span>{col.label}</span>
                      {sortKey === col.key ? (
                        sortDir === 'asc' ? (
                          <ArrowUp className="w-3 h-3 text-accent" />
                        ) : (
                          <ArrowDown className="w-3 h-3 text-accent" />
                        )
                      ) : (
                        <ArrowUpDown className="w-3 h-3 opacity-45" />
                      )}
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-surface">
            {processed.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-8 text-center text-[13px] text-ink-muted"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              processed.map((row, idx) => (
                <tr
                  key={rowKey(row, idx)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={`border-b border-line/65 last:border-b-0 transition-colors ${
                    onRowClick ? 'hover:bg-hover cursor-pointer' : 'hover:bg-hover/60'
                  }`}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`px-3.5 py-2.5 whitespace-nowrap text-ink-secondary ${
                        col.align === 'right' ? 'text-right font-mono tabular-nums text-ink' : 'text-left'
                      }`}
                    >
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
