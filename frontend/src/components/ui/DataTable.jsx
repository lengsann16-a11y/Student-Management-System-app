import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Search } from 'lucide-react'

export default function DataTable({
  columns,
  rows,
  rowKey = 'id',
  search,
  onSearch,
  searchPlaceholder = 'Search...',
  filters = [],
  filterValues = {},
  onFilterChange,
  sortBy,
  sortDirection = 'asc',
  onSortChange,
  pagination,
  onPageChange,
  loading = false,
  emptyMessage = 'No records found.',
  toolbarActions,
}) {
  function toggleSort(key) {
    if (!onSortChange) return
    onSortChange(key, sortBy === key && sortDirection === 'asc' ? 'desc' : 'asc')
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-200/30 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-4 dark:border-slate-800 lg:flex-row lg:items-center">
        <label className="relative min-w-0 flex-1">
          <Search aria-hidden="true" size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search ?? ''}
            onChange={(event) => onSearch?.(event.target.value)}
            placeholder={searchPlaceholder}
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-900"
          />
        </label>
        {filters.map((filter) => (
          <label key={filter.key} className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="whitespace-nowrap">{filter.label}</span>
            <select
              value={filterValues[filter.key] ?? ''}
              onChange={(event) => onFilterChange?.(filter.key, event.target.value)}
              className="h-10 min-w-32 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-indigo-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              {filter.options.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>
        ))}
        {toolbarActions}
      </div>

      <div className="relative overflow-x-auto">
        {loading && (
          <div className="absolute inset-0 z-10 grid place-items-center bg-white/70 backdrop-blur-[1px] dark:bg-slate-900/70">
            <span className="size-7 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600 dark:border-indigo-900 dark:border-t-indigo-300" role="status" aria-label="Loading" />
          </div>
        )}
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-slate-50/80 text-xs uppercase tracking-wide text-slate-400 dark:bg-slate-800/60">
            <tr>
              {columns.map((column) => (
                <th key={column.key} scope="col" className="px-5 py-3.5 font-semibold">
                  {column.sortable && onSortChange ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(column.key)}
                      className="inline-flex items-center gap-1.5 hover:text-indigo-600 dark:hover:text-indigo-300"
                    >
                      {column.label}
                      {sortBy === column.key
                        ? sortDirection === 'asc' ? <ArrowUp size={13} /> : <ArrowDown size={13} />
                        : <ArrowUpDown size={13} />}
                    </button>
                  ) : column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.map((row, index) => (
              <tr key={row[rowKey] ?? index} className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                {columns.map((column) => (
                  <td key={column.key} className="px-5 py-4 align-middle text-slate-600 dark:text-slate-300">
                    {column.render ? column.render(row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))}
            {!rows.length && !loading && (
              <tr>
                <td colSpan={columns.length} className="px-5 py-14 text-center text-sm text-slate-400">
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {pagination && (
        <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-3.5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <span>
            {pagination.total
              ? `Showing ${pagination.from ?? 1}–${pagination.to ?? pagination.total} of ${pagination.total}`
              : 'No results'}
          </span>
          <div className="flex items-center gap-2">
            <span>Page {pagination.current_page ?? 1} of {pagination.last_page ?? 1}</span>
            <button
              type="button"
              onClick={() => onPageChange?.((pagination.current_page ?? 1) - 1)}
              disabled={(pagination.current_page ?? 1) <= 1 || loading}
              aria-label="Previous page"
              className="grid size-8 place-items-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={() => onPageChange?.((pagination.current_page ?? 1) + 1)}
              disabled={(pagination.current_page ?? 1) >= (pagination.last_page ?? 1) || loading}
              aria-label="Next page"
              className="grid size-8 place-items-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
