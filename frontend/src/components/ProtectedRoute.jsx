import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'

function RouteLoading() {
  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 text-sm font-medium text-slate-500 dark:bg-slate-950 dark:text-slate-300">
      Checking your session…
    </div>
  )
}

export default function ProtectedRoute({ allowedRoles }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <RouteLoading />
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}
