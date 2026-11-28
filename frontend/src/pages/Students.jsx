import { useEffect, useState } from 'react'
import { Download, Pencil, Plus, UserRound } from 'lucide-react'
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

export default function Students() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const [students, setStudents] = useState([])
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(true)
  const [pageError, setPageError] = useState('')
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [classFilter, setClassFilter] = useState('')
  const [sortBy, setSortBy] = useState('name')
  const [sortDirection, setSortDirection] = useState('asc')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState(null)
  const [refresh, setRefresh] = useState(0)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingStudent, setEditingStudent] = useState(null)
  const [form, setForm] = useState({ name: '', email: '', password: '', password_confirmation: '', school_class_ids: [] })
  const [avatar, setAvatar] = useState(null)
  const [formErrors, setFormErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search), 300)
    return () => window.clearTimeout(timer)
  }, [search])

  useEffect(() => {
    const controller = new AbortController()
    api.get('/school-classes', { signal: controller.signal })
      .then((response) => setClasses(response.data?.data ?? []))
      .catch((error) => {
        if (!controller.signal.aborted) setPageError(responseMessage(error))
      })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    const params = {
      page,
      per_page: 10,
      sort_by: sortBy,
      sort_direction: sortDirection,
    }
    if (debouncedSearch) params.search = debouncedSearch
    if (classFilter) params.school_class_id = classFilter

    api.get('/students', { params, signal: controller.signal })
      .then((response) => {
        setStudents(response.data?.data ?? [])
        setPagination(response.data?.meta ?? null)
      })
      .catch((error) => {
        if (!controller.signal.aborted) setPageError(responseMessage(error))
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [page, debouncedSearch, classFilter, sortBy, sortDirection, refresh])

  function startCreate() {
    setEditingStudent(null)
    setForm({ name: '', email: '', password: '', password_confirmation: '', school_class_ids: [] })
    setAvatar(null)
    setFormErrors({})
    setFormError('')
    setModalOpen(true)
  }

  function startEdit(student) {
    setEditingStudent(student)
    setForm({
      name: student.name,
      email: student.email,
      password: '',
      password_confirmation: '',
      school_class_ids: (student.school_classes ?? []).map((schoolClass) => String(schoolClass.id)),
    })
    setAvatar(null)
    setFormErrors({})
    setFormError('')
    setModalOpen(true)
  }

  function fieldError(field) {
    return formErrors[field]?.[0]
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setFormErrors({})
    setFormError('')

    const payload = {
      name: form.name,
      email: form.email,
      school_class_ids: form.school_class_ids.map(Number),
    }
    if (form.password) {
      payload.password = form.password
      payload.password_confirmation = form.password_confirmation
    } else if (!editingStudent) {
      payload.password = form.password
      payload.password_confirmation = form.password_confirmation
    }

    let savedStudent
    try {
      const response = editingStudent
        ? await api.put(`/students/${editingStudent.id}`, payload)
        : await api.post('/students', payload)
      savedStudent = response.data?.data ?? response.data
    } catch (error) {
      setFormErrors(error.response?.data?.errors ?? {})
      setFormError(responseMessage(error))
      setSaving(false)
      return
    }

    if (avatar && savedStudent?.id) {
      try {
        const upload = new FormData()
        upload.append('_method', 'PUT')
        upload.append('avatar', avatar)
        await api.post(`/students/${savedStudent.id}/avatar`, upload)
      } catch (error) {
        setPageError(`Student saved, but the profile photo could not be uploaded: ${responseMessage(error)}`)
      }
    }

    setSaving(false)
    setModalOpen(false)
    setLoading(true)
    setRefresh((value) => value + 1)
  }

  async function downloadReportCard(student) {
    try {
      const response = await api.get(`/students/${student.id}/report-card.pdf`, { responseType: 'blob' })
      const url = URL.createObjectURL(response.data)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = `report-card-${student.id}.pdf`
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      URL.revokeObjectURL(url)
    } catch (error) {
      setPageError(`Could not download ${student.name}'s report card: ${responseMessage(error)}`)
    }
  }

  const columns = [
    {
      key: 'name',
      label: 'Student',
      sortable: true,
      render: (student) => (
        <div className="flex min-w-48 items-center gap-3">
          {student.avatar_url
            ? <img src={student.avatar_url} alt="" className="size-9 rounded-full object-cover" />
            : <span className="grid size-9 place-items-center rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300"><UserRound size={17} /></span>}
          <div className="min-w-0">
            <p className="truncate font-semibold text-slate-800 dark:text-slate-100">{student.name}</p>
            <p className="truncate text-xs text-slate-400">{student.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'school_classes',
      label: 'Class',
      render: (student) => {
        const names = (student.school_classes ?? []).map((schoolClass) => schoolClass.name)
        return names.length
          ? <span className="text-sm">{names.join(', ')}</span>
          : <span className="text-xs text-slate-400">Unassigned</span>
      },
    },
    {
      key: 'courses_count',
      label: 'Courses',
      render: (student) => <span className="font-medium tabular-nums">{student.courses_count ?? student.courses?.length ?? 0}</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (student) => (
        <div className="flex items-center gap-1">
          {isAdmin && (
            <button type="button" onClick={() => startEdit(student)} className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">
              <Pencil size={14} /> Edit
            </button>
          )}
          {isAdmin && (
            <button type="button" onClick={() => downloadReportCard(student)} className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-indigo-500/10">
              <Download size={14} /> Report
            </button>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-indigo-600 dark:text-indigo-300">Directory</p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Students</h1>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">Search student profiles, manage class assignments, and download report cards.</p>
        </div>
        {isAdmin && (
          <button type="button" onClick={startCreate} className="inline-flex h-10 items-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm shadow-indigo-300 hover:bg-indigo-700 dark:shadow-none">
            <Plus size={17} /> Add student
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
        rows={students}
        search={search}
        onSearch={(value) => { setSearch(value); setPage(1); setLoading(true) }}
        searchPlaceholder="Search name or email..."
        filters={[{
          key: 'school_class_id',
          label: 'Class',
          options: [{ value: '', label: 'All classes' }, ...classes.map((schoolClass) => ({ value: String(schoolClass.id), label: schoolClass.name }))],
        }]}
        filterValues={{ school_class_id: classFilter }}
        onFilterChange={(key, value) => {
          if (key === 'school_class_id') {
            setClassFilter(value)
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
        emptyMessage="No students match your search and filters."
      />

      <Modal
        open={modalOpen}
        title={editingStudent ? 'Edit student' : 'Add student'}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        isSubmitting={saving}
        submitLabel={editingStudent ? 'Save changes' : 'Create student'}
        error={formError}
      >
        <div className="space-y-4">
          <div>
            <label htmlFor="student-name" className="text-sm font-semibold text-slate-700 dark:text-slate-200">Full name</label>
            <input id="student-name" autoComplete="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className={inputClass(Boolean(fieldError('name')))} required />
            {fieldError('name') && <p className="mt-1 text-xs text-rose-600">{fieldError('name')}</p>}
          </div>
          <div>
            <label htmlFor="student-email" className="text-sm font-semibold text-slate-700 dark:text-slate-200">Email</label>
            <input id="student-email" type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className={inputClass(Boolean(fieldError('email')))} required />
            {fieldError('email') && <p className="mt-1 text-xs text-rose-600">{fieldError('email')}</p>}
          </div>
          <div>
            <label htmlFor="student-classes" className="text-sm font-semibold text-slate-700 dark:text-slate-200">Classes</label>
            <select id="student-classes" multiple value={form.school_class_ids} onChange={(event) => setForm({ ...form, school_class_ids: Array.from(event.target.selectedOptions, (option) => option.value) })} className="mt-1.5 min-h-24 w-full rounded-xl border border-slate-200 bg-white p-2 text-sm text-slate-800 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-white">
              {classes.map((schoolClass) => <option key={schoolClass.id} value={schoolClass.id}>{schoolClass.name} · {schoolClass.academic_year}</option>)}
            </select>
            <p className="mt-1 text-xs text-slate-400">Use Ctrl or Command to select multiple classes.</p>
            {fieldError('school_class_ids') && <p className="mt-1 text-xs text-rose-600">{fieldError('school_class_ids')}</p>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="student-password" className="text-sm font-semibold text-slate-700 dark:text-slate-200">{editingStudent ? 'New password' : 'Password'}</label>
              <input id="student-password" type="password" minLength={8} autoComplete="new-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className={inputClass(Boolean(fieldError('password')))} required={!editingStudent} />
              {fieldError('password') && <p className="mt-1 text-xs text-rose-600">{fieldError('password')}</p>}
            </div>
            <div>
              <label htmlFor="student-password-confirmation" className="text-sm font-semibold text-slate-700 dark:text-slate-200">Confirm password</label>
              <input id="student-password-confirmation" type="password" autoComplete="new-password" value={form.password_confirmation} onChange={(event) => setForm({ ...form, password_confirmation: event.target.value })} className={inputClass(Boolean(fieldError('password_confirmation')))} required={!editingStudent || Boolean(form.password)} />
              {fieldError('password_confirmation') && <p className="mt-1 text-xs text-rose-600">{fieldError('password_confirmation')}</p>}
            </div>
          </div>
          <div>
            <label htmlFor="student-avatar" className="text-sm font-semibold text-slate-700 dark:text-slate-200">Profile photo</label>
            <input id="student-avatar" type="file" accept="image/*" onChange={(event) => setAvatar(event.target.files?.[0] ?? null)} className="mt-1.5 block w-full text-sm text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100 dark:file:bg-indigo-500/15 dark:file:text-indigo-300" />
            {fieldError('avatar') && <p className="mt-1 text-xs text-rose-600">{fieldError('avatar')}</p>}
          </div>
        </div>
      </Modal>
    </div>
  )
}
