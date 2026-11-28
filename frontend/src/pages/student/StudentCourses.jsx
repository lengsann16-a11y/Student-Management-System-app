import { useEffect, useMemo, useState } from 'react'
import { BookOpen, CalendarDays, GraduationCap } from 'lucide-react'
import api from '../../api/axios.js'
import { useAuth } from '../../context/useAuth.js'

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

export default function StudentCourses() {
  const { user } = useAuth()
  const [enrollments, setEnrollments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user?.id) return undefined

    const controller = new AbortController()
    api.get(`/students/${user.id}/schedule`, { signal: controller.signal })
      .then((response) => setEnrollments(response.data?.data ?? []))
      .catch((requestError) => {
        if (!controller.signal.aborted) setError(errorMessage(requestError))
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [user?.id])

  const totalCredits = useMemo(
    () => enrollments.reduce((total, enrollment) => total + Number(enrollment.course?.credits ?? 0), 0),
    [enrollments],
  )

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.15em] text-indigo-600 dark:text-indigo-300">Student portal</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">My courses</h1>
        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">Your active course schedule and assigned instructors.</p>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">{error}</div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <span className="grid size-11 place-items-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300"><BookOpen size={20} /></span>
          <div><p className="text-xs font-medium text-slate-500 dark:text-slate-400">Active courses</p><p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{loading ? '—' : enrollments.length}</p></div>
        </div>
        <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <span className="grid size-11 place-items-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300"><GraduationCap size={20} /></span>
          <div><p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total credits</p><p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{loading ? '—' : totalCredits}</p></div>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((item) => <div key={item} className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />)}
        </div>
      ) : enrollments.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {enrollments.map((enrollment) => {
            const course = enrollment.course
            return (
              <article key={enrollment.id} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-200/30 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
                <div className="flex items-start justify-between gap-3">
                  <span className="grid size-11 place-items-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300"><BookOpen size={20} /></span>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">{course?.credits} credits</span>
                </div>
                <p className="mt-5 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">{course?.code}</p>
                <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">{course?.title}</h2>
                <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Instructor: {course?.teacher?.name ?? 'Not assigned'}</p>
                <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-400 dark:border-slate-800">
                  <CalendarDays size={14} />
                  Enrolled {formatDate(enrollment.enrolled_at)}
                </div>
              </article>
            )
          })}
        </div>
      ) : !error ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center dark:border-slate-700 dark:bg-slate-900">
          <BookOpen className="mx-auto text-slate-300 dark:text-slate-600" size={30} />
          <h2 className="mt-3 text-sm font-bold text-slate-800 dark:text-slate-100">No active enrollments</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Your current courses will appear here once you are enrolled.</p>
        </div>
      ) : null}
    </div>
  )
}
