import { useEffect, useMemo, useState } from 'react'
import { Check, CheckCheck, ClipboardCheck, Save } from 'lucide-react'
import api from '../api/axios.js'
import fetchAllPages from '../api/fetchAllPages.js'

const statuses = [
  { value: 'present', label: 'Present', color: 'emerald' },
  { value: 'absent', label: 'Absent', color: 'rose' },
  { value: 'late', label: 'Late', color: 'amber' },
  { value: 'excused', label: 'Excused', color: 'indigo' },
]

const statusStyles = {
  present: {
    selected: 'border-emerald-500 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-500/15 dark:bg-emerald-500/10 dark:text-emerald-300',
    idle: 'border-slate-200 text-slate-500 hover:border-emerald-300 hover:text-emerald-700 dark:border-slate-700 dark:text-slate-400',
  },
  absent: {
    selected: 'border-rose-500 bg-rose-50 text-rose-700 ring-2 ring-rose-500/15 dark:bg-rose-500/10 dark:text-rose-300',
    idle: 'border-slate-200 text-slate-500 hover:border-rose-300 hover:text-rose-700 dark:border-slate-700 dark:text-slate-400',
  },
  late: {
    selected: 'border-amber-500 bg-amber-50 text-amber-700 ring-2 ring-amber-500/15 dark:bg-amber-500/10 dark:text-amber-300',
    idle: 'border-slate-200 text-slate-500 hover:border-amber-300 hover:text-amber-700 dark:border-slate-700 dark:text-slate-400',
  },
  excused: {
    selected: 'border-indigo-500 bg-indigo-50 text-indigo-700 ring-2 ring-indigo-500/15 dark:bg-indigo-500/10 dark:text-indigo-300',
    idle: 'border-slate-200 text-slate-500 hover:border-indigo-300 hover:text-indigo-700 dark:border-slate-700 dark:text-slate-400',
  },
}

function localDateValue() {
  const date = new Date()
  const offset = date.getTimezoneOffset()
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 10)
}

function errorMessage(error) {
  return error.response?.data?.message || error.message || 'The request could not be completed.'
}

