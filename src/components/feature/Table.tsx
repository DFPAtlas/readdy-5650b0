import { ReactNode, useState } from 'react';

interface Column {
  key: string;
  header: string;
  sortable?: boolean;
  className?: string;
}

interface TableProps {
  columns: Column[];
  data: Record<string, ReactNode>[];
  sortColumn?: string;
  sortDirection?: 'asc' | 'desc';
  onSort?: (column: string) => void;
  searchPlaceholder?: string;
  onSearch?: (query: string) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  loading?: boolean;
  selectedRows?: number[];
  onSelectRow?: (index: number) => void;
  rowActions?: (row: Record<string, ReactNode>, index: number) => ReactNode;
  className?: string;
}

export default function Table({
  columns,
  data,
  sortColumn,
  sortDirection,
  onSort,
  searchPlaceholder,
  onSearch,
  emptyTitle = 'No data found',
  emptyDescription = 'There are no items to display.',
  loading = false,
  selectedRows = [],
  onSelectRow,
  rowActions,
  className = '',
}: TableProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (val: string) => {
    setSearchQuery(val);
    onSearch?.(val);
  };

  if (loading) {
    return (
      <div className={`bg-background-50 border border-background-200 rounded-lg overflow-hidden ${className}`}>
        <div className="p-4 space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-10 bg-background-100 rounded animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-background-50 border border-background-200 rounded-lg overflow-hidden ${className}`}>
      {onSearch && (
        <div className="px-4 py-3 border-b border-background-200">
          <div className="relative max-w-sm">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground-400">
              <i className="ri-search-line text-base" aria-hidden="true"></i>
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder={searchPlaceholder || 'Search...'}
              className="w-full pl-10 pr-3 py-2 text-sm border border-background-300 rounded-md bg-background-50 text-foreground-900 placeholder:text-foreground-400 focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => handleSearch('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-foreground-400 hover:text-foreground-600"
                aria-label="Clear search"
              >
                <i className="ri-close-line text-base"></i>
              </button>
            )}
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-background-200">
              {onSelectRow && (
                <th className="px-4 py-3 w-10">
                  <span className="sr-only">Select</span>
                </th>
              )}
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-4 py-3 text-xs font-semibold text-foreground-600 uppercase tracking-wider whitespace-nowrap ${
                    col.sortable ? 'cursor-pointer select-none hover:text-foreground-900' : ''
                  } ${col.className || ''}`}
                  onClick={() => col.sortable && onSort?.(col.key)}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.header}
                    {col.sortable && sortColumn === col.key && (
                      <i
                        className={`text-sm ${
                          sortDirection === 'asc' ? 'ri-arrow-up-line' : 'ri-arrow-down-line'
                        }`}
                        aria-hidden="true"
                      ></i>
                    )}
                    {col.sortable && sortColumn !== col.key && (
                      <i className="ri-arrow-up-down-line text-sm text-foreground-300" aria-hidden="true"></i>
                    )}
                  </span>
                </th>
              ))}
              {rowActions && (
                <th className="px-4 py-3 w-10">
                  <span className="sr-only">Actions</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (onSelectRow ? 1 : 0) + (rowActions ? 1 : 0)}
                  className="px-4 py-12 text-center"
                >
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-12 h-12 flex items-center justify-center rounded-full bg-background-100">
                      <i className="ri-inbox-line text-2xl text-foreground-400" aria-hidden="true"></i>
                    </div>
                    <p className="text-sm font-medium text-foreground-700">{emptyTitle}</p>
                    <p className="text-xs text-foreground-500">{emptyDescription}</p>
                  </div>
                </td>
              </tr>
            ) : (
              data.map((row, idx) => (
                <tr
                  key={idx}
                  className={`border-b border-background-100 hover:bg-background-50/80 transition-colors ${
                    selectedRows.includes(idx) ? 'bg-primary-50/50' : ''
                  }`}
                >
                  {onSelectRow && (
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedRows.includes(idx)}
                        onChange={() => onSelectRow(idx)}
                        className="w-4 h-4 rounded border-background-300 text-primary-500 focus:ring-primary-400 cursor-pointer"
                        aria-label={`Select row ${idx + 1}`}
                      />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td key={col.key} className={`px-4 py-3 text-sm text-foreground-700 ${col.className || ''}`}>
                      {row[col.key]}
                    </td>
                  ))}
                  {rowActions && (
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">{rowActions(row, idx)}</div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {data.length > 0 && (
        <div className="px-4 py-3 border-t border-background-200 flex items-center justify-between">
          <p className="text-xs text-foreground-500">
            Showing {data.length} item{data.length !== 1 ? 's' : ''}
          </p>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled
              className="w-8 h-8 flex items-center justify-center rounded-md text-foreground-400 bg-background-50 border border-background-200 cursor-not-allowed opacity-50"
              aria-label="Previous page"
            >
              <i className="ri-arrow-left-s-line text-base"></i>
            </button>
            <span className="w-8 h-8 flex items-center justify-center rounded-md text-sm font-medium text-background-50 bg-primary-500">
              1
            </span>
            <button
              type="button"
              disabled
              className="w-8 h-8 flex items-center justify-center rounded-md text-foreground-400 bg-background-50 border border-background-200 cursor-not-allowed opacity-50"
              aria-label="Next page"
            >
              <i className="ri-arrow-right-s-line text-base"></i>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}