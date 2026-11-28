import { Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import { useAuth } from './context/useAuth.js'
import DashboardLayout from './layouts/DashboardLayout.jsx'
import Attendance from './pages/Attendance.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Courses from './pages/Courses.jsx'
import Gradebook from './pages/Gradebook.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Students from './pages/Students.jsx'
import StudentAttendance from './pages/student/StudentAttendance.jsx'
import StudentCourses from './pages/student/StudentCourses.jsx'
import StudentGrades from './pages/student/StudentGrades.jsx'

function AttendanceRoute() {
  const { user } = useAuth()
  return user?.role === 'student' ? <StudentAttendance /> : <Attendance />
}

function GradesRoute() {
  const { user } = useAuth()
  return user?.role === 'student' ? <StudentGrades /> : <Gradebook />
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />

          <Route element={<ProtectedRoute allowedRoles={['admin', 'teacher']} />}>
            <Route path="students" element={<Students />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['admin', 'teacher', 'student']} />}>
            <Route path="courses" element={<Courses />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['admin', 'teacher', 'student']} />}>
            <Route path="attendance" element={<AttendanceRoute />} />
            <Route path="grades" element={<GradesRoute />} />
          </Route>
          <Route element={<ProtectedRoute allowedRoles={['student']} />}>
            <Route path="schedule" element={<StudentCourses />} />
          </Route>
        </Route>
      </Route>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default App
