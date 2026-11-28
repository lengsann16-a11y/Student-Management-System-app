import { useEffect, useMemo, useState } from 'react'
import { BookOpen, GraduationCap, Save } from 'lucide-react'
import api from '../api/axios.js'
import fetchAllPages from '../api/fetchAllPages.js'
import { useAuth } from '../context/useAuth.js'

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

function gradeTone(letter) {
  if (letter === 'A' || letter === 'B') return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
  if (letter === 'C') return 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300'
  return 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300'
}

export default function Gradebook() {
  const { user } = useAuth()
  const [courses, setCourses] = useState([])
  const [courseId, setCourseId] = useState('')
  const [students, setStudents] = useState([])
  const [grades, setGrades] = useState([])
  const [assessmentName, setAssessmentName] = useState('')
  const [maxScore, setMaxScore] = useState('100')
  const [scoreDrafts, setScoreDrafts] = useState({})
  const [coursesLoading, setCoursesLoading] = useState(true)
  const [rosterLoading, setRosterLoading] = useState(true)
  const [savingId, setSavingId] = useState(null)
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
    if (!courseId) return undefined

    const controller = new AbortController()
    Promise.all([
      fetchAllPages(api, `/courses/${courseId}/students`, { status: 'enrolled' }, controller.signal),
      fetchAllPages(api, '/grades', { course_id: courseId }, controller.signal),
    ])
      .then(([enrolledStudents, courseGrades]) => {
        setStudents(enrolledStudents)
        setGrades(courseGrades)
        setScoreDrafts({})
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
  }, [courseId])

  const assessmentOptions = useMemo(
    () => [...new Set(grades.map((grade) => grade.assessment_name))].sort((a, b) => a.localeCompare(b)),
    [grades],
  )

  function gradeFor(student) {
    return grades.find((grade) => (
      Number(grade.enrollment_id) === Number(student.enrollment_id)
      && grade.assessment_name === assessmentName
    ))
  }

  function scoreFor(student) {
    const key = String(student.enrollment_id)
    if (Object.prototype.hasOwnProperty.call(scoreDrafts, key)) return scoreDrafts[key]
    return gradeFor(student)?.score ?? ''
  }

  function changeAssessment(value) {
    setAssessmentName(value)
    setScoreDrafts({})
    setSuccess('')
    const existing = grades.find((grade) => grade.assessment_name === value)
    if (existing) setMaxScore(String(existing.max_score))
  }

  function changeCourse(value) {
    setStudents([])
    setGrades([])
    setScoreDrafts({})
    setAssessmentName('')
    setMaxScore('100')
    setCourseId(value)
    setRosterLoading(true)
    setSuccess('')
  }

  function isValidScore(value) {
    const score = Number(value)
    const maximum = Number(maxScore)
    return assessmentName.trim().length > 0
      && value !== ''
      && Number.isFinite(score)
      && Number.isFinite(maximum)
      && maximum > 0
      && score >= 0
      && score <= maximum
  }

  async function saveGrade(student) {
    const scoreValue = scoreFor(student)
    if (!student.enrollment_id || !isValidScore(scoreValue)) return

    const existing = gradeFor(student)
    const payload = {
      assessment_name: assessmentName.trim(),
      score: Number(scoreValue),
      max_score: Number(maxScore),
    }

    setSavingId(student.enrollment_id)
    setError('')
    setSuccess('')
    try {
      const response = existing
        ? await api.put(`/grades/${existing.id}`, payload)
        : await api.post('/grades', { ...payload, enrollment_id: student.enrollment_id })
      const savedGrade = response.data?.data ?? response.data

      setGrades((currentGrades) => existing
        ? currentGrades.map((grade) => grade.id === existing.id ? savedGrade : grade)
        : [...currentGrades, savedGrade])
      setScoreDrafts((currentDrafts) => {
        const nextDrafts = { ...currentDrafts }
        delete nextDrafts[String(student.enrollment_id)]
        return nextDrafts
      })
      setSuccess(`${assessmentName} saved for ${student.name}.`)
    } catch (requestError) {
      setError(errorMessage(requestError))
    } finally {
      setSavingId(null)
    }
  }

  const currentCourse = courses.find((course) => String(course.id) === courseId)

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.15em] text-indigo-600 dark:text-indigo-300">Assessments</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {user?.role === 'teacher' ? 'Teacher gradebook' : 'Gradebook'}
        </h1>
        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">Enter or update scores for active enrollments. Letter grades and GPA points preview as you type.</p>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
          <button type="button" onClick={() => setError('')} aria-label="Dismiss error" className="ml-3 font-semibold underline">Dismiss</button>
        </div>
      )}
      {success && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">{success}</div>
      )}

      <section className="grid gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-3 sm:items-end sm:p-5">
        <div>
          <label htmlFor="gradebook-course" className="text-sm font-semibold text-slate-700 dark:text-slate-200">Course</label>
          <select
            id="gradebook-course"
            value={courseId}
            onChange={(event) => changeCourse(event.target.value)}
            disabled={coursesLoading || !courses.length}
            className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            {!courses.length && <option value="">{coursesLoading ? 'Loading courses…' : 'No courses available'}</option>}
            {courses.map((course) => <option key={course.id} value={course.id}>{course.code} · {course.title}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="grade-assessment" className="text-sm font-semibold text-slate-700 dark:text-slate-200">Assessment</label>
          <input
            id="grade-assessment"
            list="grade-assessment-options"
            value={assessmentName}
            onChange={(event) => changeAssessment(event.target.value)}
            placeholder="e.g. Midterm"
            maxLength={255}
            className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          <datalist id="grade-assessment-options">
            {assessmentOptions.map((name) => <option key={name} value={name} />)}
          </datalist>
        </div>
        <div>
          <label htmlFor="grade-max-score" className="text-sm font-semibold text-slate-700 dark:text-slate-200">Maximum score</label>
          <input
            id="grade-max-score"
            type="number"
            min="0.01"
            step="any"
            value={maxScore}
            onChange={(event) => setMaxScore(event.target.value)}
            className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>
      </section>

      {currentCourse && (
        <div className="flex items-center gap-3 rounded-xl bg-indigo-50 px-4 py-3 text-sm text-indigo-800 dark:bg-indigo-500/10 dark:text-indigo-200">
          <BookOpen size={18} />
          <span className="font-semibold">{currentCourse.title}</span>
          <span className="ml-auto text-xs">{currentCourse.credits} credits</span>
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300"><GraduationCap size={19} /></span>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Enrolled students</h2>
              <p className="mt-0.5 text-xs text-slate-400">{students.length} active enrollment{students.length === 1 ? '' : 's'}</p>
            </div>
          </div>
          {rosterLoading && <span className="text-xs text-slate-400">Loading gradebook…</span>}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-left text-sm">
            <thead className="bg-slate-50/80 text-xs uppercase tracking-wide text-slate-400 dark:bg-slate-800/60">
              <tr>
                <th scope="col" className="px-5 py-3.5 font-semibold">Student</th>
                <th scope="col" className="px-5 py-3.5 font-semibold">Score / {maxScore || '—'}</th>
                <th scope="col" className="px-5 py-3.5 font-semibold">Percentage</th>
                <th scope="col" className="px-5 py-3.5 font-semibold">Grade</th>
                <th scope="col" className="px-5 py-3.5 font-semibold">GPA points</th>
                <th scope="col" className="px-5 py-3.5 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {students.map((student) => {
                const grade = gradeFor(student)
                const score = scoreFor(student)
                const percentage = score !== '' && Number(maxScore) > 0
                  ? Math.round((Number(score) / Number(maxScore)) * 10000) / 100
                  : null
                const letter = percentage === null ? null : letterGrade(percentage)
                const isDirty = Object.prototype.hasOwnProperty.call(scoreDrafts, String(student.enrollment_id))
                  || (grade !== undefined && Number(maxScore) !== Number(grade.max_score))
                const canSave = Boolean(student.enrollment_id && assessmentName.trim() && isValidScore(score) && isDirty)

                return (
                  <tr key={student.enrollment_id ?? student.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800 dark:text-slate-100">{student.name}</p>
                      <p className="text-xs text-slate-400">{student.email}</p>
                    </td>
                    <td className="px-5 py-4">
                      <input
                        type="number"
                        aria-label={`Score for ${student.name}`}
                        min="0"
                        max={Number(maxScore) || undefined}
                        step="any"
                        value={score}
                        onChange={(event) => {
                          setScoreDrafts((current) => ({ ...current, [String(student.enrollment_id)]: event.target.value }))
                          setSuccess('')
                        }}
                        disabled={!assessmentName.trim() || !student.enrollment_id}
                        className="h-9 w-28 rounded-lg border border-slate-200 bg-white px-2.5 text-sm text-slate-800 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                    </td>
                    <td className="px-5 py-4 tabular-nums text-slate-500 dark:text-slate-400">{percentage === null ? '—' : `${percentage}%`}</td>
                    <td className="px-5 py-4">
                      {letter
                        ? <span className={`inline-flex min-w-8 justify-center rounded-lg px-2 py-1 text-xs font-bold ${gradeTone(letter)}`}>{letter}</span>
                        : <span className="text-slate-400">—</span>}
                    </td>
                    <td className="px-5 py-4 tabular-nums text-slate-500 dark:text-slate-400">{letter ? `${gradePoints(letter).toFixed(1)} / 4.0` : '—'}</td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => saveGrade(student)}
                        disabled={!canSave || savingId === student.enrollment_id || rosterLoading}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {savingId === student.enrollment_id ? <span className="size-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Save size={14} />}
                        {grade ? 'Update' : 'Save'}
                      </button>
                    </td>
                  </tr>
                )
              })}
              {!students.length && !rosterLoading && (
                <tr><td colSpan={6} className="px-5 py-14 text-center text-sm text-slate-400">No active students are enrolled in this course.</td></tr>
              )}
              {rosterLoading && (
                <tr><td colSpan={6} className="px-5 py-14 text-center text-sm text-slate-400">Loading active roster and grades…</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