export default function Attendance() {
  const [courses, setCourses] = useState([])
  const [courseId, setCourseId] = useState('')
  const [date, setDate] = useState(localDateValue)
  const [rows, setRows] = useState([])
  const [coursesLoading, setCoursesLoading] = useState(true)
  const [rosterLoading, setRosterLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    fetchAllPages(api, '/courses', {}, controller.signal)
      .then((items) => {
        setCourses(items)
        if (items.length) setCourseId(String(items[0].id))
        else setRosterLoading(false)
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setError(errorMessage(requestError))
          setRosterLoading(false)
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setCoursesLoading(false)
      })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    if (!courseId || !date) return undefined

    const controller = new AbortController()
    Promise.all([
      fetchAllPages(api, `/courses/${courseId}/students`, { status: 'enrolled' }, controller.signal),
      fetchAllPages(api, '/attendances', { course_id: courseId, date }, controller.signal),
    ])
      .then(([students, attendanceRecords]) => {
        const existingByStudent = new Map(
          attendanceRecords.map((record) => [String(record.student_id), record.status]),
        )
        setRows(students.map((student) => ({
          ...student,
          status: existingByStudent.get(String(student.id)) ?? '',
        })))
        setError('')
        setSuccess('')
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) setError(errorMessage(requestError))
      })
      .finally(() => {
        if (!controller.signal.aborted) setRosterLoading(false)
      })

    return () => controller.abort()
  }, [courseId, date])

  const markedCount = useMemo(() => rows.filter((row) => row.status).length, [rows])
  const allMarked = rows.length > 0 && markedCount === rows.length

  function setStudentStatus(studentId, status) {
    setRows((currentRows) => currentRows.map((row) => (
      row.id === studentId ? { ...row, status } : row
    )))
    setSuccess('')
  }

  function markAllPresent() {
    setRows((currentRows) => currentRows.map((row) => ({ ...row, status: 'present' })))
    setSuccess('')
  }

  async function saveAttendance(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      await api.post(`/courses/${courseId}/attendance/bulk`, {
        date,
        attendances: rows.map(({ id, status }) => ({ student_id: id, status })),
      })
      setSuccess(`Attendance saved for ${rows.length} students on ${date}.`)
    } catch (requestError) {
      setError(errorMessage(requestError))
    } finally {
      setSaving(false)
    }
  }

  const counts = statuses.reduce((result, status) => {
    result[status.value] = rows.filter((row) => row.status === status.value).length
    return result
  }, {})

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.15em] text-indigo-600 dark:text-indigo-300">Classroom</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Daily attendance</h1>
        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">Choose a course and date, mark each enrolled student, and save the sheet in one request.</p>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
          <button type="button" onClick={() => setError('')} aria-label="Dismiss error" className="ml-3 font-semibold underline">Dismiss</button>
        </div>
      )}
      {success && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          {success}
        </div>
      )}

      <section className="grid gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-[minmax(0,1fr)_220px_auto] sm:items-end sm:p-5">
        <div>
          <label htmlFor="attendance-course" className="text-sm font-semibold text-slate-700 dark:text-slate-200">Course</label>
          <select
            id="attendance-course"
            value={courseId}
            onChange={(event) => {
              setCourseId(event.target.value)
              setRows([])
              setRosterLoading(Boolean(event.target.value && date))
            }}
            disabled={coursesLoading || !courses.length}
            className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            {!courses.length && <option value="">{coursesLoading ? 'Loading courses…' : 'No courses available'}</option>}
            {courses.map((course) => <option key={course.id} value={course.id}>{course.code} · {course.title}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="attendance-date" className="text-sm font-semibold text-slate-700 dark:text-slate-200">Attendance date</label>
          <input
            id="attendance-date"
            type="date"
            value={date}
            onChange={(event) => {
              setDate(event.target.value)
              setRows([])
              setRosterLoading(Boolean(event.target.value && courseId))
            }}
            className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>
        <button
          type="button"
          onClick={markAllPresent}
          disabled={rosterLoading || !rows.length}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-emerald-200 px-4 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-emerald-900 dark:text-emerald-300 dark:hover:bg-emerald-500/10"
        >
          <CheckCheck size={17} /> Mark all present
        </button>
      </section>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {statuses.map((status) => (
          <div key={status.value} className="rounded-xl border border-slate-200/80 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{status.label}</p>
            <p className="mt-1 text-xl font-bold tabular-nums text-slate-900 dark:text-white">{counts[status.value] ?? 0}</p>
          </div>
        ))}
      </div>

      <form onSubmit={saveAttendance} className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
              <ClipboardCheck size={19} />
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Enrolled student roster</h2>
              <p className="mt-0.5 text-xs text-slate-400">{markedCount} of {rows.length} students marked</p>
            </div>
          </div>
          <button
            type="submit"
            disabled={saving || rosterLoading || !allMarked}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm shadow-indigo-300 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 dark:shadow-none"
          >
            {saving ? <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Save size={16} />}
            {saving ? 'Saving…' : 'Save attendance'}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-50/80 text-xs uppercase tracking-wide text-slate-400 dark:bg-slate-800/60">
              <tr>
                <th scope="col" className="px-5 py-3.5 font-semibold">Student</th>
                <th scope="col" className="px-5 py-3.5 font-semibold">Mark attendance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rows.map((student) => (
                <tr key={student.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      {student.avatar_url
                        ? <img src={student.avatar_url} alt="" className="size-9 rounded-full object-cover" />
                        : <span className="grid size-9 place-items-center rounded-full bg-slate-100 text-xs font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-300">{student.name?.slice(0, 1)?.toUpperCase()}</span>}
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-slate-100">{student.name}</p>
                        <p className="text-xs text-slate-400">{student.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-2" role="group" aria-label={`Attendance for ${student.name}`}>
                      {statuses.map((status) => {
                        const selected = student.status === status.value
                        return (
                          <button
                            key={status.value}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => setStudentStatus(student.id, status.value)}
                            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition ${statusStyles[status.value][selected ? 'selected' : 'idle']}`}
                          >
                            {selected && <Check size={13} />}
                            {status.label}
                          </button>
                        )
                      })}
                    </div>
                  </td>
                </tr>
              ))}
              {!date && !rosterLoading && (
                <tr>
                  <td colSpan={2} className="px-5 py-14 text-center text-sm text-slate-400">
                    Choose an attendance date to load the roster.
                  </td>
                </tr>
              )}
              {date && !rows.length && !rosterLoading && (
                <tr>
                  <td colSpan={2} className="px-5 py-14 text-center text-sm text-slate-400">
                    {courseId ? 'No active students are enrolled in this course.' : 'No courses are available for attendance.'}
                  </td>
                </tr>
              )}
              {rosterLoading && (
                <tr>
                  <td colSpan={2} className="px-5 py-14 text-center text-sm text-slate-400">
                    <span className="inline-flex items-center gap-2"><span className="size-4 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" /> Loading roster…</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </form>
    </div>
  )
}
