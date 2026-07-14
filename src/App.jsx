import { useState, useEffect } from 'react'
import Login from './components/auth/Login'
import StudentDashboard from './components/student/StudentDashboard'
import FacultyDashboard from './components/faculty/FacultyDashboard'

export default function App() {
  const [user, setUser] = useState(null)
  const [appReady, setAppReady] = useState(false)

  // Verify existing user session on mount
  useEffect(() => {
    const token = localStorage.getItem('edupulse_token')
    const savedUser = localStorage.getItem('edupulse_user')
    
    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser))
      } catch (err) {
        localStorage.removeItem('edupulse_token')
        localStorage.removeItem('edupulse_user')
      }
    }
    setAppReady(true)
  }, [])

  const handleLoginSuccess = (loggedInUser) => {
    setUser(loggedInUser)
  }

  const handleLogout = () => {
    localStorage.removeItem('edupulse_token')
    localStorage.removeItem('edupulse_user')
    setUser(null)
  }

  if (!appReady) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-brand-cyan border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  // Dashboard routing if logged in
  if (user) {
    if (user.role === 'student') {
      return <StudentDashboard user={user} onLogout={handleLogout} />
    }
    if (user.role === 'faculty') {
      return <FacultyDashboard user={user} onLogout={handleLogout} />
    }
  }

  // Default view is the high-fidelity login portal
  return <Login onLoginSuccess={handleLoginSuccess} />
}
