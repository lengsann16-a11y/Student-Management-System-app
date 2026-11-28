import { useEffect, useMemo, useState } from 'react'
import { Award, Download, FileText, GraduationCap } from 'lucide-react'
import api from '../../api/axios.js'
import fetchAllPages from '../../api/fetchAllPages.js'
import DataTable from '../../components/ui/DataTable.jsx'
import { useAuth } from '../../context/useAuth.js'

function letterGrade(percentage) {
  if (percentage >= 90) return 'A'
  if (percentage >= 80) return 'B'
  if (percentage >= 70) return 'C'
  if (percentage >= 60) return 'D'
  return 'F'
}

function gradePoints(letter) {
  return ({ A: 4, B: 3, C: 2, D: 1, F: 0 })[letter] ?? 0
}

function errorMessage(error) {
  return error.response?.data?.message || error.message || 'The request could not be completed.'
}

function badgeStyle(letter) {
  if (letter === 'A' || letter === 'B') return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
  if (letter === 'C') return 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300'
  return 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300'
}

function buildTranscript(enrollments, grades) {
  const grouped = new Map()

  for (const enrollment of enrollments) {
    const id = String(enrollment.id ?? enrollment.enrollment_id)
    if (!id || id === 'undefined') continue
    grouped.set(id, {
      enrollmentId: id,
      enrolledAt: enrollment.enrolled_at,
      course: enrollment.course,
      active: true,
      assessments: [],
    })
  }

  for (const grade of grades) {
    const id = String(grade.enrollment_id)
    const group = grouped.get(id) ?? {
      enrollmentId: id,
      enrolledAt: grade.enrollment?.enrolled_at,
      course: grade.enrollment?.course,
      active: false,
      assessments: [],
    }
    group.assessments.push(grade)
    grouped.set(id, group)
  }

  return [...grouped.values()]
    .map((entry) => {
      const average = entry.assessments.length
        ? Math.round((entry.assessments.reduce((sum, grade) => sum + Number(grade.percentage), 0) / entry.assessments.length) * 100) / 100
        : null
      const letter = average === null ? null : letterGrade(average)

      return {
        ...entry,
        average,
        letter,
        gpaPoints: letter === null ? null : gradePoints(letter),
      }
    })
    .sort((a, b) => String(a.course?.code ?? '').localeCompare(String(b.course?.code ?? '')))
}

