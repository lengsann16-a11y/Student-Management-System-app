import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ArrowRight, GraduationCap, LockKeyhole, Mail, UserRound } from 'lucide-react'
import { useAuth } from '../context/useAuth.js'

const initialForm = {
  name: '',
  email: '',
  password: '',
  password_confirmation: '',
}

function fieldError(errors, field) {
  return errors[field]?.[0]
}

export default function Register() {
  const { user, loading, register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-50 text-sm font-medium text-slate-500 dark:bg-slate-950 dark:text-slate-300">
        Checking your session…
      </div>
    )
  }

  if (user) {
    return <Navigate to="/dashboard" replace />
  }

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setErrors({})
    setError('')
    setSubmitting(true)

    try {
      await register(form)
      navigate('/dashboard', { replace: true })
    } catch (requestError) {
      setErrors(requestError.response?.data?.errors || {})
      setError(requestError.response?.data?.message || requestError.message || 'Unable to create your account.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-5 py-10 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none sm:p-9">
        <div className="mb-8 flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-xl bg-indigo-600 text-white">
            <GraduationCap size={23} />
          </span>
          <span>
            <span className="block text-sm font-bold tracking-tight">CampusDesk</span>
            <span className="block text-[10px] font-semibold tracking-[0.14em] text-slate-400">STUDENT PORTAL</span>
          </span>
        </div>

        <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-300">Join your school portal</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Create a student account</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
          Student accounts only. Teacher and administrator accounts are created by an administrator.
        </p>

        {error && (
          <div role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold">Full name</span>
            <span className="relative block">
              <UserRound size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                name="name"
                autoComplete="name"
                required
                maxLength={255}
                value={form.name}
                onChange={updateField}
                className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:focus:border-indigo-500 dark:focus:ring-indigo-500/10"
              />
            </span>
            {fieldError(errors, 'name') && <span className="mt-1 block text-xs text-rose-600">{fieldError(errors, 'name')}</span>}
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold">Email address</span>
            <span className="relative block">
              <Mail size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                name="email"
                autoComplete="email"
                required
                value={form.email}
                onChange={updateField}
                placeholder="you@school.edu"
                className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:placeholder:text-slate-500 dark:focus:border-indigo-500 dark:focus:ring-indigo-500/10"
              />
            </span>
            {fieldError(errors, 'email') && <span className="mt-1 block text-xs text-rose-600">{fieldError(errors, 'email')}</span>}
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold">Password</span>
            <span className="relative block">
              <LockKeyhole size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                name="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={form.password}
                onChange={updateField}
                className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:focus:border-indigo-500 dark:focus:ring-indigo-500/10"
              />
            </span>
            {fieldError(errors, 'password') && <span className="mt-1 block text-xs text-rose-600">{fieldError(errors, 'password')}</span>}
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold">Confirm password</span>
            <span className="relative block">
              <LockKeyhole size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                name="password_confirmation"
                autoComplete="new-password"
                required
                minLength={8}
                value={form.password_confirmation}
                onChange={updateField}
                className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:focus:border-indigo-500 dark:focus:ring-indigo-500/10"
              />
            </span>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-70 dark:shadow-none dark:focus:ring-indigo-500/20"
          >
            {submitting ? 'Creating account…' : 'Create account'}
            {!submitting && <ArrowRight size={17} />}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-300">
            Sign in
          </Link>
        </p>
      </section>
    </main>
  )
}
