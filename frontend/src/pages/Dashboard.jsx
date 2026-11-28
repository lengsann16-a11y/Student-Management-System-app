import { useEffect, useState } from 'react'
import { Activity, BookOpen, GraduationCap, UsersRound } from 'lucide-react'
import api from '../api/axios.js'
import { useAuth } from '../context/useAuth.js'
import StatCard from '../components/ui/StatCard.jsx'

function formatRole(role) {
  return role ? `${role[0].toUpperCase()}${role.slice(1)}` : 'Member'
}

function ProgressMetric({ label, value, total, tone }) {
  const percent = total > 0 ? Math.round((value / total) * 100) : 0
  const barColor = tone === 'emerald' ? 'bg-emerald-500' : 'bg-rose-500'

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3 text-sm">
        <span className="font-medium text-slate-600 dark:text-slate-300">{label}</span>
        <span className="tabular-nums text-slate-500 dark:text-slate-400">{value} <span className="text-slate-400">({percent}%)</span></span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
      >
        <div className={`h-full rounded-full transition-all ${barColor}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [meta, setMeta] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    api.get('/dashboard', { signal: controller.signal })
      .then((response) => {
        setStats(response.data?.data ?? null)
        setMeta(response.data?.meta ?? null)
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setError(requestError.response?.data?.message || requestError.message || 'Dashboard data could not be loaded.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [])

  const passCount = Number(stats?.pass_count ?? 0)
  const failCount = Number(stats?.fail_count ?? 0)
  const assessmentCount = passCount + failCount

  return (
    <div className="space-y-7">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-700 px-6 py-7 text-white shadow-xl shadow-indigo-200/50 sm:px-8 sm:py-9 dark:shadow-none">
        <div className="pointer-events-none absolute -right-10 -top-20 size-72 rounded-full border-[36px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-28 right-40 size-64 rounded-full border-[28px] border-white/5" />
        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-indigo-50 ring-1 ring-white/15">
            <span className="size-1.5 rounded-full bg-emerald-300" />
            {formatRole(user?.role)} workspace
          </span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
            Welcome back, {user?.name?.split(' ')[0] || 'there'}.
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-indigo-100 sm:text-base">
            Review student, attendance, and academic performance at a glance.
          </p>
        </div>
        <div className="relative mt-6 flex items-center gap-2 text-xs font-medium text-indigo-100">
          <Activity size={15} />
          Live data from your account
        </div>
      </section>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">Analytics overview</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Key numbers for your role and courses.</p>
        </div>
        {loading && <span className="text-xs font-medium text-slate-400">Refreshing dashboard…</span>}
      </div>

      {error && (
        <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          Dashboard data could not be loaded: {error}
        </div>
      )}

      {loading && !stats ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
          ))}
        </div>
      ) : stats ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total students" value={stats.total_students} detail={user?.role === 'student' ? 'Your student account' : 'Students in your scope'} icon={UsersRound} tone="indigo" />
            <StatCard label="Active courses" value={stats.active_courses} detail="Courses available to your role" icon={BookOpen} tone="emerald" />
            <StatCard label="Attendance rate" value={`${stats.attendance_rate}%`} detail={meta?.attendance_rate_note || 'Based on recorded attendance'} icon={Activity} tone="amber" />
            <StatCard label="Pass / fail assessments" value={`${passCount} / ${failCount}`} detail="Passing threshold: 60%" icon={GraduationCap} tone="rose" />
          </div>

          <section className="grid gap-6 rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6 lg:grid-cols-2">
            <div>
              <div className="mb-5">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">Assessment outcomes</h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Pass and fail counts across assessments in your scope.</p>
              </div>
              <div className="space-y-5">
                <ProgressMetric label="Passing" value={passCount} total={assessmentCount} tone="emerald" />
                <ProgressMetric label="Needs attention" value={failCount} total={assessmentCount} tone="rose" />
              </div>
            </div>
            <div className="rounded-2xl bg-slate-50 p-5 dark:bg-slate-800/60">
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
                  <Activity size={19} />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Attendance health</h3>
                  <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                    {meta?.attendance_rate_note || 'Percentage of recorded attendance marked present.'}
                  </p>
                </div>
              </div>
              <div className="mt-6 flex items-end justify-between">
                <span className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white">{stats.attendance_rate}%</span>
                <span className="pb-1 text-xs font-semibold text-slate-400">present</span>
              </div>
              <div role="progressbar" aria-label="Attendance rate" aria-valuenow={Number(stats.attendance_rate) || 0} aria-valuemin={0} aria-valuemax={100} className="mt-3 h-2.5 overflow-hidden rounded-full bg-white dark:bg-slate-700">
                <div className="h-full rounded-full bg-indigo-500 transition-all" style={{ width: `${Math.min(100, Math.max(0, Number(stats.attendance_rate) || 0))}%` }} />
              </div>
            </div>
          </section>
        </>
      ) : !error ? (
        <p className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          No dashboard statistics were returned by the API.
        </p>
      ) : null}
    </div>
  )
}