function formatDate(value) {
  if (!value) return '—'
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export default function StudentGrades() {
  const { user } = useAuth()
  const [enrollments, setEnrollments] = useState([])
  const [grades, setGrades] = useState([])
  const [loading, setLoading] = useState(true)
  const [downloading, setDownloading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user?.id) return undefined

    const controller = new AbortController()
    Promise.all([
      api.get(`/students/${user.id}/schedule`, { signal: controller.signal }),
      fetchAllPages(api, '/grades', {}, controller.signal),
    ])
      .then(([scheduleResponse, gradeRecords]) => {
        setEnrollments(scheduleResponse.data?.data ?? [])
        setGrades(gradeRecords)
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) setError(errorMessage(requestError))
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [user?.id])

  const transcript = useMemo(() => buildTranscript(enrollments, grades), [enrollments, grades])
  const gradedCourses = transcript.filter((course) => course.gpaPoints !== null)
  const credits = gradedCourses.reduce((sum, course) => sum + Number(course.course?.credits ?? 0), 0)
  const gpa = credits
    ? Math.round((gradedCourses.reduce((sum, course) => sum + course.gpaPoints * Number(course.course?.credits ?? 0), 0) / credits) * 100) / 100
    : null
  const assessmentCount = grades.length

  async function downloadReportCard() {
    setDownloading(true)
    setError('')
    try {
      const response = await api.get(`/students/${user.id}/report-card.pdf`, { responseType: 'blob' })
      const url = URL.createObjectURL(response.data)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = `report-card-${user.id}.pdf`
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 0)
    } catch (requestError) {
      setError(errorMessage(requestError))
    } finally {
      setDownloading(false)
    }
  }

  const columns = [
    {
      key: 'course',
      label: 'Course',
      render: (course) => (
        <div>
          <p className="font-semibold text-slate-800 dark:text-slate-100">{course.course?.title ?? 'Course'}</p>
          <p className="text-xs text-slate-400">{course.course?.code}</p>
        </div>
      ),
    },
    { key: 'credits', label: 'Credits', render: (course) => course.course?.credits ?? '—' },
    { key: 'enrolled_at', label: 'Enrolled', render: (course) => <span className="whitespace-nowrap">{formatDate(course.enrolledAt)}</span> },
    {
      key: 'average',
      label: 'Average',
      render: (course) => course.average === null ? <span className="text-slate-400">Not graded</span> : `${course.average}%`,
    },
    {
      key: 'letter',
      label: 'Grade',
      render: (course) => course.letter
        ? <span className={`inline-flex min-w-8 justify-center rounded-lg px-2 py-1 text-xs font-bold ${badgeStyle(course.letter)}`}>{course.letter}</span>
        : <span className="text-slate-400">—</span>,
    },
    {
      key: 'gpa',
      label: 'GPA points',
      render: (course) => course.gpaPoints === null ? '—' : `${course.gpaPoints.toFixed(1)} / 4.0`,
    },
    {
      key: 'status',
      label: 'Status',
      render: (course) => (
        <span className={`inline-flex rounded-lg px-2.5 py-1 text-xs font-semibold ${course.active ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`}>
          {course.active ? 'In progress' : 'Completed / withdrawn'}
        </span>
      ),
    },
    {
      key: 'assessments',
      label: 'Assessments',
      render: (course) => course.assessments.length ? (
        <details className="min-w-52">
          <summary className="cursor-pointer text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-300">
            View {course.assessments.length} assessment{course.assessments.length === 1 ? '' : 's'}
          </summary>
          <div className="mt-2 space-y-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
            {course.assessments.map((assessment) => (
              <div key={assessment.id} className="flex items-center justify-between gap-3 text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-200">{assessment.assessment_name}</span>
                <span className="whitespace-nowrap text-slate-500 dark:text-slate-400">{assessment.score}/{assessment.max_score} · {assessment.letter_grade}</span>
              </div>
            ))}
          </div>
        </details>
      ) : <span className="text-xs text-slate-400">None</span>,
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-indigo-600 dark:text-indigo-300">Student portal</p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">My grades & transcript</h1>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">Review assessment results, course averages, and your credit-weighted GPA.</p>
        </div>
        <button
          type="button"
          onClick={downloadReportCard}
          disabled={downloading || loading}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm shadow-indigo-300 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 dark:shadow-none"
        >
          {downloading ? <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Download size={16} />}
          {downloading ? 'Preparing…' : 'Download official report card'}
        </button>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
          <button type="button" onClick={() => setError('')} aria-label="Dismiss error" className="ml-3 font-semibold underline">Dismiss</button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400"><Award size={16} /> Cumulative GPA</div>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{loading ? '—' : gpa === null ? '—' : gpa.toFixed(2)}</p>
          <p className="mt-1 text-xs text-slate-400">Credit-weighted · 4.0 scale</p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400"><GraduationCap size={16} /> Courses on transcript</div>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{loading ? '—' : transcript.length}</p>
          <p className="mt-1 text-xs text-slate-400">Includes completed and withdrawn history</p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400"><FileText size={16} /> Assessments recorded</div>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{loading ? '—' : assessmentCount}</p>
          <p className="mt-1 text-xs text-slate-400">Individual graded assessments</p>
        </div>
      </div>

      <DataTable
        columns={columns}
        rows={transcript}
        rowKey="enrollmentId"
        loading={loading}
        emptyMessage="No courses or grades have been recorded yet."
      />
      <p className="text-xs leading-5 text-slate-400">
        Course averages are calculated from recorded assessments. GPA points use the standard A–F scale and are weighted by course credits.
      </p>
    </div>
  )
}
