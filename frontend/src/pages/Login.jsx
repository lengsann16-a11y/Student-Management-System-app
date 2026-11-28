import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BookOpenCheck,
  Eye,
  EyeOff,
  GraduationCap,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { useAuth } from '../context/useAuth.js'

const demoAccounts = [
  { role: 'Admin', email: 'admin@example.com' },
  { role: 'Teacher', email: 'teacher1@example.com' },
  { role: 'Student', email: 'student1@example.com' },
]

export default function Login() {
  const { user, loading, login, authError, clearAuthError } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [credentials, setCredentials] = useState({ email: '', password: '' })
  const [passwordVisible, setPasswordVisible] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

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

  function chooseDemo(account) {
    setCredentials({ email: account.email, password: 'password' })
    setError('')
    clearAuthError()
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    clearAuthError()
    setSubmitting(true)

    try {
      await login(credentials)
      const destination = location.state?.from?.pathname || '/dashboard'
      navigate(destination, { replace: true })
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Unable to sign in.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100 lg:grid lg:grid-cols-2">
      <section className="flex min-h-screen flex-col px-5 py-7 sm:px-10 lg:px-14 xl:px-20">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200 dark:shadow-none">
            <GraduationCap size={22} />
          </span>
          <span>
            <span className="block text-sm font-bold tracking-tight">CampusDesk</span>
            <span className="block text-[10px] font-semibold tracking-[0.14em] text-slate-400">STUDENT PORTAL</span>
          </span>
        </div>

        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-10">
          <div className="mb-8">
            <div className="mb-5 inline-flex size-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
              <ShieldCheck size={23} />
            </div>
            <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-300">Welcome to your portal</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-[34px]">
              Sign in to continue
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
              Use your school account to access your role-specific workspace.
            </p>
          </div>

          {(error || authError) && (
            <div role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
              {error || authError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">Email address</span>
              <span className="relative block">
                <Mail size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  name="email"
                  autoComplete="username"
                  required
                  value={credentials.email}
                  onChange={(event) => setCredentials((value) => ({ ...value, email: event.target.value }))}
                  placeholder="you@school.edu"
                  className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-900 dark:placeholder:text-slate-500 dark:focus:border-indigo-500 dark:focus:ring-indigo-500/10"
                />
              </span>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">Password</span>
              <span className="relative block">
                <LockKeyhole size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={passwordVisible ? 'text' : 'password'}
                  name="password"
                  autoComplete="current-password"
                  required
                  value={credentials.password}
                  onChange={(event) => setCredentials((value) => ({ ...value, password: event.target.value }))}
                  placeholder="Enter your password"
                  className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-12 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-900 dark:placeholder:text-slate-500 dark:focus:border-indigo-500 dark:focus:ring-indigo-500/10"
                />
                <button
                  type="button"
                  aria-label={passwordVisible ? 'Hide password' : 'Show password'}
                  onClick={() => setPasswordVisible((visible) => !visible)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  {passwordVisible ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-70 dark:shadow-none dark:focus:ring-indigo-500/20"
            >
              {submitting ? 'Signing in…' : 'Sign in'}
              {!submitting && <ArrowRight size={17} />}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-500 dark:text-slate-400">
            New student?{' '}
            <Link to="/register" className="font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-300">
              Create an account
            </Link>
          </p>

          {import.meta.env.DEV && (
            <div className="mt-8">
              <div className="relative mb-4">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-slate-200 dark:border-slate-800" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-white px-3 text-xs font-medium text-slate-400 dark:bg-slate-950">Local demo accounts</span>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {demoAccounts.map((account) => (
                  <button
                    key={account.role}
                    type="button"
                    onClick={() => chooseDemo(account)}
                    className="rounded-xl border border-slate-200 px-2 py-2.5 text-xs font-semibold text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-800 dark:text-slate-300 dark:hover:border-indigo-500/50 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-200"
                  >
                    {account.role}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-center text-[11px] leading-5 text-slate-400">
                Demo password: <span className="font-semibold">password</span>. For local seeded accounts only.
              </p>
            </div>
          )}

          <p className="mt-8 text-center text-xs text-slate-400">
            Protected access for students, teachers, and administrators.
          </p>
        </div>
      </section>

      <aside className="relative hidden min-h-screen overflow-hidden bg-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_18%,rgba(99,102,241,0.38),transparent_35%),radial-gradient(circle_at_18%_82%,rgba(139,92,246,0.2),transparent_35%)]" />
        <div className="absolute -right-36 top-28 size-[480px] rounded-full border border-white/10" />
        <div className="absolute -right-16 top-48 size-[320px] rounded-full border border-white/10" />

        <div className="relative flex items-center gap-2 text-sm font-medium text-indigo-200">
          <Sparkles size={16} />
          A clearer view of student progress
        </div>

        <div className="relative mx-auto w-full max-w-lg">
          <div className="mb-8">
            <h2 className="text-4xl font-bold leading-tight tracking-tight xl:text-[46px]">
              Everything your school needs, in one place.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-7 text-slate-300">
              Keep courses, attendance, and academic progress connected with secure access for every role.
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/[0.07] p-5 shadow-2xl shadow-black/20 backdrop-blur-xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-indigo-500/20 text-indigo-200">
                  <BookOpenCheck size={20} />
                </span>
                <div>
                  <p className="text-sm font-semibold">Academic overview</p>
                  <p className="mt-0.5 text-xs text-slate-400">A quick snapshot of your workspace</p>
                </div>
              </div>
              <span className="rounded-full bg-emerald-400/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-300">
                READY
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-4">
              <div className="rounded-2xl bg-white/[0.06] p-4">
                <p className="text-xs text-slate-400">Role-based access</p>
                <p className="mt-2 text-lg font-bold">Secure by design</p>
              </div>
              <div className="rounded-2xl bg-white/[0.06] p-4">
                <p className="text-xs text-slate-400">Your data</p>
                <p className="mt-2 text-lg font-bold">Always in sync</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative flex items-center justify-between text-xs text-slate-400">
          <span>Student Management System</span>
          <span>Secure sign-in</span>
        </div>
      </aside>
    </main>
  )
}
