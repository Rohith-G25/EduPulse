import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Calendar, ClipboardList, BookOpen, Clock,
  Megaphone, Trophy, MessageSquare, User, Settings, LogOut,
  Search, Bell, Sun, Moon, Sparkles, Send, CheckCircle, FileText, X, AlertCircle
} from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function StudentDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [theme, setTheme] = useState(document.documentElement.classList.contains('dark') ? 'dark' : 'light')
  
  // Database states
  const [courses, setCourses] = useState([])
  const [assignments, setAssignments] = useState([])
  const [leaves, setLeaves] = useState([])
  const [timetable, setTimetable] = useState([])
  const [announcements, setAnnouncements] = useState([])
  const [events, setEvents] = useState([])

  // Notifications
  const [notifications, setNotifications] = useState([
    { id: 1, text: 'Register for the Annual Smart Campus Hackathon before July 28.', read: false },
    { id: 2, text: 'Your Advanced Calculus assignment has been graded. Score: 98/100.', read: false }
  ])
  const [showNotifications, setShowNotifications] = useState(false)

  // Modals & form submissions
  const [submitModal, setSubmitModal] = useState(null)
  const [submissionText, setSubmissionText] = useState('')
  const [applyLeaveModal, setApplyLeaveModal] = useState(false)
  const [leaveData, setLeaveData] = useState({ startDate: '', endDate: '', reason: '' })

  // live Q&A feed
  const [questions, setQuestions] = useState([])
  const [newQuestion, setNewQuestion] = useState('')

  // AI Assistant Chatbot
  const [chatMessages, setChatMessages] = useState([
    { sender: 'ai', text: `Hi ${user.name}! I am your EduPulse AI study planner. I can optimize your attendance suggestions, summarize note files, or build a study roadmap. What can I do for you today?` }
  ])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)

  // Sentiment mood
  const [sentiment, setSentiment] = useState(null)
  const [sentimentVotes, setSentimentVotes] = useState({ Excited: 0, Focused: 0, Confused: 0, Bored: 0 })

  // Search filter
  const [searchQuery, setSearchQuery] = useState('')

  // Settings
  const [settingsForm, setSettingsForm] = useState({ emailAlerts: true, pushNotify: true, smsAlerts: false })
  const [profile, setProfile] = useState({
    name: user.name,
    email: user.email,
    avatar: user.avatar
  })
  const [editName, setEditName] = useState(user.name)
  const [editEmail, setEditEmail] = useState(user.email)

  const handleSaveProfileSettings = (e) => {
    e.preventDefault()
    if (!editName.trim() || !editEmail.trim()) return
    setProfile(prev => ({
      ...prev,
      name: editName.trim(),
      email: editEmail.trim()
    }))
    alert('Profile details updated successfully!')
  }

  const handleRemovePhoto = () => {
    setProfile(prev => ({
      ...prev,
      avatar: null
    }))
    alert('Profile picture removed!')
  }

  // Mock Exams Dataset
  const exams = [
    { id: 1, subject: 'Advanced Calculus', code: 'MATH-402', date: '2026-07-25', time: '09:00 AM - 12:00 PM', venue: 'Exam Hall 1', credits: 4 },
    { id: 2, subject: 'Quantum Mechanics', code: 'PHYS-301', date: '2026-07-27', time: '02:00 PM - 05:00 PM', venue: 'Physics Auditorium', credits: 4 },
    { id: 3, subject: 'English Literature', code: 'ENGL-201', date: '2026-07-30', time: '09:00 AM - 12:00 PM', venue: 'Lecture Room 105', credits: 3 }
  ]

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const headers = { 'Authorization': `Bearer ${localStorage.getItem('edupulse_token')}` }

      const coursesRes = await fetch('/api/courses', { headers })
      const coursesData = await coursesRes.json()
      setCourses(coursesData)

      const assignmentsRes = await fetch('/api/assignments', { headers })
      const assignmentsData = await assignmentsRes.json()
      setAssignments(assignmentsData)

      const leavesRes = await fetch('/api/leaves', { headers })
      const leavesData = await leavesRes.json()
      setLeaves(leavesData)

      const timetableRes = await fetch('/api/timetable', { headers })
      const timetableData = await timetableRes.json()
      setTimetable(timetableData)

      const announcementsRes = await fetch('/api/announcements', { headers })
      const announcementsData = await announcementsRes.json()
      setAnnouncements(announcementsData)

      const eventsRes = await fetch('/api/events', { headers })
      const eventsData = await eventsRes.json()
      setEvents(eventsData)

      const sentimentRes = await fetch('/api/sentiment', { headers })
      const sentimentData = await sentimentRes.json()
      setSentimentVotes(sentimentData)

      const questionsRes = await fetch('/api/questions', { headers })
      const questionsData = await questionsRes.json()
      setQuestions(questionsData)
    } catch (err) {
      console.error('Error fetching academic data:', err)
    }
  }

  const toggleTheme = () => {
    if (theme === 'light') {
      document.documentElement.classList.add('dark')
      setTheme('dark')
    } else {
      document.documentElement.classList.remove('dark')
      setTheme('light')
    }
  }

  const handleApplyLeave = async (e) => {
    e.preventDefault()
    if (!leaveData.startDate || !leaveData.endDate || !leaveData.reason) return

    try {
      const response = await fetch('/api/leaves', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('edupulse_token')}`
        },
        body: JSON.stringify(leaveData)
      })
      if (response.ok) {
        const newLeave = await response.json()
        setLeaves([newLeave, ...leaves])
        setApplyLeaveModal(false)
        setLeaveData({ startDate: '', endDate: '', reason: '' })
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleHomeworkSubmit = async (e) => {
    e.preventDefault()
    if (!submissionText.trim()) return

    try {
      const response = await fetch(`/api/assignments/${submitModal.id}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('edupulse_token')}`
        },
        body: JSON.stringify({ submissionText })
      })
      if (response.ok) {
        const updatedAssign = await response.json()
        setAssignments(assignments.map(a => a.id === submitModal.id ? updatedAssign : a))
        setSubmitModal(null)
        setSubmissionText('')
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleUpvote = async (qId) => {
    try {
      const question = questions.find(q => q.id === qId)
      const response = await fetch(`/api/questions/${qId}/vote`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('edupulse_token')}`
        },
        body: JSON.stringify({ voted: !question.voted })
      })
      if (response.ok) {
        const updatedQ = await response.json()
        setQuestions(questions.map(q => q.id === qId ? updatedQ : q))
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleAddQuestion = async (e) => {
    e.preventDefault()
    if (!newQuestion.trim()) return

    try {
      const response = await fetch('/api/questions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('edupulse_token')}`
        },
        body: JSON.stringify({
          user: user.name,
          avatar: user.avatar,
          text: newQuestion.trim(),
          timestamp: 'Just now'
        })
      })
      if (response.ok) {
        const savedQ = await response.json()
        setQuestions([savedQ, ...questions])
        setNewQuestion('')
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleVoteSentiment = async (type) => {
    let payload;
    if (sentiment === type) {
      payload = { previousType: type }
      setSentiment(null)
    } else {
      payload = { type, previousType: sentiment }
      setSentiment(type)
    }

    try {
      const response = await fetch('/api/sentiment/vote', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('edupulse_token')}`
        },
        body: JSON.stringify(payload)
      })
      if (response.ok) {
        const updatedVotes = await response.json()
        setSentimentVotes(updatedVotes)
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleSendChat = async (e) => {
    e.preventDefault()
    if (!chatInput.trim()) return

    const userText = chatInput.trim()
    setChatMessages(prev => [...prev, { sender: 'user', text: userText }])
    setChatInput('')
    setChatLoading(true)

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('edupulse_token')}`
        },
        body: JSON.stringify({ message: userText })
      })
      const data = await response.json()
      setChatMessages(prev => [...prev, { sender: 'ai', text: data.reply }])
    } catch (err) {
      console.error(err)
    } finally {
      setChatLoading(false)
    }
  }

  const pendingAssignments = assignments.filter(a => a.status === 'Pending').length
  const gradedAssignments = assignments.filter(a => a.status === 'Graded')
  const averageGrade = gradedAssignments.length > 0
    ? (gradedAssignments.reduce((acc, curr) => acc + (curr.pointsAwarded || 0), 0) / gradedAssignments.length).toFixed(1)
    : 'N/A'

  const chartData = [
    { name: 'Jan', Score: 92 },
    { name: 'Feb', Score: 95 },
    { name: 'Mar', Score: 90 },
    { name: 'Apr', Score: 96 },
    { name: 'May', Score: 98 },
    { name: 'Jun', Score: 98.4 }
  ]

  // Modular tabs matching new requirements
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'attendance', label: 'Attendance', icon: Clock },
    { id: 'courses', label: 'Courses', icon: BookOpen },
    { id: 'timetable', label: 'Timetable', icon: Calendar },
    { id: 'assignments', label: 'Assignments', icon: ClipboardList },
    { id: 'exams', label: 'Exams', icon: FileText },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
    { id: 'events', label: 'Events & Symposiums', icon: Trophy },
    { id: 'ai-assistant', label: 'AI Assistant', icon: Sparkles },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings }
  ]

  const totalSentiment = Object.values(sentimentVotes).reduce((a, b) => a + b, 0)
  const getSentimentPercent = (val) => totalSentiment > 0 ? Math.round((val / totalSentiment) * 100) : 0

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-brand-dark flex font-sans text-slate-800 dark:text-slate-200">
      
      {/* Sidebar Nav */}
      <aside className="hidden md:flex flex-col w-64 glass-panel border-r border-slate-200 dark:border-slate-850 p-6 select-none shrink-0">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-royal to-brand-cyan flex items-center justify-center text-white font-extrabold text-lg">
            EP
          </div>
          <span className="font-heading text-2xl font-bold tracking-tight text-gradient">
            EduPulse
          </span>
        </div>

        <nav className="space-y-1 flex-grow overflow-y-auto pr-1">
          {menuItems.map(item => (
            <button
              key={item.id}
              onClick={() => { setActiveTab(item.id); setSearchQuery('') }}
              className={`w-full py-2.5 px-4 rounded-xl text-xs font-medium flex items-center gap-3 transition-all ${
                activeTab === item.id
                  ? 'bg-gradient-to-r from-brand-royal/10 to-brand-cyan/10 text-brand-electric border-l-4 border-brand-electric dark:from-brand-royal/25 dark:to-brand-cyan/25'
                  : 'text-slate-550 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'
              }`}
            >
              <item.icon className="w-4.5 h-4.5 shrink-0" />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {profile.avatar ? (
              <img src={profile.avatar} alt="User photo" className="w-9 h-9 rounded-full border border-blue-500/20" />
            ) : (
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-brand-royal to-brand-cyan flex items-center justify-center text-white font-bold text-xs uppercase border border-blue-500/20 shadow-sm shrink-0">
                {profile.name.charAt(0)}
              </div>
            )}
            <div>
              <h5 className="font-bold text-xs text-slate-700 dark:text-slate-250">{profile.name}</h5>
              <span className="text-[9px] text-slate-450 uppercase tracking-wider font-semibold">{user.role}</span>
            </div>
          </div>
          <button 
            onClick={onLogout} 
            title="Log Out"
            className="p-2 rounded-xl text-slate-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="w-4.5 h-4.5" />
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <main className="flex-grow flex flex-col min-w-0">
        
        {/* Header */}
        <header className="glass-panel border-b border-slate-200 dark:border-slate-850 px-6 py-4 flex items-center justify-between z-20 shrink-0">
          <div className="flex items-center gap-4 flex-grow max-w-md">
            <div className="relative w-full">
              <Search className="absolute inset-y-0 left-3 my-auto w-4.5 h-4.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search subjects, assignments, deadlines..."
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-brand-cyan/85 outline-none text-xs transition-colors"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center gap-3 ml-4">
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 transition-colors"
              title="Toggle Theme"
            >
              {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>

            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2.5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 relative transition-colors"
              >
                <Bell className="w-5 h-5" />
                {notifications.some(n => !n.read) && (
                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-brand-cyan shadow-sm animate-pulse"></span>
                )}
              </button>
              
              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-3 w-80 glass-panel border border-slate-200 dark:border-slate-850 p-4 rounded-3xl shadow-xl z-50 text-xs"
                  >
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800/80 mb-3">
                      <span className="font-bold">Notifications</span>
                      <button 
                        onClick={() => setNotifications(notifications.map(n => ({ ...n, read: true })))} 
                        className="text-[10px] text-brand-electric font-semibold hover:underline"
                      >
                        Clear
                      </button>
                    </div>
                    <div className="space-y-3 max-h-60 overflow-y-auto">
                      {notifications.map(n => (
                        <div key={n.id} className={`p-2.5 rounded-xl border ${n.read ? 'border-transparent text-slate-450' : 'border-blue-500/10 bg-blue-500/5 text-slate-700 dark:text-slate-300'}`}>
                          {n.text}
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button onClick={onLogout} className="md:hidden p-2.5 rounded-2xl bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-all">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Panel Body */}
        <section className="flex-grow p-6 md:p-8 overflow-y-auto max-w-7xl w-full mx-auto space-y-8">
          
          {/* View: Dashboard */}
          {activeTab === 'dashboard' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 animate-fade-in">
              
              {/* Welcome Card & Statistics Overview */}
              <div className="relative p-8 rounded-3xl bg-gradient-to-r from-brand-royal via-brand-electric to-brand-cyan text-white shadow-xl overflow-hidden">
                <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl translate-x-20 -translate-y-20"></div>
                <div className="relative z-10 space-y-3 max-w-2xl">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Active Term
                  </span>
                  <h2 className="font-heading text-3xl md:text-4xl font-extrabold">Welcome back, {profile.name}!</h2>
                  <p className="text-white/80 font-light text-sm leading-relaxed">
                    Check your schedules, complete Calculus syllabus tasks, upload assignment text documents, and consult the study planner chatbot.
                  </p>
                </div>
              </div>

              {/* Stats Counters */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="glass-card p-6 flex flex-col justify-between h-36">
                  <span className="text-xs text-slate-450 uppercase tracking-wider font-semibold">Attendance Log</span>
                  <span className="font-heading text-4xl font-extrabold text-slate-800 dark:text-slate-50 mt-3">99.1%</span>
                  <span className="text-[10px] text-green-500 font-semibold mt-2">Excellent Standing</span>
                </div>
                <div className="glass-card p-6 flex flex-col justify-between h-36">
                  <span className="text-xs text-slate-450 uppercase tracking-wider font-semibold">Upcoming Exams</span>
                  <span className="font-heading text-4xl font-extrabold text-slate-800 dark:text-slate-50 mt-3">{exams.length} Slots</span>
                  <span className="text-[10px] text-slate-400 mt-2">Starting July 25</span>
                </div>
                <div className="glass-card p-6 flex flex-col justify-between h-36">
                  <span className="text-xs text-slate-450 uppercase tracking-wider font-semibold">Pending Homework</span>
                  <span className="font-heading text-4xl font-extrabold text-slate-800 dark:text-slate-50 mt-3">{pendingAssignments} Tasks</span>
                  <span className="text-[10px] text-yellow-500 font-semibold mt-2">Due this week</span>
                </div>
                <div className="glass-card p-6 flex flex-col justify-between h-36">
                  <span className="text-xs text-slate-450 uppercase tracking-wider font-semibold">Average Grade</span>
                  <span className="font-heading text-4xl font-extrabold text-slate-800 dark:text-slate-50 mt-3">{averageGrade}%</span>
                  <span className="text-[10px] text-green-500 font-semibold mt-2">Calculus PDE: 98%</span>
                </div>
              </div>

              {/* Curves & Schedule lists */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Performance Chart */}
                <div className="lg:col-span-8 glass-card p-6">
                  <div className="mb-6">
                    <h4 className="font-heading text-lg font-bold">Academic Performance Curve</h4>
                    <span className="text-xs text-slate-400 font-light">Calculus & Quantum Mechanics internal grade path</span>
                  </div>
                  <div className="h-60">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="scoreGlow" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.25}/>
                            <stop offset="95%" stopColor="#06B6D4" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" className="dark:stroke-slate-800" />
                        <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                        <YAxis stroke="#94A3B8" fontSize={11} domain={[80, 100]} tickLine={false} />
                        <Tooltip contentStyle={{ borderRadius: '16px', background: 'rgba(15, 23, 42, 0.95)', color: '#fff', border: 'none' }} />
                        <Area type="monotone" dataKey="Score" stroke="#06B6D4" strokeWidth={3} fillOpacity={1} fill="url(#scoreGlow)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Today's schedule slots */}
                <div className="lg:col-span-4 glass-card p-6">
                  <h4 className="font-heading text-base font-bold mb-4 pb-2 border-b border-slate-100 dark:border-slate-800/80">
                    Today's Classes
                  </h4>
                  <div className="space-y-4 max-h-[220px] overflow-y-auto pr-1">
                    {timetable.find(t => t.day === 'Monday')?.slots.map((slot, idx) => (
                      <div key={idx} className="p-3 rounded-2xl bg-slate-100/50 dark:bg-slate-950/50 border border-slate-200/10 flex flex-col gap-1">
                        <span className="text-[9px] font-bold text-brand-electric">{slot.time}</span>
                        <h5 className="text-xs font-bold leading-tight">{slot.subject}</h5>
                        <div className="flex justify-between text-[10px] text-slate-400 font-light mt-1">
                          <span>{slot.instructor}</span>
                          <span className="font-semibold text-brand-cyan">{slot.room}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* View: Attendance */}
          {activeTab === 'attendance' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="font-heading text-3xl font-extrabold">Attendance Tracker</h2>
                  <p className="text-xs text-slate-400 font-light mt-1">Monitor subject check-ins, apply for leaves, and track approval status.</p>
                </div>
                <button
                  onClick={() => setApplyLeaveModal(true)}
                  className="px-5 py-3 rounded-2xl bg-gradient-to-r from-brand-royal via-brand-electric to-brand-cyan text-white text-xs font-semibold shadow-md"
                >
                  Apply Leave Request
                </button>
              </div>

              {/* Roster Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {courses.map(course => (
                  <div key={course.id} className="glass-card p-6 flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <span className="text-[9px] font-bold text-brand-cyan uppercase tracking-wider">{course.category}</span>
                      <h4 className="font-heading text-base font-bold leading-snug">{course.title}</h4>
                      <span className="text-[10px] text-slate-400 block mt-1">Lecturer: {course.instructor}</span>
                    </div>

                    <div className="relative w-14 h-14 shrink-0">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                        <path className="text-slate-200 dark:text-slate-800" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                        <path className="text-brand-cyan" strokeDasharray={`${course.id === 1 ? '99' : course.id === 2 ? '97' : '92'}, 100`} strokeWidth="3" strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center text-[10px] font-extrabold">
                        {course.id === 1 ? '99%' : course.id === 2 ? '97%' : '92%'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Leaves table */}
              <div className="glass-card p-6">
                <h3 className="font-heading text-lg font-bold mb-4">Leave Application Log</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-light">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-450 font-bold uppercase tracking-wider">
                        <th className="pb-4">Date Range</th>
                        <th className="pb-4">Reason Details</th>
                        <th className="pb-4 text-right">Approval Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {leaves.map(leave => (
                        <tr key={leave.id} className="border-b border-slate-100/50 dark:border-slate-800/50">
                          <td className="py-4 font-semibold text-slate-700 dark:text-slate-250">
                            {leave.startDate} to {leave.endDate}
                          </td>
                          <td className="py-4 text-slate-500 dark:text-slate-400 max-w-sm overflow-hidden text-ellipsis whitespace-nowrap">
                            {leave.reason}
                          </td>
                          <td className="py-4 text-right">
                            <span className={`px-2.5 py-1 rounded-full text-[9px] font-bold uppercase ${
                              leave.status === 'Approved' ? 'bg-green-500/10 text-green-500' :
                              leave.status === 'Rejected' ? 'bg-red-500/10 text-red-500' :
                              'bg-yellow-500/10 text-yellow-500'
                            }`}>
                              {leave.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {/* View: Courses */}
          {activeTab === 'courses' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
              <div>
                <h2 className="font-heading text-3xl font-extrabold">Curriculum Checklists</h2>
                <p className="text-xs text-slate-400 font-light mt-1">Review syllabus checklists, course details, and handles.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {courses.map(course => {
                  const totalChapters = course.syllabus.length
                  const completed = course.syllabus.filter(c => c.completed).length
                  const percent = totalChapters > 0 ? Math.round((completed / totalChapters) * 100) : 0

                  return (
                    <div key={course.id} className="glass-card p-6 flex flex-col justify-between gap-6">
                      <div className="space-y-3">
                        <span className="text-[9px] font-bold text-brand-cyan uppercase tracking-wider">{course.category}</span>
                        <h3 className="font-heading text-lg font-bold leading-snug">{course.title}</h3>
                        
                        <div className="flex items-center gap-3 py-1">
                          <img src={course.instructorAvatar} alt={course.instructor} className="w-8 h-8 rounded-full border border-blue-500/10" />
                          <div>
                            <h5 className="font-bold text-xs">{course.instructor}</h5>
                            <span className="text-[10px] text-slate-400">Class Lecturer</span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="flex justify-between items-center text-xs text-slate-400">
                          <span>Syllabus Covered</span>
                          <span className="font-semibold text-slate-700 dark:text-slate-200">{percent}%</span>
                        </div>
                        <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-brand-cyan h-full rounded-full" style={{ width: `${percent}%` }}></div>
                        </div>

                        {/* Chapter lists */}
                        <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                          {course.syllabus.map(chap => (
                            <div key={chap.id} className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                              <span className="font-light">{chap.name}</span>
                              {chap.completed ? (
                                <span className="text-green-500 font-bold text-[9px] flex items-center gap-1">
                                  <CheckCircle className="w-3.5 h-3.5" /> Covered
                                </span>
                              ) : (
                                <span className="text-slate-400 italic text-[9px]">Pending</span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </motion.div>
          )}

          {/* View: Timetable */}
          {activeTab === 'timetable' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
              <div>
                <h2 className="font-heading text-3xl font-extrabold">Class Schedules</h2>
                <p className="text-xs text-slate-400 font-light mt-1">Unified weekly timetable matrix containing slots, halls, and instructors.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((dayName) => {
                  const schedule = timetable.find(t => t.day.toLowerCase() === dayName.toLowerCase())

                  return (
                    <div key={dayName} className="glass-card p-5 space-y-4 flex flex-col justify-start">
                      <div className="pb-2 border-b border-slate-100 dark:border-slate-800/80">
                        <h4 className="font-heading text-base font-bold text-slate-700 dark:text-slate-200">{dayName}</h4>
                      </div>

                      <div className="space-y-3">
                        {schedule && schedule.slots.length > 0 ? (
                          schedule.slots.map((slot, idx) => (
                            <div key={idx} className="p-3 rounded-2xl bg-slate-100/50 dark:bg-slate-950/50 border border-slate-200/10 flex flex-col gap-1">
                              <span className="text-[9px] font-bold text-brand-cyan">{slot.time}</span>
                              <h5 className="text-xs font-bold leading-tight">{slot.subject}</h5>
                              <span className="text-[10px] text-slate-400 font-light">{slot.instructor}</span>
                              <span className="text-[9px] text-slate-400 font-light bg-slate-200/30 dark:bg-slate-800/30 px-1.5 py-0.5 rounded self-start mt-1">
                                {slot.room}
                              </span>
                            </div>
                          ))
                        ) : (
                          <div className="py-8 text-center text-xs text-slate-400 italic font-light">
                            No classes scheduled
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </motion.div>
          )}

          {/* View: Assignments */}
          {activeTab === 'assignments' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
              <div>
                <h2 className="font-heading text-3xl font-extrabold">Course Assignments</h2>
                <p className="text-xs text-slate-400 font-light mt-1">Submit text solution answers, review due dates, and verify grades.</p>
              </div>

              <div className="grid grid-cols-1 gap-6">
                {assignments.map(assign => (
                  <div key={assign.id} className="glass-card p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div className="space-y-3 flex-grow">
                      <div className="flex items-center gap-3">
                        <span className="text-[9px] font-bold text-brand-cyan uppercase tracking-wider bg-cyan-500/10 px-2 py-0.5 rounded">
                          {assign.courseTitle}
                        </span>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          assign.status === 'Graded' ? 'bg-green-500/10 text-green-500' :
                          assign.status === 'Submitted' ? 'bg-blue-500/10 text-blue-500' :
                          'bg-yellow-500/10 text-yellow-500'
                        }`}>
                          {assign.status}
                        </span>
                      </div>
                      <h3 className="font-heading text-xl font-bold">{assign.title}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-light">{assign.description}</p>
                      
                      {assign.status === 'Graded' && (
                        <div className="p-3.5 rounded-2xl bg-green-500/5 border border-green-500/10 text-xs">
                          <span className="font-bold text-green-500">
                            Grade Result: {assign.grade} ({assign.pointsAwarded}/{assign.totalPoints} pts)
                          </span>
                          <p className="text-slate-400 mt-1 font-light italic">Feedback comments: "{assign.feedback}"</p>
                        </div>
                      )}
                    </div>

                    <div className="shrink-0 flex flex-col items-end gap-3 text-right">
                      <span className="text-xs text-slate-450 font-light">Due: {assign.dueDate}</span>
                      {assign.status === 'Pending' && (
                        <button
                          onClick={() => setSubmitModal(assign)}
                          className="px-5 py-2.5 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-950 text-xs font-semibold hover:scale-105 active:scale-95 transition-all"
                        >
                          Submit Answer
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* View: Exams (New!) */}
          {activeTab === 'exams' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
              <div>
                <h2 className="font-heading text-3xl font-extrabold">Upcoming Exam Roster</h2>
                <p className="text-xs text-slate-400 font-light mt-1">Review exam dates, classrooms, and credit allocations.</p>
              </div>

              <div className="grid grid-cols-1 gap-6">
                {exams.map(exam => (
                  <div key={exam.id} className="glass-card p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div className="space-y-2 flex-grow">
                      <div className="flex items-center gap-3">
                        <span className="text-[9px] font-bold text-brand-cyan uppercase tracking-wider bg-cyan-500/10 px-2 py-0.5 rounded">
                          {exam.code}
                        </span>
                        <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                          {exam.credits} Credits
                        </span>
                      </div>
                      <h3 className="font-heading text-xl font-bold">{exam.subject}</h3>
                      <div className="flex items-center gap-2.5 text-xs text-slate-450 font-light">
                        <Calendar className="w-4 h-4 text-brand-electric" />
                        <span>Date: {exam.date}</span>
                        <span className="text-slate-350 dark:text-slate-700">|</span>
                        <Clock className="w-4 h-4 text-brand-cyan" />
                        <span>Time: {exam.time}</span>
                      </div>
                    </div>

                    <div className="shrink-0 text-right self-end md:self-center">
                      <div className="text-xs text-slate-400 font-light">Exam Hall Venue:</div>
                      <span className="text-sm font-semibold text-brand-electric">{exam.venue}</span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* View: Announcements */}
          {activeTab === 'announcements' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
              <div>
                <h2 className="font-heading text-3xl font-extrabold">Bulletins & Notices</h2>
                <p className="text-xs text-slate-400 font-light mt-1">Review official circular notice feeds published by administration.</p>
              </div>

              <div className="grid grid-cols-1 gap-6">
                {announcements.map(notice => (
                  <div key={notice.id} className="glass-card p-6 flex flex-col md:flex-row justify-between gap-6">
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase ${
                          notice.type === 'Urgent' ? 'bg-red-500/10 text-red-500' :
                          notice.type === 'Circular' ? 'bg-blue-500/10 text-blue-500' :
                          'bg-slate-500/10 text-slate-550'
                        }`}>
                          {notice.type}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">{notice.date}</span>
                      </div>
                      <h3 className="font-heading text-xl font-bold">{notice.title}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-light">{notice.content}</p>
                    </div>
                    <div className="shrink-0 text-right self-end md:self-center">
                      <div className="text-xs text-slate-450 font-light">Publisher:</div>
                      <span className="text-xs font-semibold">{notice.author}</span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* View: Events */}
          {activeTab === 'events' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
              <div>
                <h2 className="font-heading text-3xl font-extrabold">Events & Workshops</h2>
                <p className="text-xs text-slate-400 font-light mt-1">Register and explore campus tech hackathons and symposiums.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {events.map(ev => (
                  <div key={ev.id} className="glass-card p-6 flex flex-col justify-between gap-6 hover:scale-[1.01] transition-transform">
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] font-bold text-brand-cyan uppercase tracking-wider bg-cyan-500/10 px-2 py-0.5 rounded">
                          {ev.type}
                        </span>
                        <span className="text-[10px] text-slate-450">{ev.date}</span>
                      </div>
                      <h3 className="font-heading text-base font-bold leading-snug">{ev.title}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-light">{ev.description}</p>
                    </div>

                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] font-light text-slate-400">
                      <span>{ev.time}</span>
                      <span className="font-semibold text-brand-electric">{ev.location}</span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* View: AI Assistant */}
          {activeTab === 'ai-assistant' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
              <div>
                <h2 className="font-heading text-3xl font-extrabold">EduPulse AI Chat</h2>
                <p className="text-xs text-slate-400 font-light mt-1">Consult the smart study assistant for scheduler suggestions and notes summaries.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Classroom Mood Board */}
                <div className="lg:col-span-4 glass-card p-6 flex flex-col justify-between gap-6">
                  <div>
                    <h3 className="font-heading text-lg font-bold">Classroom Live Pulse</h3>
                    <p className="text-[10px] text-slate-450 font-light mt-1">Vote anonymously on your comprehension status in Wednesday's lecture.</p>
                  </div>

                  <div className="space-y-4">
                    {['Excited', 'Focused', 'Confused', 'Bored'].map((mood) => {
                      const count = sentimentVotes[mood] || 0
                      const percent = getSentimentPercent(count)
                      const isSelected = sentiment === mood

                      return (
                        <button
                          key={mood}
                          onClick={() => handleVoteSentiment(mood)}
                          className={`w-full p-4 rounded-2xl border text-left transition-all ${
                            isSelected
                              ? 'bg-gradient-to-r from-brand-royal/15 to-brand-cyan/15 border-brand-cyan shadow-sm'
                              : 'bg-slate-100/50 dark:bg-slate-950/50 border-slate-200/20 hover:border-brand-cyan/20'
                          }`}
                        >
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-bold">{mood}</span>
                            <span className="text-slate-400">{percent}% ({count} votes)</span>
                          </div>
                          <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                            <div className="bg-brand-cyan h-full rounded-full" style={{ width: `${percent}%` }}></div>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* AI Chat Console */}
                <div className="lg:col-span-8 glass-card p-6 h-[500px] flex flex-col justify-between">
                  <div className="pb-3 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                    <span className="font-bold flex items-center gap-2 text-sm text-brand-electric">
                      <Sparkles className="w-4 h-4 animate-pulse" /> AI Helper
                    </span>
                    <span className="text-[10px] text-green-500 font-semibold uppercase tracking-wider">Online</span>
                  </div>

                  {/* Chat logs */}
                  <div className="flex-grow my-4 overflow-y-auto space-y-4 pr-1 text-xs font-light leading-relaxed">
                    {chatMessages.map((msg, index) => (
                      <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`p-4 rounded-2xl max-w-md ${
                          msg.sender === 'user'
                            ? 'bg-brand-electric text-white rounded-tr-none shadow-md'
                            : 'bg-slate-100 dark:bg-slate-950 border border-slate-250/20 text-slate-700 dark:text-slate-350 rounded-tl-none'
                        }`}>
                          {msg.text.split('\n').map((line, i) => (
                            <p key={i} className={i > 0 ? 'mt-1' : ''}>{line}</p>
                          ))}
                        </div>
                      </div>
                    ))}
                    {chatLoading && (
                      <div className="flex justify-start">
                        <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-250/20 rounded-tl-none flex items-center gap-2">
                          <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div>
                          <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                          <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                        </div>
                      </div>
                    )}
                  </div>

                  <form onSubmit={handleSendChat} className="flex gap-2 shrink-0">
                    <input
                      type="text"
                      className="flex-grow px-4 py-3.5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 outline-none text-xs text-white"
                      placeholder="Ask the Study assistant..."
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                    />
                    <button
                      type="submit"
                      className="p-3.5 rounded-2xl bg-gradient-to-r from-brand-royal to-brand-electric text-white flex items-center justify-center shadow-md hover:scale-[1.02] active:scale-95 transition-transform"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              </div>

              {/* Classroom Live Q&A Question Board */}
              <div className="glass-card p-6 md:p-8 space-y-6">
                <div>
                  <h3 className="font-heading text-lg font-bold">Classroom Q&A Feed</h3>
                  <p className="text-[10px] text-slate-400 font-light mt-1">Submit topics, upvote peers questions, or read lecturers replies.</p>
                </div>

                <form onSubmit={handleAddQuestion} className="flex gap-3">
                  <input
                    type="text"
                    required
                    className="flex-grow px-4 py-3 rounded-2xl bg-slate-100/50 dark:bg-slate-950/50 border border-slate-200/25 outline-none text-xs"
                    placeholder="Submit a new classroom question anonymously..."
                    value={newQuestion}
                    onChange={(e) => setNewQuestion(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-2xl bg-slate-900 text-white dark:bg-white dark:text-slate-950 text-xs font-semibold shadow-md hover:scale-[1.02] active:scale-95 transition-all"
                  >
                    Post Question
                  </button>
                </form>

                <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                  {questions.map(q => (
                    <div key={q.id} className="p-4 rounded-2xl bg-slate-100/50 dark:bg-slate-950/50 border border-slate-200/10 flex justify-between items-start gap-4">
                      <div className="flex gap-4">
                        <img src={q.avatar} alt={q.user} className="w-9 h-9 rounded-full border border-blue-500/10" />
                        <div className="space-y-1 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="font-bold">{q.user}</span>
                            <span className="text-[10px] text-slate-450">{q.timestamp}</span>
                          </div>
                          <p className="text-slate-500 dark:text-slate-400 font-light">{q.text}</p>
                          {q.answer && (
                            <div className="mt-3 p-3 rounded-xl bg-blue-500/5 border border-blue-500/10 font-normal">
                              <span className="font-bold text-brand-electric">Professor's Reply:</span>
                              <p className="text-slate-400 mt-1 italic">"{q.answer}"</p>
                            </div>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => handleUpvote(q.id)}
                        className={`px-3.5 py-2 rounded-xl text-[10px] font-bold flex items-center gap-1.5 transition-all shrink-0 ${
                          q.voted
                            ? 'bg-brand-cyan/20 text-brand-cyan'
                            : 'bg-slate-250/20 text-slate-400 hover:text-white'
                        }`}
                      >
                        ▲ {q.votes}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* View: Profile */}
          {activeTab === 'profile' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 max-w-4xl mx-auto">
              <h2 className="font-heading text-3xl font-extrabold text-center">My Academic Profile</h2>

              <div className="glass-card p-8 md:p-10 flex flex-col md:flex-row items-center gap-8">
                {profile.avatar ? (
                  <img src={profile.avatar} alt="User Avatar" className="w-24 h-24 rounded-full border-2 border-brand-cyan shadow-md animate-scale-in" />
                ) : (
                  <div className="w-24 h-24 rounded-full border-2 border-brand-cyan shadow-md animate-scale-in bg-gradient-to-tr from-brand-royal to-brand-cyan flex items-center justify-center text-white font-bold text-3xl uppercase">
                    {profile.name.charAt(0)}
                  </div>
                )}
                <div className="space-y-3 flex-grow text-center md:text-left text-xs font-light">
                  <h3 className="font-heading text-2xl font-bold text-slate-800 dark:text-slate-50">{profile.name}</h3>
                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div>
                      <span className="text-slate-450 block font-semibold text-[10px] uppercase">Registered Email</span>
                      <span className="text-slate-650 dark:text-slate-350">{profile.email}</span>
                    </div>
                    <div>
                      <span className="text-slate-450 block font-semibold text-[10px] uppercase">System Access Role</span>
                      <span className="text-slate-600 dark:text-slate-350 capitalize font-medium">{user.role}</span>
                    </div>
                    <div>
                      <span className="text-slate-450 block font-semibold text-[10px] uppercase">Class Enrolled</span>
                      <span className="text-slate-600 dark:text-slate-350">Grade 12 (Section A)</span>
                    </div>
                    <div>
                      <span className="text-slate-450 block font-semibold text-[10px] uppercase">Student ID Reference</span>
                      <span className="text-slate-600 dark:text-slate-350">#EP-2026-00{user.profileId}</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* View: Settings */}
          {activeTab === 'settings' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 max-w-2xl mx-auto">
              <div>
                <h2 className="font-heading text-3xl font-extrabold">Dashboard Settings</h2>
                <p className="text-xs text-slate-400 font-light mt-1">Configure campus feed logs, edit profile info, or toggle email alerts preferences.</p>
              </div>

              <div className="glass-card p-6 md:p-8 space-y-6">
                <form onSubmit={handleSaveProfileSettings} className="space-y-4 pb-6 border-b border-slate-100 dark:border-slate-800/80">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Edit Profile Details</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Full Name</label>
                      <input
                        type="text"
                        required
                        className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 outline-none text-xs text-white"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Email Address</label>
                      <input
                        type="email"
                        required
                        className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 outline-none text-xs text-white"
                        value={editEmail}
                        onChange={(e) => setEditEmail(e.target.value)}
                      />
                    </div>
                  </div>
                  
                  <div className="flex gap-3 pt-2">
                    <button
                      type="submit"
                      className="px-5 py-3 rounded-xl bg-gradient-to-r from-brand-royal to-brand-electric text-white text-xs font-semibold hover:opacity-90 animate-float-slow"
                    >
                      Save Profile Info
                    </button>
                    {profile.avatar && (
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="px-5 py-3 rounded-xl bg-red-500/10 text-red-500 text-xs font-semibold hover:bg-red-500/20"
                      >
                        Remove Picture
                      </button>
                    )}
                  </div>
                </form>

                <div className="space-y-4 pt-4">
                  <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800/80">
                    <div>
                      <h4 className="text-xs font-bold">Email Alerts</h4>
                      <p className="text-[10px] text-slate-400 font-light">Receive email circulars about exam rosters.</p>
                    </div>
                    <input
                      type="checkbox"
                      className="rounded-lg bg-slate-900 border-white/10 text-brand-cyan"
                      checked={settingsForm.emailAlerts}
                      onChange={(e) => setSettingsForm({ ...settingsForm, emailAlerts: e.target.checked })}
                    />
                  </div>

                  <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800/80">
                    <div>
                      <h4 className="text-xs font-bold">Push Notifications</h4>
                      <p className="text-[10px] text-slate-400 font-light">Receive immediate dashboard toast notifications on homework grading.</p>
                    </div>
                    <input
                      type="checkbox"
                      className="rounded-lg bg-slate-900 border-white/10 text-brand-cyan"
                      checked={settingsForm.pushNotify}
                      onChange={(e) => setSettingsForm({ ...settingsForm, pushNotify: e.target.checked })}
                    />
                  </div>

                  <div className="flex items-center justify-between py-2">
                    <div>
                      <h4 className="text-xs font-bold">SMS Notifications</h4>
                      <p className="text-[10px] text-slate-400 font-light">Receive immediate text message warnings on urgent circular alerts.</p>
                    </div>
                    <input
                      type="checkbox"
                      className="rounded-lg bg-slate-900 border-white/10 text-brand-cyan"
                      checked={settingsForm.smsAlerts}
                      onChange={(e) => setSettingsForm({ ...settingsForm, smsAlerts: e.target.checked })}
                    />
                  </div>
                </div>

                <button
                  onClick={() => alert('Settings preferences updated in Mongoose session.')}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-brand-royal to-brand-electric text-white font-semibold text-xs shadow-md"
                >
                  Save Settings Preference
                </button>
              </div>
            </motion.div>
          )}

        </section>
      </main>

      {/* Leave Application Modal */}
      <AnimatePresence>
        {applyLeaveModal && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-md w-full glass-panel p-6 rounded-[24px] border border-white/10 shadow-2xl relative"
            >
              <button 
                onClick={() => setApplyLeaveModal(false)}
                className="absolute top-5 right-5 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="font-heading text-xl font-bold mb-4 text-white">Apply for Leave</h3>
              
              <form onSubmit={handleApplyLeave} className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Start Date</label>
                  <input
                    type="date"
                    required
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 outline-none text-xs text-white"
                    value={leaveData.startDate}
                    onChange={(e) => setLeaveData({ ...leaveData, startDate: e.target.value })}
                  />
                </div>
                
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">End Date</label>
                  <input
                    type="date"
                    required
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 outline-none text-xs text-white"
                    value={leaveData.endDate}
                    onChange={(e) => setLeaveData({ ...leaveData, endDate: e.target.value })}
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Reason Details</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Provide details about the symposium or medical issue..."
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 outline-none text-xs text-white resize-none font-light"
                    value={leaveData.reason}
                    onChange={(e) => setLeaveData({ ...leaveData, reason: e.target.value })}
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-brand-royal to-brand-electric text-white font-semibold text-xs shadow-lg"
                >
                  Submit Application
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Assignment Submit Modal */}
      <AnimatePresence>
        {submitModal && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-xl w-full glass-panel p-6 rounded-[24px] border border-white/10 shadow-2xl relative"
            >
              <button 
                onClick={() => { setSubmitModal(null); setSubmissionText('') }}
                className="absolute top-5 right-5 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <span className="text-[10px] font-bold text-brand-cyan uppercase tracking-wider">{submitModal.courseTitle}</span>
              <h3 className="font-heading text-xl font-bold mt-1 mb-4 text-white">Upload submission: {submitModal.title}</h3>
              
              <form onSubmit={handleHomeworkSubmit} className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Homework Instructions</label>
                  <p className="text-xs text-slate-350 font-light leading-relaxed">{submitModal.description}</p>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Text Submission Content</label>
                  <textarea
                    required
                    rows={6}
                    placeholder="Write or paste your homework solutions here..."
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 outline-none text-xs text-white resize-none font-light leading-relaxed"
                    value={submissionText}
                    onChange={(e) => setSubmissionText(e.target.value)}
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-brand-royal to-brand-electric text-white font-semibold text-xs shadow-lg"
                >
                  Submit Assignment
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
