import { useEffect, useState } from 'react'
import { BookOpen, Pencil, Plus, UsersRound } from 'lucide-react'
import api from '../api/axios.js'
import DataTable from '../components/ui/DataTable.jsx'
import Modal from '../components/ui/Modal.jsx'
import { useAuth } from '../context/useAuth.js'

function responseMessage(error) {
  return error.response?.data?.message || error.message || 'The request could not be completed.'
}

function inputClass(hasError = false) {
  return `mt-1.5 h-10 w-full rounded-xl border bg-white px-3 text-sm text-slate-800 outline-none transition focus:ring-4 dark:bg-slate-800 dark:text-white ${
    hasError
      ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-500/10 dark:border-rose-800'
      : 'border-slate-200 focus:border-indigo-400 focus:ring-indigo-500/10 dark:border-slate-700'
  }`
}

export default function Courses() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const canManageRoster = ['admin', 'teacher'].includes(user?.role)
  const [courses, setCourses] = useState([])
  const [teachers, setTeachers] = useState([])
  const [loading, setLoading] = useState(true)
  const [pageError, setPageError] = useState('')
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [teacherFilter, setTeacherFilter] = useState('')
  const [sortBy, setSortBy] = useState('code')
  const [sortDirection, setSortDirection] = useState('asc')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState(null)
  const [refresh, setRefresh] = useState(0)
  const [editorOpen, setEditorOpen] = useState(false)
  const [editingCourse, setEditingCourse] = useState(null)
  const [form, setForm] = useState({ code: '', title: '', credits: '3', teacher_id: '' })
  const [formErrors, setFormErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [rosterCourse, setRosterCourse] = useState(null)
  const [roster, setRoster] = useState([])
  const [rosterLoading, setRosterLoading] = useState(false)
  const [rosterError, setRosterError] = useState('')
  const [rosterSearch, setRosterSearch] = useState('')
  const [debouncedRosterSearch, setDebouncedRosterSearch] = useState('')
  const [rosterStatus, setRosterStatus] = useState('all')
  const [rosterPage, setRosterPage] = useState(1)
  const [rosterPagination, setRosterPagination] = useState(null)
  const [rosterRefresh, setRosterRefresh] = useState(0)
  const [pendingStudentId, setPendingStudentId] = useState(null)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search), 300)
    return () => window.clearTimeout(timer)
  }, [search])

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedRosterSearch(rosterSearch), 300)
    return () => window.clearTimeout(timer)
  }, [rosterSearch])

  useEffect(() => {
    if (!isAdmin) return undefined

    const controller = new AbortController()
    api.get('/teachers', { signal: controller.signal })
      .then((response) => setTeachers(response.data?.data ?? []))
      .catch((error) => {
        if (!controller.signal.aborted) setPageError(responseMessage(error))
      })
    return () => controller.abort()
  }, [isAdmin])

  useEffect(() => {
    const controller = new AbortController()
    const params = {
      page,
      per_page: 10,
      sort_by: sortBy,
      sort_direction: sortDirection,
    }
    if (debouncedSearch) params.search = debouncedSearch
    if (teacherFilter) params.teacher_id = teacherFilter

    api.get('/courses', { params, signal: controller.signal })
      .then((response) => {
        setCourses(response.data?.data ?? [])
        setPagination(response.data?.meta ?? null)
      })
      .catch((error) => {
        if (!controller.signal.aborted) setPageError(responseMessage(error))
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [page, debouncedSearch, teacherFilter, sortBy, sortDirection, refresh])

  useEffect(() => {
    if (!rosterCourse) return undefined
    const controller = new AbortController()
    const params = { page: rosterPage, per_page: 8, status: rosterStatus }
    if (debouncedRosterSearch) params.search = debouncedRosterSearch

    api.get(`/courses/${rosterCourse.id}/students`, { params, signal: controller.signal })
      .then((response) => {
        setRoster(response.data?.data ?? [])
        setRosterPagination(response.data?.meta ?? null)
        setRosterError('')
      })
      .catch((error) => {
        if (!controller.signal.aborted) setRosterError(responseMessage(error))
      })
      .finally(() => {
        if (!controller.signal.aborted) setRosterLoading(false)
      })
    return () => controller.abort()
  }, [rosterCourse, rosterPage, rosterStatus, debouncedRosterSearch, rosterRefresh])

  function startCreate() {
    setEditingCourse(null)
    setForm({ code: '', title: '', credits: '3', teacher_id: teachers[0] ? String(teachers[0].id) : '' })
    setFormErrors({})
    setFormError('')
    setEditorOpen(true)
  }

  function startEdit(course) {
    setEditingCourse(course)
    setForm({
      code: course.code,
      title: course.title,
      credits: String(course.credits),
      teacher_id: String(course.teacher_id),
    })
    setFormErrors({})
    setFormError('')
    setEditorOpen(true)
  }

  function fieldError(field) {
    return formErrors[field]?.[0]
  }

  async function saveCourse(event) {
    event.preventDefault()
    setSaving(true)
    setFormErrors({})
    setFormError('')
    const payload = {
      code: form.code,
      title: form.title,
      credits: Number(form.credits),
      teacher_id: Number(form.teacher_id),
    }

    try {
      if (editingCourse) await api.put(`/courses/${editingCourse.id}`, payload)
      else await api.post('/courses', payload)
      setEditorOpen(false)
      setLoading(true)
      setRefresh((value) => value + 1)
    } catch (error) {
      setFormErrors(error.response?.data?.errors ?? {})
      setFormError(responseMessage(error))
    } finally {
      setSaving(false)
    }
  }

  async function updateEnrollment(student) {
    if (!rosterCourse) return
    setPendingStudentId(student.id)
    setRosterLoading(true)
    setRosterError('')
    try {
      if (student.is_enrolled) {
        await api.delete(`/courses/${rosterCourse.id}/students/${student.id}`)
      } else {
        await api.post(`/courses/${rosterCourse.id}/students`, { student_id: student.id })
      }
      setLoading(true)
      setRosterRefresh((value) => value + 1)
      setRefresh((value) => value + 1)
    } catch (error) {
      setRosterError(responseMessage(error))
    } finally {
      setPendingStudentId(null)
    }
  }

  function openRoster(course) {
    setRosterCourse(course)
    setRoster([])
    setRosterError('')
    setRosterSearch('')
    setDebouncedRosterSearch('')
    setRosterStatus('all')
    setRosterPage(1)
    setRosterLoading(true)
  }

  const columns = [
    {
      key: 'code',
      label: 'Course',
      sortable: true,
      render: (course) => (
        <div>
          <p className="font-semibold text-slate-800 dark:text-slate-100">{course.title}</p>
          <p className="mt-0.5 text-xs font-medium text-slate-400">{course.code}</p>
        </div>
      ),
    },
    {
      key: 'teacher',
      label: 'Teacher',
      render: (course) => course.teacher?.name ?? '—',
    },
    {
      key: 'credits',
      label: 'Credits',
      sortable: true,
      render: (course) => <span className="tabular-nums">{course.credits}</span>,
    },
    {
      key: 'students_count',
      label: 'Enrolled',
      render: (course) => <span className="tabular-nums">{course.students_count ?? 0}</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (course) => (
        <div className="flex items-center gap-1">
          {canManageRoster && (
            <button type="button" onClick={() => openRoster(course)} className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-indigo-500/10">
              <UsersRound size={14} /> Students
            </button>
          )}
          {isAdmin && (
            <button type="button" onClick={() => startEdit(course)} className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">
              <Pencil size={14} /> Edit
            </button>
          )}
        </div>
      ),
    },
  ]

  const rosterColumns = [
    {
      key: 'name',
      label: 'Student',
      render: (student) => (
        <div>
          <p className="font-semibold text-slate-800 dark:text-slate-100">{student.name}</p>
          <p className="text-xs text-slate-400">{student.email}</p>
        </div>
      ),
    },
    {
      key: 'enrolled_at',
      label: 'Enrollment',
      render: (student) => student.is_enrolled
        ? <span className="text-xs text-slate-500 dark:text-slate-400">{student.enrolled_at || 'Enrolled'}</span>
        : <span className="text-xs text-slate-400">Not enrolled</span>,
    },
    {
      key: 'action',
      label: 'Action',
      render: (student) => (
        <button
          type="button"
          onClick={() => updateEnrollment(student)}
          disabled={pendingStudentId === student.id}
          className={`h-8 rounded-lg px-3 text-xs font-semibold disabled:opacity-50 ${
            student.is_enrolled
              ? 'text-rose-600 hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-500/10'
              : 'bg-indigo-600 text-white hover:bg-indigo-700'
          }`}
        >
          {pendingStudentId === student.id ? 'Saving…' : student.is_enrolled ? 'Withdraw' : 'Enroll'}
        </button>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-indigo-600 dark:text-indigo-300">Academics</p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Courses</h1>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">Browse courses, manage teacher assignments, and maintain active rosters.</p>
        </div>
        {isAdmin && (
          <button type="button" onClick={startCreate} className="inline-flex h-10 items-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm shadow-indigo-300 hover:bg-indigo-700 dark:shadow-none">
            <Plus size={17} /> Add course
          </button>
        )}
      </div>

      {pageError && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          {pageError}
          <button type="button" onClick={() => setPageError('')} aria-label="Dismiss error" className="ml-3 font-semibold underline">Dismiss</button>
        </div>
      )}

      <DataTable
        columns={columns}
        rows={courses}
        search={search}
        onSearch={(value) => { setSearch(value); setPage(1); setLoading(true) }}
        searchPlaceholder="Search course code or title..."
        filters={isAdmin ? [{
          key: 'teacher_id',
          label: 'Teacher',
          options: [{ value: '', label: 'All teachers' }, ...teachers.map((teacher) => ({ value: String(teacher.id), label: teacher.name }))],
        }] : []}
        filterValues={{ teacher_id: teacherFilter }}
        onFilterChange={(key, value) => {
          if (key === 'teacher_id') {
            setTeacherFilter(value)
            setPage(1)
            setLoading(true)
          }
        }}
        sortBy={sortBy}
        sortDirection={sortDirection}
        onSortChange={(key, direction) => { setSortBy(key); setSortDirection(direction); setPage(1); setLoading(true) }}
        pagination={pagination}
        onPageChange={(value) => { setPage(value); setLoading(true) }}
        loading={loading}
        emptyMessage="No courses match your search and filters."
      />

      <Modal
        open={editorOpen}
        title={editingCourse ? 'Edit course' : 'Create course'}
        onClose={() => setEditorOpen(false)}
        onSubmit={saveCourse}
        isSubmitting={saving}
        submitLabel={editingCourse ? 'Save changes' : 'Create course'}
        error={formError}
      >
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="course-code" className="text-sm font-semibold text-slate-700 dark:text-slate-200">Course code</label>
              <input id="course-code" value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value })} className={inputClass(Boolean(fieldError('code')))} required />
              {fieldError('code') && <p className="mt-1 text-xs text-rose-600">{fieldError('code')}</p>}
            </div>
            <div>
              <label htmlFor="course-credits" className="text-sm font-semibold text-slate-700 dark:text-slate-200">Credits</label>
              <input id="course-credits" type="number" min="1" max="255" value={form.credits} onChange={(event) => setForm({ ...form, credits: event.target.value })} className={inputClass(Boolean(fieldError('credits')))} required />
              {fieldError('credits') && <p className="mt-1 text-xs text-rose-600">{fieldError('credits')}</p>}
            </div>
          </div>
          <div>
            <label htmlFor="course-title" className="text-sm font-semibold text-slate-700 dark:text-slate-200">Course title</label>
            <input id="course-title" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className={inputClass(Boolean(fieldError('title')))} required />
            {fieldError('title') && <p className="mt-1 text-xs text-rose-600">{fieldError('title')}</p>}
          </div>
          <div>
            <label htmlFor="course-teacher" className="text-sm font-semibold text-slate-700 dark:text-slate-200">Assigned teacher</label>
            <select id="course-teacher" value={form.teacher_id} onChange={(event) => setForm({ ...form, teacher_id: event.target.value })} className={inputClass(Boolean(fieldError('teacher_id')))} required>
              <option value="" disabled>Select a teacher</option>
              {teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.name} · {teacher.email}</option>)}
            </select>
            {fieldError('teacher_id') && <p className="mt-1 text-xs text-rose-600">{fieldError('teacher_id')}</p>}
          </div>
        </div>
      </Modal>

      <Modal
        open={Boolean(rosterCourse)}
        title={rosterCourse ? `${rosterCourse.code} · Student roster` : 'Student roster'}
        onClose={() => setRosterCourse(null)}
        onSubmit={(event) => { event.preventDefault(); setRosterCourse(null) }}
        submitLabel="Done"
        size="max-w-4xl"
        error={rosterError}
      >
        {rosterCourse && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 rounded-xl bg-indigo-50 px-3.5 py-3 text-sm text-indigo-800 dark:bg-indigo-500/10 dark:text-indigo-200">
              <BookOpen size={17} />
              <span className="font-semibold">{rosterCourse.title}</span>
              <span className="ml-auto text-xs">{rosterCourse.credits} credits</span>
            </div>
            <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">
              Withdrawing preserves the student's grade history and transcript. Teachers can manage rosters only for their assigned courses.
            </p>
            <DataTable
              columns={rosterColumns}
              rows={roster}
              search={rosterSearch}
              onSearch={(value) => { setRosterSearch(value); setRosterPage(1); setRosterLoading(true) }}
              searchPlaceholder="Search student name or email..."
              filters={[{
                key: 'status',
                label: 'Show',
                options: [
                  { value: 'all', label: 'All students' },
                  { value: 'enrolled', label: 'Enrolled' },
                  { value: 'available', label: 'Available' },
                ],
              }]}
              filterValues={{ status: rosterStatus }}
              onFilterChange={(_, value) => { setRosterStatus(value); setRosterPage(1); setRosterLoading(true) }}
              pagination={rosterPagination}
              onPageChange={(value) => { setRosterPage(value); setRosterLoading(true) }}
              loading={rosterLoading}
              emptyMessage="No students found for this roster filter."
            />
          </div>
        )}
      </Modal>
    </div>
  )
}
