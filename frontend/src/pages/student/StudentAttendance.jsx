import { useEffect, useMemo, useState } from 'react'
import { Activity, CalendarDays, CheckCircle2, ClipboardList } from 'lucide-react'
import api from '../../api/axios.js'
import fetchAllPages from '../../api/fetchAllPages.js'
import DataTable from '../../components/ui/DataTable.jsx'

const statuses = ['present', 'absent', 'late', 'excused']

function errorMessage(error) {
  return error.response?.data?.message || error.message || 'The request could not be completed.'
}

function formatDate(value) {
  if (!value) return '—'
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function statusStyle(status) {
  return {
    present: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
    absent: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300',
    late: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
    excused: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300',
  }[status] || 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
}

export default function StudentAttendance() {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const pageSize = 10

  useEffect(() => {
    const controller = new AbortController()
    fetchAllPages(api, '/attendances', {}, controller.signal)
      .then(setRecords)
      .catch((requestError) => {
        if (!controller.signal.aborted) setError(errorMessage(requestError))
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [])

  const counts = useMemo(() => records.reduce((result, record) => {
    result[record.status] = (result[record.status] ?? 0) + 1
    return result
  }, {}), [records])

  const filteredRecords = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()
    return records.filter((record) => {
      const course = record.course
      const matchesStatus = !statusFilter || record.status === statusFilter
      const matchesSearch = !normalizedSearch
        || [course?.code, course?.title, record.date].some((value) => String(value ?? '').toLowerCase().includes(normalizedSearch))
      return matchesStatus && matchesSearch
    })
  }, [records, search, statusFilter])

  const lastPage = Math.max(1, Math.ceil(filteredRecords.length / pageSize))
  const pageRecords = filteredRecords.slice((page - 1) * pageSize, page * pageSize)
  const attendedCount = Number(counts.present ?? 0) + Number(counts.late ?? 0)
  const rate = records.length ? Math.round((attendedCount / records.length) * 100) : 0

  const columns = [
    { key: 'date', label: 'Date', render: (record) => <span className="whitespace-nowrap">{formatDate(record.date)}</span> },
    {
      key: 'course',
      label: 'Course',
      render: (record) => (
        <div>
          <p className="font-semibold text-slate-800 dark:text-slate-100">{record.course?.title ?? 'Course'}</p>
          <p className="text-xs text-slate-400">{record.course?.code}</p>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (record) => <span className={`inline-flex rounded-lg px-2.5 py-1 text-xs font-semibold capitalize ${statusStyle(record.status)}`}>{record.status}</span>,
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.15em] text-indigo-600 dark:text-indigo-300">Student portal</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">My attendance</h1>
        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">Review your recorded attendance across courses.</p>
      </div>

      {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">{error}</div>}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"><div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400"><ClipboardList size={15} /> Recorded sessions</div><p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{loading ? '—' : records.length}</p></div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"><div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400"><CheckCircle2 size={15} /> Present</div><p className="mt-2 text-2xl font-bold text-emerald-600 dark:text-emerald-300">{loading ? '—' : counts.present ?? 0}</p></div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"><div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400"><CalendarDays size={15} /> Late / excused</div><p className="mt-2 text-2xl font-bold text-amber-600 dark:text-amber-300">{loading ? '—' : Number(counts.late ?? 0) + Number(counts.excused ?? 0)}</p></div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"><div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400"><Activity size={15} /> Present or late rate</div><p className="mt-2 text-2xl font-bold text-indigo-600 dark:text-indigo-300">{loading ? '—' : `${rate}%`}</p></div>
      </div>

      <DataTable
        columns={columns}
        rows={pageRecords}
        rowKey="id"
        search={search}
        onSearch={(value) => { setSearch(value); setPage(1) }}
        searchPlaceholder="Search by course or date..."
        filters={[{
          key: 'status',
          label: 'Status',
          options: [{ value: '', label: 'All statuses' }, ...statuses.map((status) => ({ value: status, label: `${status[0].toUpperCase()}${status.slice(1)}` }))],
        }]}
        filterValues={{ status: statusFilter }}
        onFilterChange={(_, value) => { setStatusFilter(value); setPage(1) }}
        loading={loading}
        emptyMessage="No attendance records match your filters."
        pagination={{
          current_page: page,
          last_page: lastPage,
          total: filteredRecords.length,
          from: filteredRecords.length ? (page - 1) * pageSize + 1 : 0,
          to: Math.min(page * pageSize, filteredRecords.length),
        }}
        onPageChange={setPage}
      />
    </div>
  )
}
