import { useState } from 'react'
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  GraduationCap,
  Menu,
  ShieldCheck,
  UsersRound,
  X,
} from 'lucide-react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'

const navigation = [
  { label: 'Platform', href: '#platform' },
  { label: 'Solutions', href: '#schools' },
  { label: 'Why CampusDesk', href: '#about' },
  { label: 'Resources', href: '#resources' },
]

const features = [
  {
    icon: BookOpen,
    title: 'A clearer view of learning',
    description: 'Bring courses, grades, and class schedules into one simple workspace.',
    color: 'bg-violet-100 text-violet-700',
  },
  {
    icon: ClipboardCheck,
    title: 'Progress you can follow',
    description: 'Keep attendance and academic progress easy to understand and up to date.',
    color: 'bg-teal-100 text-teal-700',
  },
  {
    icon: UsersRound,
    title: 'Made for every role',
    description: 'Give administrators, teachers, and students the tools that fit their day.',
    color: 'bg-amber-100 text-amber-700',
  },
]

function ProductPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[620px]" aria-label="Preview of the student dashboard">
      <div className="absolute -left-7 top-16 size-40 rounded-full bg-violet-300/40 blur-3xl" />
      <div className="absolute -right-8 bottom-8 size-44 rounded-full bg-teal-200/50 blur-3xl" />

      <div className="relative rotate-1 rounded-[30px] border border-white/80 bg-white/80 p-3 shadow-[0_35px_90px_-40px_rgba(54,48,90,0.42)] backdrop-blur sm:p-5">
        <div className="overflow-hidden rounded-[22px] border border-slate-100 bg-[#fbfbfd]">
          <div className="flex items-center justify-between border-b border-slate-100 bg-white px-4 py-3 sm:px-6 sm:py-4">
            <div className="flex items-center gap-2.5">
              <span className="grid size-8 place-items-center rounded-xl bg-violet-700 text-white">
                <GraduationCap size={17} />
              </span>
              <span className="text-sm font-bold tracking-tight text-slate-800">CampusDesk</span>
            </div>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
              Sample dashboard
            </span>
          </div>

          <div className="grid gap-4 p-4 sm:grid-cols-[1.15fr_0.85fr] sm:gap-5 sm:p-6">
            <div className="space-y-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-violet-600">Your overview</p>
                <p className="mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">Good morning, Alex</p>
                <p className="mt-1 text-xs text-slate-500">Here’s what’s happening today.</p>
              </div>

              <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-slate-500">Attendance this term</p>
                    <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">94.8<span className="text-lg">%</span></p>
                  </div>
                  <span className="rounded-xl bg-teal-50 p-2.5 text-teal-700">
                    <CalendarDays size={18} />
                  </span>
                </div>
                <div className="mt-4 flex h-10 items-end gap-1.5" aria-hidden="true">
                  {[48, 65, 56, 76, 62, 88, 72, 100, 79, 91, 67, 83].map((height, index) => (
                    <span
                      key={index}
                      className={`flex-1 rounded-t-md ${index === 7 ? 'bg-violet-600' : 'bg-violet-100'}`}
                      style={{ height: `${height}%` }}
                    />
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-xs font-semibold text-slate-800">Today’s classes</p>
                  <span className="text-[10px] font-medium text-violet-700">View schedule</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-xl bg-amber-50 text-amber-700">
                    <BookOpen size={16} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-slate-800">Environmental Science</p>
                    <p className="mt-0.5 text-[10px] text-slate-500">Room 204 · 10:30 AM</p>
                  </div>
                  <span className="size-2 rounded-full bg-emerald-500" />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl bg-[#25213d] p-4 text-white sm:p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[11px] font-medium text-violet-200">This week</p>
                    <p className="mt-1 text-lg font-bold">You’re on track</p>
                  </div>
                  <span className="grid size-9 place-items-center rounded-xl bg-white/10 text-violet-200">
                    <ShieldCheck size={18} />
                  </span>
                </div>
                <div className="mt-5 space-y-3">
                  {['Classes attended', 'Assignments reviewed', 'Courses in progress'].map((item) => (
                    <div key={item} className="flex items-center justify-between gap-2 text-[10px]">
                      <span className="text-slate-300">{item}</span>
                      <Check size={14} className="text-teal-300" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
                <p className="text-xs font-semibold text-slate-800">Course progress</p>
                <div className="mt-4 space-y-4">
                  {[
                    { label: 'Biology', value: 82, color: 'bg-teal-500' },
                    { label: 'World History', value: 68, color: 'bg-violet-500' },
                    { label: 'Mathematics', value: 91, color: 'bg-amber-500' },
                  ].map((course) => (
                    <div key={course.label}>
                      <div className="mb-1.5 flex justify-between text-[10px]">
                        <span className="font-medium text-slate-600">{course.label}</span>
                        <span className="text-slate-400">{course.value}%</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                        <span className={`block h-full rounded-full ${course.color}`} style={{ width: `${course.value}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-slate-100 bg-white px-4 py-3 text-[10px] text-slate-400 sm:px-6">
            <span>One connected school experience</span>
            <span className="font-semibold text-violet-700">CampusDesk</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function LandingPage() {
  const { user, loading } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)

  if (loading) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#fbfaf8] text-sm font-medium text-slate-500">
        Loading your school portal…
      </main>
    )
  }

  if (user) {
    return <Navigate to="/dashboard" replace />
  }

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#fbfaf8] text-slate-900">
      <header className="relative z-20 border-b border-slate-200/80 bg-white">
        <div className="border-b border-slate-100 bg-[#f7f9f8]">
          <div className="mx-auto flex h-9 max-w-[1440px] items-center justify-end gap-6 px-5 text-[11px] font-medium text-slate-500 sm:px-8 lg:px-12">
            <a href="#schools" className="hidden transition hover:text-violet-700 sm:inline">For school communities</a>
            <a href="#resources" className="hidden transition hover:text-violet-700 sm:inline">Help &amp; resources</a>
            <Link to="/login" className="font-semibold text-slate-700 transition hover:text-violet-700">Sign in</Link>
          </div>
        </div>
        <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="CampusDesk home">
            <span className="grid size-10 place-items-center rounded-[14px] bg-violet-700 text-white shadow-md shadow-violet-200/70">
              <GraduationCap size={22} />
            </span>
            <span>
              <span className="block text-[17px] font-bold tracking-tight text-[#183f4d]">CampusDesk</span>
              <span className="block text-[9px] font-bold uppercase tracking-[0.18em] text-slate-400">School management</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Main navigation">
            {navigation.map((item) => (
              <a key={item.href} href={item.href} className="inline-flex items-center gap-1 text-sm font-medium text-slate-600 transition hover:text-violet-700">
                {item.label}
                <ChevronDown size={14} className="text-slate-400" />
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-5 sm:flex">
            <Link
              to="/register"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-violet-700 px-5 text-sm font-semibold text-white shadow-lg shadow-violet-200/70 transition hover:bg-violet-800 focus:outline-none focus:ring-4 focus:ring-violet-200"
            >
              Get started <ArrowRight size={16} />
            </Link>
          </div>

          <button
            type="button"
            className="grid size-10 place-items-center rounded-xl text-slate-700 hover:bg-slate-100 sm:hidden"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>

        {menuOpen && (
          <nav className="border-t border-slate-100 bg-white px-5 py-4 sm:hidden" aria-label="Mobile navigation">
            <div className="mx-auto flex max-w-[1440px] flex-col gap-1">
              {navigation.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={closeMenu}
                  className="rounded-xl px-3 py-3 text-sm font-medium text-slate-700 hover:bg-violet-50 hover:text-violet-700"
                >
                  {item.label}
                </a>
              ))}
              <Link to="/login" onClick={closeMenu} className="rounded-xl px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-violet-50">
                Sign in
              </Link>
              <Link to="/register" onClick={closeMenu} className="mt-1 rounded-xl bg-violet-700 px-3 py-3 text-center text-sm font-semibold text-white">
                Get started
              </Link>
            </div>
          </nav>
        )}
      </header>

      <section id="platform" className="relative">
        <div className="relative z-10 mx-auto flex max-w-[1440px] items-center gap-2 px-5 pt-7 text-xs text-slate-500 sm:px-8 lg:px-12">
          <Link to="/" aria-label="Home" className="inline-flex items-center gap-1.5 transition hover:text-violet-700">
            <GraduationCap size={15} />
            Home
          </Link>
          <ChevronRight size={14} className="text-slate-300" />
          <a href="#schools" className="transition hover:text-violet-700">Solutions</a>
          <ChevronRight size={14} className="text-slate-300" />
          <span className="truncate">Student management for K–12 schools</span>
        </div>
        <div className="pointer-events-none absolute -left-40 top-28 size-[460px] rounded-full bg-violet-100/70 blur-3xl" />
        <div className="pointer-events-none absolute right-0 top-0 h-full w-[55%] bg-[radial-gradient(ellipse_at_70%_45%,rgba(221,241,235,0.7),transparent_65%)]" />

        <div className="relative mx-auto grid min-h-[650px] max-w-[1440px] items-center gap-12 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[0.86fr_1.14fr] lg:gap-8 lg:px-12 lg:py-16">
          <div className="max-w-[550px]">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.14em] text-teal-700">
              CampusDesk student management
            </p>
            <h1 className="text-[42px] font-medium leading-[1.08] tracking-[-0.045em] text-[#123f4e] sm:text-[54px] lg:text-[62px]">
              Make every school day <span className="font-semibold text-violet-700">easier to manage.</span>
            </h1>
            <p className="mt-6 max-w-[470px] text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
              Connect student information, courses, attendance, and grades in one clear workspace built for your school community.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to="/register"
                className="inline-flex h-14 items-center justify-center gap-3 rounded-xl bg-violet-700 px-6 text-sm font-bold text-white shadow-xl shadow-violet-200/80 transition hover:-translate-y-0.5 hover:bg-violet-800 focus:outline-none focus:ring-4 focus:ring-violet-200"
              >
                Create a student account <ArrowRight size={18} />
              </Link>
              <Link
                to="/login"
                className="inline-flex h-14 items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold text-slate-700 transition hover:bg-white hover:text-violet-700"
              >
                Sign in to your portal
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-slate-500">
              {['For administrators', 'For teachers', 'For students'].map((item) => (
                <span key={item} className="inline-flex items-center gap-1.5">
                  <Check size={14} className="text-teal-700" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="lg:pl-3">
            <ProductPreview />
          </div>

          <a
            href="#schools"
            className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400 transition hover:text-violet-700 lg:flex"
          >
            Explore the platform <ArrowDown size={14} />
          </a>
        </div>
      </section>

      <section id="schools" className="border-y border-slate-200/70 bg-white">
        <div className="mx-auto grid max-w-[1440px] gap-8 px-5 py-8 sm:px-8 md:grid-cols-[1fr_auto] md:items-center lg:px-12">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-violet-700">Designed for the school community</p>
            <p className="mt-1 text-sm text-slate-600">The essentials for a more organized and connected learning experience.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {['Administrators', 'Teachers', 'Students'].map((role) => (
              <span key={role} className="rounded-full border border-slate-200 bg-[#fbfaf8] px-3.5 py-2 text-xs font-semibold text-slate-600">
                {role}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section id="resources" className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-24 lg:px-12">
        <div id="about" className="mx-auto max-w-2xl scroll-mt-8 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-700">Simple by design</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#123f4e] sm:text-4xl">
            A little more clarity in every school day.
          </h2>
          <p className="mt-4 text-sm leading-6 text-slate-600 sm:text-base">
            Give your school community a calm, clear place to stay on top of the details that matter.
          </p>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon

            return (
              <article key={feature.title} className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_12px_35px_-28px_rgba(15,23,42,0.35)] sm:p-7">
                <span className={`grid size-12 place-items-center rounded-2xl ${feature.color}`}>
                  <Icon size={22} />
                </span>
                <h3 className="mt-5 text-lg font-bold tracking-tight text-slate-900">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{feature.description}</p>
              </article>
            )
          })}
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-5 py-7 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
          <span className="font-semibold text-slate-700">CampusDesk · Student Management System</span>
          <div className="flex gap-5">
            <Link to="/login" className="transition hover:text-violet-700">Sign in</Link>
            <Link to="/register" className="transition hover:text-violet-700">Student registration</Link>
          </div>
        </div>
      </footer>
    </main>
  )
}
