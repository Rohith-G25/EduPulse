import { useState, useEffect } from 'react'
import './App.css'

// --- Gorgeous Inline SVG Icons ---
const IconDashboard = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="9" rx="1" />
    <rect x="14" y="3" width="7" height="5" rx="1" />
    <rect x="14" y="12" width="7" height="9" rx="1" />
    <rect x="3" y="16" width="7" height="5" rx="1" />
  </svg>
)

const IconStudents = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
)

const IconCourses = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
  </svg>
)

const IconPulse = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
  </svg>
)

const IconSearch = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
)

const IconPlus = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
)

const IconBell = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </svg>
)

const IconSun = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="5" />
    <line x1="12" y1="1" x2="12" y2="3" />
    <line x1="12" y1="21" x2="12" y2="23" />
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
    <line x1="1" y1="12" x2="3" y2="12" />
    <line x1="21" y1="12" x2="23" y2="12" />
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
  </svg>
)

const IconMoon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
)

const IconChevronUp = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="18 15 12 9 6 15" />
  </svg>
)

const IconCheck = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
)

const IconTrash = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
  </svg>
)

function App() {
  // --- STATE SYSTEM ---
  const [activeTab, setActiveTab] = useState('dashboard')
  const [theme, setTheme] = useState('light')
  const [searchQuery, setSearchQuery] = useState('')
  const [classFilter, setClassFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  
  // Notification Indicator
  const [unreadNotifications, setUnreadNotifications] = useState(2)
  const [showAlert, setShowAlert] = useState(true)

  // Sentiment Pulse voting state
  const [selectedSentiment, setSelectedSentiment] = useState(null)
  const [sentimentVotes, setSentimentVotes] = useState({
    Excited: 0,
    Focused: 0,
    Confused: 0,
    Bored: 0
  })

  // Students Database State
  const [students, setStudents] = useState([])

  // Courses Database State
  const [courses, setCourses] = useState([])

  // Live Q&A Question Board State
  const [questions, setQuestions] = useState([])
  const [newQuestionText, setNewQuestionText] = useState('')

  // Modals Toggles & Form states
  const [showAddStudentModal, setShowAddStudentModal] = useState(false)
  const [newStudentData, setNewStudentData] = useState({
    name: '',
    email: '',
    class: 'Grade 10',
    percentage: '',
    attendance: ''
  })

  // --- API FETCH SYSTEM ON MOUNT ---
  useEffect(() => {
    // Load students
    fetch('/api/students')
      .then(res => res.json())
      .then(data => setStudents(data))
      .catch(err => console.error('Error fetching students:', err))

    // Load courses
    fetch('/api/courses')
      .then(res => res.json())
      .then(data => setCourses(data))
      .catch(err => console.error('Error fetching courses:', err))

    // Load sentiment
    fetch('/api/sentiment')
      .then(res => res.json())
      .then(data => setSentimentVotes(data))
      .catch(err => console.error('Error fetching sentiment:', err))

    // Load questions
    fetch('/api/questions')
      .then(res => res.json())
      .then(data => setQuestions(data))
      .catch(err => console.error('Error fetching questions:', err))
  }, [])

  // --- Dynamic Stats calculation ---
  const totalStudents = students.length
  const avgAttendance = totalStudents > 0 
    ? (students.reduce((acc, curr) => acc + curr.attendance, 0) / totalStudents).toFixed(1)
    : '0.0'
  const avgPercentage = totalStudents > 0
    ? (students.reduce((acc, curr) => acc + curr.percentage, 0) / totalStudents).toFixed(1)
    : '0.0'

  // Sentiment Pulse Percentages
  const totalSentimentVotes = Object.values(sentimentVotes).reduce((a, b) => a + b, 0)
  const sentimentPercentages = {
    Excited: totalSentimentVotes > 0 ? Math.round((sentimentVotes.Excited / totalSentimentVotes) * 100) : 0,
    Focused: totalSentimentVotes > 0 ? Math.round((sentimentVotes.Focused / totalSentimentVotes) * 100) : 0,
    Confused: totalSentimentVotes > 0 ? Math.round((sentimentVotes.Confused / totalSentimentVotes) * 100) : 0,
    Bored: totalSentimentVotes > 0 ? Math.round((sentimentVotes.Bored / totalSentimentVotes) * 100) : 0
  }

  // --- Theme Toggle Effect ---
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  // --- Functions ---
  const handleToggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light')
  }

  // Vote on real-time mood
  const handleVoteSentiment = (type) => {
    let payload;
    if (selectedSentiment === type) {
      // Undo vote
      payload = { previousType: type }
      setSelectedSentiment(null)
    } else {
      // Apply new vote
      payload = { type, previousType: selectedSentiment }
      setSelectedSentiment(type)
    }

    fetch('/api/sentiment/vote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(res => res.json())
      .then(data => setSentimentVotes(data))
      .catch(err => console.error('Error voting sentiment:', err))
  }

  // Toggle Course Syllabus Completion
  const handleToggleSyllabus = (courseId, chapterId) => {
    fetch(`/api/courses/${courseId}/syllabus/${chapterId}/toggle`, {
      method: 'POST'
    })
      .then(res => res.json())
      .then(updatedCourse => {
        setCourses(prevCourses =>
          prevCourses.map(course => (course.id === courseId ? updatedCourse : course))
        )
      })
      .catch(err => console.error('Error toggling syllabus:', err))
  }

  // Upvote Question
  const handleUpvoteQuestion = (qId) => {
    const question = questions.find(q => q.id === qId)
    if (!question) return
    const nextVoted = !question.voted

    fetch(`/api/questions/${qId}/vote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ voted: nextVoted })
    })
      .then(res => res.json())
      .then(updatedQ => {
        setQuestions(prev => prev.map(q => (q.id === qId ? updatedQ : q)))
      })
      .catch(err => console.error('Error voting question:', err))
  }

  // Add Question
  const handleAddQuestion = (e) => {
    e.preventDefault()
    if (!newQuestionText.trim()) return
    const newQ = {
      id: Date.now(),
      user: 'Rohith',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100',
      text: newQuestionText.trim(),
      votes: 1,
      voted: true,
      timestamp: 'Just now',
      answer: null
    }

    fetch('/api/questions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newQ)
    })
      .then(res => res.json())
      .then(savedQ => {
        setQuestions(prev => [savedQ, ...prev])
        setNewQuestionText('')
      })
      .catch(err => console.error('Error adding question:', err))
  }

  // Add Student Submission
  const handleAddStudent = (e) => {
    e.preventDefault()
    const { name, email, percentage, attendance } = newStudentData
    if (!name || !email || !percentage || !attendance) return

    const pctVal = parseFloat(percentage)
    const attVal = parseFloat(attendance)

    // Determine status
    let status = 'average'
    if (pctVal >= 90) status = 'excellent'
    else if (pctVal < 70) status = 'atrisk'

    // Determine grade letter
    let grade;
    if (pctVal >= 97) grade = 'A+'
    else if (pctVal >= 93) grade = 'A'
    else if (pctVal >= 90) grade = 'A-'
    else if (pctVal >= 85) grade = 'B+'
    else if (pctVal >= 80) grade = 'B'
    else if (pctVal >= 75) grade = 'B-'
    else if (pctVal >= 70) grade = 'C+'
    else if (pctVal >= 65) grade = 'C'
    else if (pctVal >= 60) grade = 'D'
    else grade = 'F'

    const newStudent = {
      id: Date.now(),
      name,
      email,
      grade,
      percentage: pctVal,
      attendance: attVal,
      status,
      class: newStudentData.class
    }

    fetch('/api/students', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newStudent)
    })
      .then(res => res.json())
      .then(savedStudent => {
        setStudents([...students, savedStudent])
        setShowAddStudentModal(false)
        setNewStudentData({
          name: '',
          email: '',
          class: 'Grade 10',
          percentage: '',
          attendance: ''
        })
      })
      .catch(err => console.error('Error adding student:', err))
  }

  // Delete Student
  const handleDeleteStudent = (sId) => {
    fetch(`/api/students/${sId}`, {
      method: 'DELETE'
    })
      .then(res => res.json())
      .then(() => {
        setStudents(prev => prev.filter(s => s.id !== sId))
      })
      .catch(err => console.error('Error deleting student:', err))
  }

  // Clear notifications
  const handleClearNotifications = () => {
    setUnreadNotifications(0)
  }

  // Filter students
  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          student.email.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesClass = classFilter === 'All' || student.class === classFilter
    const matchesStatus = statusFilter === 'All' || student.status.toLowerCase() === statusFilter.toLowerCase()
    return matchesSearch && matchesClass && matchesStatus
  })

  return (
    <div className="app-container">
      {/* --- SIDEBAR --- */}
      <aside className="sidebar">
        <div>
          <div className="logo-container">
            <div className="logo-icon">EP</div>
            <div className="logo-text">EduPulse</div>
          </div>

          <nav className="nav-menu">
            <button 
              className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              <span className="nav-icon"><IconDashboard /></span>
              <span>Dashboard</span>
            </button>
            <button 
              className={`nav-item ${activeTab === 'students' ? 'active' : ''}`}
              onClick={() => setActiveTab('students')}
            >
              <span className="nav-icon"><IconStudents /></span>
              <span>Student Roster</span>
            </button>
            <button 
              className={`nav-item ${activeTab === 'courses' ? 'active' : ''}`}
              onClick={() => setActiveTab('courses')}
            >
              <span className="nav-icon"><IconCourses /></span>
              <span>Course Tracker</span>
            </button>
            <button 
              className={`nav-item ${activeTab === 'pulse' ? 'active' : ''}`}
              onClick={() => setActiveTab('pulse')}
            >
              <span className="nav-icon"><IconPulse /></span>
              <span>Pulse Board</span>
            </button>
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="user-info">
            <span className="user-name">Rohith</span>
            <span className="user-role">Lead Instructor</span>
          </div>
        </div>
      </aside>

      {/* --- MAIN CONTENT AREA --- */}
      <main className="main-content">
        {/* --- HEADER --- */}
        <header className="header">
          <div className="header-left">
            <h1 className="header-title">
              {activeTab === 'dashboard' && 'Welcome Back, Rohith'}
              {activeTab === 'students' && 'Student Database'}
              {activeTab === 'courses' && 'Curriculum & Progress'}
              {activeTab === 'pulse' && 'Classroom Live Pulse'}
            </h1>
            <span className="header-subtitle">
              {activeTab === 'dashboard' && 'Here is an overview of your academic pulses and roster diagnostics.'}
              {activeTab === 'students' && 'Review grades, performance flags, and student participation rates.'}
              {activeTab === 'courses' && 'Monitor syllabus coverage and student enrollment metrics.'}
              {activeTab === 'pulse' && 'Real-time student feedback, questions, and concept comprehension.'}
            </span>
          </div>

          <div className="header-right">
            {activeTab === 'students' && (
              <div className="search-bar">
                <IconSearch />
                <input 
                  type="text" 
                  className="search-input" 
                  placeholder="Search students..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            )}

            <button 
              className="action-btn" 
              onClick={handleToggleTheme} 
              title="Toggle Light/Dark Theme"
            >
              {theme === 'light' ? <IconMoon /> : <IconSun />}
            </button>

            <button 
              className="action-btn" 
              onClick={handleClearNotifications}
              title="Notifications"
            >
              <IconBell />
              {unreadNotifications > 0 && <span className="badge">{unreadNotifications}</span>}
            </button>
          </div>
        </header>

        {/* --- PANEL BODY --- */}
        <section className="panel-body">
          {/* Welcome Alert */}
          {showAlert && (
            <div className="alert-banner slide-up">
              <span className="alert-message">
                <span className="alert-bold">EduPulse Diagnostics:</span> Flagged students have been loaded from backend DB. We recommend reviewing the Student Roster and scheduling a Pulse Check.
              </span>
              <button 
                className="close-btn" 
                style={{ fontSize: '16px' }} 
                onClick={() => setShowAlert(false)}
              >
                &times;
              </button>
            </div>
          )}

          {/* =======================================
              1. DASHBOARD VIEW
              ======================================= */}
          {activeTab === 'dashboard' && (
            <div className="fade-in">
              {/* Stats Cards */}
              <div className="stats-grid">
                <div className="stats-card" style={{ '--card-color': 'var(--indigo)', '--card-bg-light': 'var(--indigo-light)' }}>
                  <div className="stats-content">
                    <span className="stats-label">Total Students</span>
                    <span className="stats-value">{totalStudents}</span>
                    <span className="stats-trend trend-up">
                      +12% <span style={{color: 'var(--text-muted)'}}>this term</span>
                    </span>
                  </div>
                  <div className="stats-icon-wrapper"><IconStudents /></div>
                </div>

                <div className="stats-card" style={{ '--card-color': 'var(--green)', '--card-bg-light': 'var(--green-light)' }}>
                  <div className="stats-content">
                    <span className="stats-label">Avg Attendance</span>
                    <span className="stats-value">{avgAttendance}%</span>
                    <span className="stats-trend trend-up">
                      +0.4% <span style={{color: 'var(--text-muted)'}}>stable</span>
                    </span>
                  </div>
                  <div className="stats-icon-wrapper">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                      <polyline points="22 4 12 14.01 9 11.01" />
                    </svg>
                  </div>
                </div>

                <div className="stats-card" style={{ '--card-color': 'var(--purple)', '--card-bg-light': 'var(--purple-light)' }}>
                  <div className="stats-content">
                    <span className="stats-label">Cohort Avg Score</span>
                    <span className="stats-value">{avgPercentage}%</span>
                    <span className="stats-trend trend-down">
                      -0.8% <span style={{color: 'var(--text-muted)'}}>vs last term</span>
                    </span>
                  </div>
                  <div className="stats-icon-wrapper">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="16" x2="12" y2="12" />
                      <line x1="12" y1="8" x2="12.01" y2="8" />
                    </svg>
                  </div>
                </div>

                <div className="stats-card" style={{ '--card-color': 'var(--orange)', '--card-bg-light': 'var(--orange-light)' }}>
                  <div className="stats-content">
                    <span className="stats-label">Active Courses</span>
                    <span className="stats-value">{courses.length}</span>
                    <span className="stats-trend trend-up">
                      100% <span style={{color: 'var(--text-muted)'}}>syllabus-active</span>
                    </span>
                  </div>
                  <div className="stats-icon-wrapper"><IconCourses /></div>
                </div>
              </div>

              {/* Main Dashboard Layout */}
              <div className="dashboard-grid">
                {/* Custom Interactive SVG Performance Chart */}
                <div className="dashboard-card">
                  <div className="card-header">
                    <h3 className="card-title">Cohort Performance Curve</h3>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Class progress over 6 months</span>
                  </div>
                  
                  <div className="chart-container">
                    <svg className="chart-svg" viewBox="0 0 500 220">
                      <defs>
                        <linearGradient id="chart-gradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--indigo)" stopOpacity="0.3"/>
                          <stop offset="100%" stopColor="var(--indigo)" stopOpacity="0.0"/>
                        </linearGradient>
                      </defs>
                      
                      {/* Grid Lines */}
                      <line x1="40" y1="20" x2="480" y2="20" className="chart-grid-line" />
                      <line x1="40" y1="70" x2="480" y2="70" className="chart-grid-line" />
                      <line x1="40" y1="120" x2="480" y2="120" className="chart-grid-line" />
                      <line x1="40" y1="170" x2="480" y2="170" className="chart-grid-line" />

                      {/* Area Under Curve */}
                      <path 
                        d="M 40 170 L 40 110 Q 120 70 200 130 T 360 50 Q 420 80 480 30 L 480 170 Z" 
                        className="chart-gradient-fill"
                      />

                      {/* Line Curve */}
                      <path 
                        d="M 40 110 Q 120 70 200 130 T 360 50 Q 420 80 480 30" 
                        className="chart-path"
                      />

                      {/* Data Dots & Hover points */}
                      <circle cx="40" cy="110" r="5" className="chart-dot" />
                      <circle cx="130" cy="85" r="5" className="chart-dot" />
                      <circle cx="210" cy="132" r="5" className="chart-dot" />
                      <circle cx="290" cy="90" r="5" className="chart-dot" />
                      <circle cx="370" cy="53" r="5" className="chart-dot" />
                      <circle cx="480" cy="30" r="5" className="chart-dot" />

                      {/* Y-Axis Labels */}
                      <text x="15" y="24" className="chart-label">100%</text>
                      <text x="15" y="74" className="chart-label">80%</text>
                      <text x="15" y="124" className="chart-label">60%</text>
                      <text x="15" y="174" className="chart-label">40%</text>

                      {/* X-Axis Labels */}
                      <text x="40" y="200" className="chart-label" textAnchor="middle">Jan</text>
                      <text x="130" y="200" className="chart-label" textAnchor="middle">Feb</text>
                      <text x="210" y="200" className="chart-label" textAnchor="middle">Mar</text>
                      <text x="290" y="200" className="chart-label" textAnchor="middle">Apr</text>
                      <text x="370" y="200" className="chart-label" textAnchor="middle">May</text>
                      <text x="480" y="200" className="chart-label" textAnchor="middle">Jun</text>
                    </svg>
                  </div>
                </div>

                {/* Live sentiment vote interactive card */}
                <div className="dashboard-card">
                  <div className="card-header">
                    <h3 className="card-title">Live Lecture Mood</h3>
                    <button className="card-action" onClick={() => setActiveTab('pulse')}>Full Board</button>
                  </div>

                  <div className="sentiment-container">
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                      Cast a simulated feedback vote to see real-time updates:
                    </p>

                    <div className="sentiment-breakdown">
                      <div 
                        className={`sentiment-option ${selectedSentiment === 'Excited' ? 'selected' : ''}`}
                        onClick={() => handleVoteSentiment('Excited')}
                        style={{ 
                          '--sentiment-color': 'var(--indigo)', 
                          '--sentiment-bg-light': 'var(--indigo-light)' 
                        }}
                      >
                        <span className="sentiment-emoji">🤩</span>
                        <span className="sentiment-name">Excited</span>
                        <span className="sentiment-votes">{sentimentVotes.Excited} votes</span>
                      </div>

                      <div 
                        className={`sentiment-option ${selectedSentiment === 'Focused' ? 'selected' : ''}`}
                        onClick={() => handleVoteSentiment('Focused')}
                        style={{ 
                          '--sentiment-color': 'var(--green)', 
                          '--sentiment-bg-light': 'var(--green-light)' 
                        }}
                      >
                        <span className="sentiment-emoji">🧠</span>
                        <span className="sentiment-name">Focused</span>
                        <span className="sentiment-votes">{sentimentVotes.Focused} votes</span>
                      </div>

                      <div 
                        className={`sentiment-option ${selectedSentiment === 'Confused' ? 'selected' : ''}`}
                        onClick={() => handleVoteSentiment('Confused')}
                        style={{ 
                          '--sentiment-color': 'var(--orange)', 
                          '--sentiment-bg-light': 'var(--orange-light)' 
                        }}
                      >
                        <span className="sentiment-emoji">😕</span>
                        <span className="sentiment-name">Confused</span>
                        <span className="sentiment-votes">{sentimentVotes.Confused} votes</span>
                      </div>

                      <div 
                        className={`sentiment-option ${selectedSentiment === 'Bored' ? 'selected' : ''}`}
                        onClick={() => handleVoteSentiment('Bored')}
                        style={{ 
                          '--sentiment-color': 'var(--rose)', 
                          '--sentiment-bg-light': 'var(--rose-light)' 
                        }}
                      >
                        <span className="sentiment-emoji">🥱</span>
                        <span className="sentiment-name">Bored</span>
                        <span className="sentiment-votes">{sentimentVotes.Bored} votes</span>
                      </div>
                    </div>

                    <div className="sentiment-bar-chart">
                      <div className="bar-wrapper">
                        <div className="bar-label-info">
                          <span>Focused ({sentimentPercentages.Focused}%)</span>
                          <span>{sentimentVotes.Focused}</span>
                        </div>
                        <div className="bar-track">
                          <div className="bar-fill" style={{ width: `${sentimentPercentages.Focused}%`, backgroundColor: 'var(--green)' }}></div>
                        </div>
                      </div>

                      <div className="bar-wrapper">
                        <div className="bar-label-info">
                          <span>Excited ({sentimentPercentages.Excited}%)</span>
                          <span>{sentimentVotes.Excited}</span>
                        </div>
                        <div className="bar-track">
                          <div className="bar-fill" style={{ width: `${sentimentPercentages.Excited}%`, backgroundColor: 'var(--indigo)' }}></div>
                        </div>
                      </div>

                      <div className="bar-wrapper">
                        <div className="bar-label-info">
                          <span>Confused ({sentimentPercentages.Confused}%)</span>
                          <span>{sentimentVotes.Confused}</span>
                        </div>
                        <div className="bar-track">
                          <div className="bar-fill" style={{ width: `${sentimentPercentages.Confused}%`, backgroundColor: 'var(--orange)' }}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Lower Section (Schedule) */}
              <div className="dashboard-card" style={{ maxWidth: '100%' }}>
                <div className="card-header">
                  <h3 className="card-title">Today's Class Schedule</h3>
                  <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Monday Schedule</span>
                </div>
                <div className="schedule-list">
                  <div className="schedule-item" style={{ '--accent-color': 'var(--indigo)', '--accent-bg-light': 'var(--indigo-light)' }}>
                    <span className="schedule-time">09:00 - 10:30 AM</span>
                    <div className="schedule-details">
                      <span className="schedule-subject">Advanced Calculus</span>
                      <span className="schedule-instructor">Classroom B-204 &bull; Dr. Sarah Jenkins</span>
                    </div>
                  </div>

                  <div className="schedule-item" style={{ '--accent-color': 'var(--purple)', '--accent-bg-light': 'var(--purple-light)' }}>
                    <span className="schedule-time">11:00 - 12:30 PM</span>
                    <div className="schedule-details">
                      <span className="schedule-subject">Quantum Mechanics Introduction</span>
                      <span className="schedule-instructor">Lecture Hall 4 &bull; Prof. Richard Feynman</span>
                    </div>
                  </div>

                  <div className="schedule-item" style={{ '--accent-color': 'var(--orange)', '--accent-bg-light': 'var(--orange-light)' }}>
                    <span className="schedule-time">02:00 - 03:30 PM</span>
                    <div className="schedule-details">
                      <span className="schedule-subject">English Literature Lecture</span>
                      <span className="schedule-instructor">Creative Writing Hall &bull; Elena Rostova</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =======================================
              2. STUDENT ROSTER VIEW
              ======================================= */}
          {activeTab === 'students' && (
            <div className="fade-in">
              <div className="controls-row">
                <div className="filters-group">
                  {/* Class Filter */}
                  <select 
                    className="filter-select"
                    value={classFilter}
                    onChange={(e) => setClassFilter(e.target.value)}
                  >
                    <option value="All">All Grades</option>
                    <option value="Grade 10">Grade 10</option>
                    <option value="Grade 11">Grade 11</option>
                    <option value="Grade 12">Grade 12</option>
                  </select>

                  {/* Status Filter */}
                  <select 
                    className="filter-select"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="All">All Standings</option>
                    <option value="Excellent">Excellent (&gt;90%)</option>
                    <option value="Average">Average (70% - 90%)</option>
                    <option value="AtRisk">At Risk (&lt;70%)</option>
                  </select>
                </div>

                <button 
                  className="primary-btn"
                  onClick={() => setShowAddStudentModal(true)}
                >
                  <IconPlus /> Add Student
                </button>
              </div>

              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Class</th>
                      <th>Attendance</th>
                      <th>Performance</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.length > 0 ? (
                      filteredStudents.map(student => (
                        <tr key={student.id}>
                          <td>
                            <div className="student-info-cell">
                              <div className="student-avatar" style={{ 
                                background: 'linear-gradient(135deg, var(--indigo-light), var(--purple-light))', 
                                display: 'flex', 
                                alignItems: 'center', 
                                justifyContent: 'center',
                                fontWeight: '700',
                                color: 'var(--indigo)',
                                fontSize: '13px'
                              }}>
                                {student.name.split(' ').map(n=>n[0]).join('')}
                              </div>
                              <div>
                                <div className="student-name-bold">{student.name}</div>
                                <div className="student-email">{student.email}</div>
                              </div>
                            </div>
                          </td>
                          <td>{student.class}</td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <span>{student.attendance}%</span>
                              <span style={{ fontSize: '11px', color: student.attendance >= 90 ? 'var(--green)' : student.attendance >= 80 ? 'var(--orange)' : 'var(--rose)' }}>
                                {student.attendance >= 90 ? '●' : student.attendance >= 80 ? '▲' : '▼'}
                              </span>
                            </div>
                          </td>
                          <td>
                            <div className="progress-container">
                              <div className="progress-track">
                                <div 
                                  className="progress-bar" 
                                  style={{ 
                                    width: `${student.percentage}%`, 
                                    backgroundColor: student.status === 'excellent' ? 'var(--green)' : student.status === 'average' ? 'var(--orange)' : 'var(--rose)'
                                  }}
                                ></div>
                              </div>
                              <span className="progress-label">{student.grade}</span>
                            </div>
                          </td>
                          <td>
                            <span className={`status-badge status-${student.status}`}>
                              {student.status.toUpperCase()}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <button 
                              className="table-action-btn"
                              onClick={() => handleDeleteStudent(student.id)}
                              title="Delete Student"
                            >
                              <IconTrash />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted)' }}>
                          No students matched your search criteria.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =======================================
              3. COURSE TRACKER VIEW
              ======================================= */}
          {activeTab === 'courses' && (
            <div className="fade-in">
              <div className="courses-grid">
                {courses.map(course => {
                  const completedChaps = course.syllabus.filter(c => c.completed).length
                  const syllabusProgress = Math.round((completedChaps / course.syllabus.length) * 100)

                  return (
                    <div className="course-card" key={course.id}>
                      <div>
                        <div className="course-category">{course.category}</div>
                        <h3 className="course-title">{course.title}</h3>
                        
                        <div className="course-stats">
                          <span>👤 {course.enrolled} Enrolled</span>
                          <span>📚 {course.syllabus.length} Chapters</span>
                        </div>

                        {/* Interactive Chapter Checker */}
                        <div className="course-syllabus">
                          <span className="syllabus-title">Syllabus Completion ({syllabusProgress}%)</span>
                          
                          <div className="bar-track" style={{ marginBottom: '12px' }}>
                            <div className="bar-fill" style={{ width: `${syllabusProgress}%`, backgroundColor: 'var(--indigo)' }}></div>
                          </div>

                          {course.syllabus.map(chapter => (
                            <div 
                              className="syllabus-item" 
                              key={chapter.id}
                              onClick={() => handleToggleSyllabus(course.id, chapter.id)}
                            >
                              <div className={`syllabus-checkbox ${chapter.completed ? 'checked' : ''}`}>
                                {chapter.completed && <IconCheck />}
                              </div>
                              <span className={`syllabus-text ${chapter.completed ? 'checked' : ''}`}>
                                {chapter.name}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="course-footer">
                        <div className="instructor-brief">
                          <img className="instructor-avatar" src={course.instructorAvatar} alt={course.instructor} />
                          <span className="instructor-name">{course.instructor}</span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* =======================================
              4. LIVE PULSE / Q&A VIEW
              ======================================= */}
          {activeTab === 'pulse' && (
            <div className="fade-in qa-board">
              <div className="dashboard-grid">
                {/* Interactive Ask Form */}
                <div className="ask-form">
                  <h3 className="card-title">Broadcast a Classroom Question</h3>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                    Have a concept check or general question for the course? Post it to the board for immediate polling.
                  </p>
                  <form onSubmit={handleAddQuestion}>
                    <textarea 
                      className="ask-textarea" 
                      placeholder="Type your question or announcement here..."
                      value={newQuestionText}
                      onChange={(e) => setNewQuestionText(e.target.value)}
                    ></textarea>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
                      <button type="submit" className="primary-btn">Submit Question</button>
                    </div>
                  </form>
                </div>

                {/* Real-time stats */}
                <div className="dashboard-card">
                  <div className="card-header">
                    <h3 className="card-title">Lecture Diagnostics</h3>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                      <span>Simulated Live Students:</span>
                      <strong style={{color: 'var(--green)'}}>118 Online</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                      <span>Avg Comprehension Index:</span>
                      <strong style={{color: 'var(--indigo)'}}>86%</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                      <span>Resolved Questions Today:</span>
                      <strong>6 / 8</strong>
                    </div>
                    <hr style={{ borderColor: 'var(--border-color)' }} />
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      Pulse Board updates instantly upon user vote cast or question submission.
                    </span>
                  </div>
                </div>
              </div>

              {/* Questions Feed */}
              <div className="questions-list">
                <h3 className="card-title" style={{ paddingLeft: '4px' }}>Active Question Feed</h3>
                {questions.map(q => (
                  <div className="question-card" key={q.id}>
                    <div className="vote-widget">
                      <button 
                        className={`vote-btn ${q.voted ? 'voted' : ''}`}
                        onClick={() => handleUpvoteQuestion(q.id)}
                        title="Upvote"
                      >
                        <IconChevronUp />
                      </button>
                      <span className="vote-count">{q.votes}</span>
                    </div>

                    <div className="question-content">
                      <div className="question-text">{q.text}</div>
                      <div className="question-meta">
                        <img 
                          src={q.avatar} 
                          alt={q.user} 
                          style={{ width: '18px', height: '18px', borderRadius: '50%' }}
                        />
                        <span>{q.user}</span>
                        <span>&bull;</span>
                        <span>{q.timestamp}</span>
                      </div>

                      {q.answer && (
                        <div className="answer-bubble">
                          <div className="answer-header">Rohith's Response</div>
                          {q.answer}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </main>

      {/* --- ADD STUDENT MODAL --- */}
      {showAddStudentModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">Add New Student</h3>
              <button className="close-btn" onClick={() => setShowAddStudentModal(false)}>&times;</button>
            </div>
            
            <form onSubmit={handleAddStudent}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input 
                  type="text" 
                  className="form-input" 
                  required
                  placeholder="e.g. Liam Sterling"
                  value={newStudentData.name}
                  onChange={(e) => setNewStudentData({ ...newStudentData, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input 
                  type="email" 
                  className="form-input" 
                  required
                  placeholder="e.g. liam@edupulse.edu"
                  value={newStudentData.email}
                  onChange={(e) => setNewStudentData({ ...newStudentData, email: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Class Level</label>
                <select 
                  className="filter-select"
                  style={{ width: '100%' }}
                  value={newStudentData.class}
                  onChange={(e) => setNewStudentData({ ...newStudentData, class: e.target.value })}
                >
                  <option value="Grade 10">Grade 10</option>
                  <option value="Grade 11">Grade 11</option>
                  <option value="Grade 12">Grade 12</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Overall Grade (%)</label>
                  <input 
                    type="number" 
                    min="0" 
                    max="100" 
                    step="0.1"
                    className="form-input" 
                    required
                    placeholder="e.g. 88.5"
                    value={newStudentData.percentage}
                    onChange={(e) => setNewStudentData({ ...newStudentData, percentage: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Attendance (%)</label>
                  <input 
                    type="number" 
                    min="0" 
                    max="100" 
                    step="0.1"
                    className="form-input" 
                    required
                    placeholder="e.g. 95.0"
                    value={newStudentData.attendance}
                    onChange={(e) => setNewStudentData({ ...newStudentData, attendance: e.target.value })}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="secondary-btn" onClick={() => setShowAddStudentModal(false)}>Cancel</button>
                <button type="submit" className="primary-btn">Save Student</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
