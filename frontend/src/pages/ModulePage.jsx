import { BookOpen, CalendarDays, ClipboardCheck, GraduationCap, UsersRound } from 'lucide-react'

const sections = {
  students: {
    title: 'Students',
    description: 'Search and manage student profiles available to your account.',
    endpoint: 'GET /api/v1/students',
    icon: UsersRound,
  },
  courses: {
    title: 'Courses',
    description: 'Browse courses and see the teachers assigned to them.',
    endpoint: 'GET /api/v1/courses',
    icon: BookOpen,
  },
  schedule: {
    title: 'My schedule',
    description: 'Review the courses you are enrolled in.',
    endpoint: 'GET /api/v1/students/{student}/schedule',
    icon: CalendarDays,
  },
  attendance: {
    title: 'Attendance',
    description: 'Review attendance records available to your role.',
    endpoint: 'GET /api/v1/attendances',
    icon: ClipboardCheck,
  },
  grades: {
    title: 'Grades',
    description: 'Review assessments, percentages, letter grades, and GPA points.',
    endpoint: 'GET /api/v1/grades',
    icon: GraduationCap,
  },
}

export default function ModulePage({ section }) {
  const page = sections[section]
  const Icon = page.icon

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.15em] text-indigo-600 dark:text-indigo-300">
          Workspace
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{page.title}</h1>
        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">{page.description}</p>
      </div>

      <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        <span className="grid size-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
          <Icon size={22} />
        </span>
        <h2 className="mt-5 text-lg font-bold text-slate-900 dark:text-white">{page.title} module</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
          Authentication and role-based navigation are active. This page is the frontend shell for the API module;
          its data-entry and listing interface can be added in the next step.
        </p>
        <code className="mt-5 inline-flex rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          {page.endpoint}
        </code>
      </section>
    </div>
  )
}
