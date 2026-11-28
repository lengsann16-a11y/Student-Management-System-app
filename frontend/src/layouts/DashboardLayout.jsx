import { useEffect, useMemo, useState } from 'react'
import {
  BookOpen,
  CalendarDays,
  ChevronDown,
  ClipboardCheck,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Sun,
  UsersRound,
  X,
} from 'lucide-react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'

const navigation = [
  { label: 'Overview', path: '/dashboard', icon: LayoutDashboard, roles: ['admin', 'teacher', 'student'] },
  { label: 'Students', path: '/students', icon: UsersRound, roles: ['admin', 'teacher'] },
  { label: 'Courses', path: '/courses', icon: BookOpen, roles: ['admin', 'teacher', 'student'] },
  { label: 'My schedule', path: '/schedule', icon: CalendarDays, roles: ['student'] },
  { label: 'Attendance', path: '/attendance', icon: ClipboardCheck, roles: ['admin', 'teacher', 'student'] },
  { label: 'Grades', path: '/grades', icon: GraduationCap, roles: ['admin', 'teacher', 'student'] },
]

const roleLabels = {
  admin: 'Administrator',
  teacher: 'Teacher',
  student: 'Student',
}

function initials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

function SidebarLink({ item, closeSidebar }) {
  const Icon = item.icon

  return (
    <NavLink
      end
      to={item.path}
      onClick={closeSidebar}
      className={({ isActive }) => [
        'group flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-colors',
        isActive
          ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
          : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white',
      ].join(' ')}
    >
      <Icon aria-hidden="true" size={19} strokeWidth={1.8} />
      <span>{item.label}</span>
    </NavLink>
  )
}

export default function DashboardLayout() {
  const { user, logout, authError } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('student_management_theme') === 'dark')

  const visibleNavigation = useMemo(
    () => navigation
      .filter((item) => item.roles.includes(user?.role))
      .map((item) => {
        if (item.path === '/grades') {
          return { ...item, label: user?.role === 'student' ? 'My grades' : 'Gradebook' }
        }
        if (item.path === '/schedule') {
          return { ...item, label: 'My courses' }
        }
        if (item.path === '/attendance' && user?.role === 'student') {
          return { ...item, label: 'My attendance' }
        }
        return item
      }),
    [user?.role],
  )
  const currentPage = visibleNavigation.find((item) => item.path === location.pathname)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
    localStorage.setItem('student_management_theme', darkMode ? 'dark' : 'light')
  }, [darkMode])

  async function handleLogout() {
    try {
      await logout()
    } catch {
      navigate('/login', { replace: true })
      return
    }

    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 md:flex">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-30 bg-slate-950/40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={[
          'fixed inset-y-0 left-0 z-40 flex w-[264px] flex-col border-r border-slate-200 bg-white transition-transform dark:border-slate-800 dark:bg-slate-900 md:sticky md:top-0 md:h-screen md:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        ].join(' ')}
      >
        <div className="flex h-[76px] items-center justify-between border-b border-slate-100 px-6 dark:border-slate-800">
          <NavLink to="/dashboard" className="flex items-center gap-3" onClick={() => setSidebarOpen(false)}>
            <span className="grid size-10 place-items-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200 dark:shadow-none">
              <GraduationCap size={22} strokeWidth={2} />
            </span>
            <span>
              <span className="block text-[15px] font-bold tracking-tight text-slate-900 dark:text-white">CampusDesk</span>
              <span className="block text-[11px] font-medium text-slate-400">STUDENT PORTAL</span>
            </span>
          </NavLink>
          <button
            type="button"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 md:hidden dark:hover:bg-slate-800"
            aria-label="Close navigation"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={19} />
          </button>
        </div>

        <div className="px-5 pb-2 pt-6">
          <p className="px-2 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Workspace</p>
        </div>
        <nav className="flex-1 space-y-1 px-4" aria-label="Main navigation">
          {visibleNavigation.map((item) => (
            <SidebarLink key={item.path} item={item} closeSidebar={() => setSidebarOpen(false)} />
          ))}
        </nav>

        <div className="m-4 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/70">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span className="size-2 rounded-full bg-emerald-500" />
            Signed in as {roleLabels[user?.role] ?? 'Member'}
          </div>
          <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">
            Your workspace is secured with role-based access.
          </p>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-xl sm:px-7 lg:px-10 dark:border-slate-800 dark:bg-slate-900/90">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation"
              className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 md:hidden dark:hover:bg-slate-800"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={21} />
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                {currentPage?.label ?? 'Workspace'}
              </p>
              <p className="hidden text-xs text-slate-400 sm:block">Student Management System</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <button
              type="button"
              onClick={() => setDarkMode((value) => !value)}
              className="grid size-10 place-items-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {darkMode ? <Sun size={19} /> : <Moon size={19} />}
            </button>

            <div className="relative">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={profileOpen}
                onClick={() => setProfileOpen((value) => !value)}
                className="flex items-center gap-2 rounded-xl p-1.5 pr-2 text-left transition hover:bg-slate-100 dark:hover:bg-slate-800 sm:gap-3 sm:pr-3"
              >
                {user?.avatar_url ? (
                  <img src={user.avatar_url} alt="" className="size-9 rounded-full object-cover" />
                ) : (
                  <span className="grid size-9 place-items-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200">
                    {initials(user?.name)}
                  </span>
                )}
                <span className="hidden min-w-0 sm:block">
                  <span className="block max-w-36 truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {user?.name}
                  </span>
                  <span className="block text-[11px] capitalize text-slate-400">{roleLabels[user?.role]}</span>
                </span>
                <ChevronDown size={15} className="hidden text-slate-400 sm:block" />
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-60 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/20"
                >
                  <div className="border-b border-slate-100 px-3 py-2.5 dark:border-slate-800">
                    <p className="truncate text-sm font-semibold text-slate-800 dark:text-white">{user?.name}</p>
                    <p className="truncate text-xs text-slate-400">{user?.email}</p>
                  </div>
                  {authError && (
                    <p role="status" className="px-3 py-2 text-xs text-amber-700 dark:text-amber-300">
                      {authError}
                    </p>
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                  >
                    <LogOut size={17} />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
