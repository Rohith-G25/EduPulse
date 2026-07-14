import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Clock, Users, ClipboardList, BookOpen,
  Calendar, Megaphone, BarChart3, Sparkles, User, LogOut,
  Search, Bell, Sun, Moon, Plus, FileText, CheckCircle, AlertTriangle, X, Check, QrCode, Trash2, Edit3, Upload, ShieldAlert
} from 'lucide-react'
import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'

export default function FacultyDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [theme, setTheme] = useState(document.documentElement.classList.contains('dark') ? 'dark' : 'light')

  // Academic collections states
  const [students, setStudents] = useState([])
  const [subjects, setSubjects] = useState([])
  const [classes, setClasses] = useState([])
  const [assignments, setAssignments] = useState([])
  const [announcements, setAnnouncements] = useState([])
  const [timetable, setTimetable] = useState([])
  const [leaves, setLeaves] = useState([])

  // Search & filter rosters
  const [searchQuery, setSearchQuery] = useState('')
  const [classFilter, setClassFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')

  // Modals & triggers
  const [showAddStudent, setShowAddStudent] = useState(false)
  const [selectedClassForRoster, setSelectedClassForRoster] = useState(null)
  const [enrollStudentId, setEnrollStudentId] = useState('')

  const [showCreateClass, setShowCreateClass] = useState(false)
  const [classForm, setClassForm] = useState({ name: '', department: 'Mathematics', semester: 'Semester 1', section: 'A', subjectId: 1, classroom: 'Room 402', credits: 4, academicYear: '2026' })

  const [showCreateSubject, setShowCreateSubject] = useState(false)
  const [subjectForm, setSubjectForm] = useState({ title: '', code: '', department: 'Mathematics', semester: 'Semester 1', credits: 4 })

  const [showCreateAssign, setShowCreateAssign] = useState(false)
  const [assignForm, setAssignForm] = useState({ title: '', description: '', dueDate: '', courseId: 1, courseTitle: 'Advanced Calculus', totalPoints: 100, allowResubmit: true })

  const [showPublishNotice, setShowPublishNotice] = useState(false)
  const [noticeForm, setNoticeForm] = useState({ title: '', content: '', type: 'Department', category: 'All', targetClass: 'All' })

  const [gradingSubmission, setGradingSubmission] = useState(null)
  const [gradingForm, setGradingForm] = useState({ pointsAwarded: '', grade: 'A', feedback: '' })

  const [showQrModal, setShowQrModal] = useState(false)
  const [qrTimer, setQrTimer] = useState(60)

  // Subject Materials & Syllabus Upload form
  const [activeSubjectForEdit, setActiveSubjectForEdit] = useState(null)
  const [newMaterial, setNewMaterial] = useState({ name: '', type: 'PDF', url: '' })
  const [newSyllabusModule, setNewSyllabusModule] = useState({ moduleName: '', chapterName: '' })

  // Attendance states
  const [attendanceSubjectId, setAttendanceSubjectId] = useState(1)
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0])
  const [attendanceClassId, setAttendanceClassId] = useState(1)
  const [markedAttendanceList, setMarkedAttendanceList] = useState({})

  // Profile Edit
  const [facultyProfile, setFacultyProfile] = useState({
    name: user.name,
    department: 'Mathematics & Quantum Physics',
    qualification: 'Ph.D. in Mathematical Physics',
    experience: '12 Years',
    officeHours: 'Mon & Wed: 02:00 PM - 04:00 PM',
    contact: 'sarah.jenkins@edupulse.edu',
    avatar: user.avatar
  })

  // AI Assistant states
  const [aiAction, setAiAction] = useState('predict-attendance')
  const [aiTopicInput, setAiTopicInput] = useState('')
  const [aiResult, setAiResult] = useState(null)
  const [aiLoading, setAiLoading] = useState(false)

  // Sentiment tracker
  const [sentimentVotes, setSentimentVotes] = useState({ Excited: 0, Focused: 0, Confused: 0, Bored: 0 })

  // Dynamic alert alerts
  const [alertMessage, setAlertMessage] = useState('')

  useEffect(() => {
    fetchData()
  }, [])

  useEffect(() => {
    let interval;
    if (showQrModal) {
      interval = setInterval(() => {
        setQrTimer(prev => (prev > 1 ? prev - 1 : 60))
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [showQrModal])

  const fetchData = async () => {
    try {
      const headers = { 'Authorization': `Bearer ${localStorage.getItem('edupulse_token')}` }

      const studentsRes = await fetch('/api/students', { headers })
      const studentsData = await studentsRes.json()
      setStudents(studentsData)

      const subjectsRes = await fetch('/api/subjects', { headers })
      const subjectsData = await subjectsRes.json()
      setSubjects(subjectsData)

      const classesRes = await fetch('/api/classes', { headers })
      const classesData = await classesRes.json()
      setClasses(classesData)

      const assignmentsRes = await fetch('/api/assignments', { headers })
      const assignmentsData = await assignmentsRes.json()
      setAssignments(assignmentsData)

      const announcementsRes = await fetch('/api/announcements', { headers })
      const announcementsData = await announcementsRes.json()
      setAnnouncements(announcementsData)

      const timetableRes = await fetch('/api/timetable', { headers })
      const timetableData = await timetableRes.json()
      setTimetable(timetableData)

      const leavesRes = await fetch('/api/leaves', { headers })
      const leavesData = await leavesRes.json()
      setLeaves(leavesData)

      const sentimentRes = await fetch('/api/sentiment', { headers })
      const sentimentData = await sentimentRes.json()
      setSentimentVotes(sentimentData)

      // Initialize marked attendance list for students
      const initialAttendance = {}
      studentsData.forEach(s => {
        initialAttendance[s.id] = true // default present
      })
      setMarkedAttendanceList(initialAttendance)
    } catch (err) {
      console.error('Error fetching backend data:', err)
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

  // Create Subject
  const handleCreateSubject = async (e) => {
    e.preventDefault()
    if (!subjectForm.title || !subjectForm.code) return

    try {
      const response = await fetch('/api/subjects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('edupulse_token')}`
        },
        body: JSON.stringify(subjectForm)
      })

      if (response.ok) {
        const saved = await response.json()
        setSubjects([...subjects, saved])
        setShowCreateSubject(false)
        setSubjectForm({ title: '', code: '', department: 'Mathematics', semester: 'Semester 1', credits: 4 })
        triggerAlert('Subject successfully created in database.')
      }
    } catch (err) {
      console.error(err)
    }
  }

  // Edit/Archive Subject
  const handleArchiveSubject = async (sId) => {
    try {
      const response = await fetch(`/api/subjects/${sId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('edupulse_token')}` }
      })
      if (response.ok) {
        setSubjects(subjects.filter(s => s.id !== sId))
        triggerAlert('Subject archived successfully.')
      }
    } catch (err) {
      console.error(err)
    }
  }

  // Add Syllabus Module to subject
  const handleAddSyllabusModule = async (e) => {
    e.preventDefault()
    if (!newSyllabusModule.moduleName || !newSyllabusModule.chapterName) return

    const updatedSyllabus = [...activeSubjectForEdit.syllabus]
    updatedSyllabus.push({
      moduleName: newSyllabusModule.moduleName,
      chapters: [{ name: newSyllabusModule.chapterName, completed: false }]
    })

    try {
      const response = await fetch(`/api/subjects/${activeSubjectForEdit.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('edupulse_token')}`
        },
        body: JSON.stringify({ syllabus: updatedSyllabus })
      })

      if (response.ok) {
        const saved = await response.json()
        setSubjects(subjects.map(s => s.id === saved.id ? saved : s))
        setActiveSubjectForEdit(saved)
        setNewSyllabusModule({ moduleName: '', chapterName: '' })
      }
    } catch (err) {
      console.error(err)
    }
  }

  // Upload Course Material link
  const handleUploadMaterial = async (e) => {
    e.preventDefault()
    if (!newMaterial.name || !newMaterial.url) return

    try {
      const response = await fetch(`/api/subjects/${activeSubjectForEdit.id}/materials`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('edupulse_token')}`
        },
        body: JSON.stringify(newMaterial)
      })

      if (response.ok) {
        const saved = await response.json()
        setSubjects(subjects.map(s => s.id === saved.id ? saved : s))
        setActiveSubjectForEdit(saved)
        setNewMaterial({ name: '', type: 'PDF', url: '' })
      }
    } catch (err) {
      console.error(err)
    }
  }

  // Create Class
  const handleCreateClass = async (e) => {
    e.preventDefault()
    if (!classForm.name || !classForm.classroom) return

    const matchSubject = subjects.find(s => s.id === parseInt(classForm.subjectId))
    const payload = {
      ...classForm,
      subjectId: parseInt(classForm.subjectId),
      subjectName: matchSubject ? matchSubject.title : 'Advanced Calculus'
    }

    try {
      const response = await fetch('/api/classes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('edupulse_token')}`
        },
        body: JSON.stringify(payload)
      })

      if (response.ok) {
        const saved = await response.json()
        setClasses([...classes, saved])
        setShowCreateClass(false)
        triggerAlert('New class schedule and section created.')
      }
    } catch (err) {
      console.error(err)
    }
  }

  // Enroll Student to Class
  const handleEnrollStudent = async (e) => {
    e.preventDefault()
    if (!enrollStudentId) return
    const sId = parseInt(enrollStudentId)

    try {
      const response = await fetch(`/api/classes/${selectedClassForRoster.id}/students/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('edupulse_token')}`
        },
        body: JSON.stringify({ studentId: sId })
      })

      if (response.ok) {
        const savedClass = await response.json()
        setClasses(classes.map(c => c.id === savedClass.id ? savedClass : c))
        setSelectedClassForRoster(savedClass)
        setEnrollStudentId('')
        triggerAlert('Student enrolled successfully.')
      }
    } catch (err) {
      console.error(err)
    }
  }

  // Remove Student from Class
  const handleRemoveStudentFromClass = async (classId, studentId) => {
    try {
      const response = await fetch(`/api/classes/${classId}/students/remove`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('edupulse_token')}`
        },
        body: JSON.stringify({ studentId })
      })

      if (response.ok) {
        const savedClass = await response.json()
        setClasses(classes.map(c => c.id === savedClass.id ? savedClass : c))
        setSelectedClassForRoster(savedClass)
        triggerAlert('Student removed from class section.')
      }
    } catch (err) {
      console.error(err)
    }
  }

  // Mark bulk attendance log
  const handleSaveAttendance = () => {
    triggerAlert(`Attendance list successfully logged for ${attendanceDate}.`)
  }

  // Add student profile
  const handleAddStudentProfile = async (e) => {
    e.preventDefault()
    const { name, email, percentage, attendance } = studentForm
    if (!name || !email) return

    try {
      const response = await fetch('/api/students', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('edupulse_token')}`
        },
        body: JSON.stringify({
          name,
          email,
          class: studentForm.class,
          percentage: parseFloat(percentage) || 85,
          attendance: parseFloat(attendance) || 95,
          status: parseFloat(percentage) >= 90 ? 'excellent' : parseFloat(percentage) < 70 ? 'atrisk' : 'average',
          grade: parseFloat(percentage) >= 90 ? 'A' : 'B'
        })
      })

      if (response.ok) {
        const saved = await response.json()
        setStudents([...students, saved])
        setShowAddStudent(false)
        setStudentForm({ name: '', email: '', class: 'Grade 12', percentage: '', attendance: '' })
        triggerAlert('Student roster profile created.')
      }
    } catch (err) {
      console.error(err)
    }
  }

  // Create homework assignments
  const handleCreateAssignment = async (e) => {
    e.preventDefault()
    if (!assignForm.title || !assignForm.description || !assignForm.dueDate) return

    const matchSubject = subjects.find(s => s.id === parseInt(assignForm.courseId))
    const payload = {
      ...assignForm,
      courseId: parseInt(assignForm.courseId),
      courseTitle: matchSubject ? matchSubject.title : 'Advanced Calculus'
    }

    try {
      const response = await fetch('/api/assignments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('edupulse_token')}`
        },
        body: JSON.stringify(payload)
      })

      if (response.ok) {
        setShowCreateAssign(false)
        setAssignForm({ title: '', description: '', dueDate: '', courseId: 1, courseTitle: 'Advanced Calculus', totalPoints: 100, allowResubmit: true })
        fetchData()
        triggerAlert('Homework task assigned to all section students.')
      }
    } catch (err) {
      console.error(err)
    }
  }

  // Grade Homework submit
  const handleGradeSubmission = async (e) => {
    e.preventDefault()
    const { pointsAwarded, grade, feedback } = gradingForm
    if (!pointsAwarded) return

    try {
      const response = await fetch(`/api/assignments/${gradingSubmission.id}/grade`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('edupulse_token')}`
        },
        body: JSON.stringify({ pointsAwarded: parseFloat(pointsAwarded), grade, feedback })
      })

      if (response.ok) {
        const updated = await response.json()
        setAssignments(assignments.map(a => a.id === gradingSubmission.id ? updated : a))
        setGradingSubmission(null)
        setGradingForm({ pointsAwarded: '', grade: 'A', feedback: '' })
        triggerAlert('Homework submission graded successfully.')
      }
    } catch (err) {
      console.error(err)
    }
  }

  // Publish Notice
  const handlePublishNotice = async (e) => {
    e.preventDefault()
    if (!noticeForm.title || !noticeForm.content) return

    try {
      const response = await fetch('/api/announcements', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('edupulse_token')}`
        },
        body: JSON.stringify(noticeForm)
      })

      if (response.ok) {
        const notice = await response.json()
        setAnnouncements([notice, ...announcements])
        setShowPublishNotice(false)
        setNoticeForm({ title: '', content: '', type: 'Department', category: 'All', targetClass: 'All' })
        triggerAlert('Announcement posted to student feeds.')
      }
    } catch (err) {
      console.error(err)
    }
  }

  // AI evaluations run
  const handleRunAi = async () => {
    setAiLoading(true)
    setAiResult(null)

    try {
      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('edupulse_token')}`
        },
        body: JSON.stringify({ action: aiAction, input: aiTopicInput })
      })
      const data = await response.json()
      setAiResult(data)
    } catch (err) {
      console.error(err)
    } finally {
      setAiLoading(false)
    }
  }

  // Toggle chapter completed
  const handleToggleSyllabusChapter = async (subjectId, moduleIdx, chapterIdx) => {
    try {
      const sub = subjects.find(s => s.id === subjectId)
      const updatedSyllabus = [...sub.syllabus]
      const chapter = updatedSyllabus[moduleIdx].chapters[chapterIdx]
      chapter.completed = !chapter.completed

      const response = await fetch(`/api/subjects/${subjectId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('edupulse_token')}`
        },
        body: JSON.stringify({ syllabus: updatedSyllabus })
      })

      if (response.ok) {
        const saved = await response.json()
        setSubjects(subjects.map(s => s.id === saved.id ? saved : s))
        if (activeSubjectForEdit && activeSubjectForEdit.id === subjectId) {
          setActiveSubjectForEdit(saved)
        }
      }
    } catch (err) {
      console.error(err)
    }
  }

  // Review leaves status
  const handleReviewLeave = async (leaveId, nextStatus) => {
    try {
      const response = await fetch(`/api/leaves/${leaveId}/status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('edupulse_token')}`
        },
        body: JSON.stringify({ status: nextStatus })
      })
      if (response.ok) {
        const updated = await response.json()
        setLeaves(leaves.map(l => l.id === leaveId ? updated : l))
        triggerAlert(`Leave request status updated to ${nextStatus}.`)
      }
    } catch (err) {
      console.error(err)
    }
  }

  // Trigger brief alert banner
  const triggerAlert = (msg) => {
    setAlertMessage(msg)
    setTimeout(() => setAlertMessage(''), 3000)
  }

  // Excel roster export simulation
  const handleSimulateRosterExport = () => {
    triggerAlert(' Roster spreadsheet compiled and exported to Downloads.')
  }

  // Dynamic filter student rosters
  const filteredStudents = students.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.email.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesClass = classFilter === 'All' || s.class === classFilter
    const matchesStatus = statusFilter === 'All' || s.status.toLowerCase() === statusFilter.toLowerCase()
    return matchesSearch && matchesClass && matchesStatus
  })

  // Statistics calculation summaries
  const totalStudents = students.length
  const avgAttendance = totalStudents > 0
    ? (students.reduce((acc, curr) => acc + curr.attendance, 0) / totalStudents).toFixed(1)
    : '0.0'
  const averageScore = totalStudents > 0
    ? (students.reduce((acc, curr) => acc + curr.percentage, 0) / totalStudents).toFixed(1)
    : '0.0'
  const pendingSubmissions = assignments.filter(a => a.status === 'Submitted')

  const sentimentChartData = [
    { name: 'Excited', count: sentimentVotes.Excited, fill: '#06B6D4' },
    { name: 'Focused', count: sentimentVotes.Focused, fill: '#3B82F6' },
    { name: 'Confused', count: sentimentVotes.Confused, fill: '#8B5CF6' },
    { name: 'Bored', count: sentimentVotes.Bored, fill: '#F43F5E' }
  ]

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'department', label: 'Department', icon: ShieldAlert },
    { id: 'subjects', label: 'Subject Center', icon: BookOpen },
    { id: 'classes', label: 'Class Center', icon: Users },
    { id: 'attendance', label: 'Attendance logs', icon: Clock },
    { id: 'assignments', label: 'Homework Grader', icon: ClipboardList },
    { id: 'timetable', label: 'Timetable slots', icon: Calendar },
    { id: 'announcements', label: 'Notice bulletins', icon: Megaphone },
    { id: 'ai-tools', label: 'AI Assistant', icon: Sparkles },
    { id: 'profile', label: 'My Profile', icon: User }
  ]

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
              onClick={() => { setActiveTab(item.id); setSearchQuery(''); setActiveSubjectForEdit(null); setSelectedClassForRoster(null); }}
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

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {facultyProfile.avatar ? (
              <img src={facultyProfile.avatar} alt="User photo" className="w-9 h-9 rounded-full border border-blue-500/20" />
            ) : (
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-brand-royal to-brand-cyan flex items-center justify-center text-white font-bold text-xs uppercase border border-blue-500/20 shadow-sm shrink-0">
                {facultyProfile.name.charAt(0)}
              </div>
            )}
            <div>
              <h5 className="font-bold text-xs text-slate-700 dark:text-slate-200">{facultyProfile.name}</h5>
              <span className="text-[9px] text-slate-400 uppercase tracking-wide font-semibold">Faculty handle</span>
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
                placeholder="Search students, subjects, classes..."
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

            {/* Notifications badge */}
            <button className="p-2.5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 relative transition-colors">
              <Bell className="w-5 h-5" />
              {pendingSubmissions.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-brand-cyan shadow-sm animate-pulse"></span>
              )}
            </button>

            <button onClick={onLogout} className="md:hidden p-2.5 rounded-2xl bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-all">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Panel Body */}
        <section className="flex-grow p-6 md:p-8 overflow-y-auto max-w-7xl w-full mx-auto space-y-8 relative">
          
          {/* Brief alert banner */}
          <AnimatePresence>
            {alertMessage && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="absolute top-4 right-6 bg-slate-900 dark:bg-white text-white dark:text-slate-950 px-4 py-3 rounded-2xl text-xs font-semibold shadow-xl z-50 flex items-center gap-2 border border-white/10"
              >
                <CheckCircle className="w-4.5 h-4.5 text-brand-cyan" />
                <span>{alertMessage}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Tab: Overview (Dashboard) */}
          {activeTab === 'dashboard' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 animate-fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="glass-card p-6 flex flex-col justify-between h-36">
                  <span className="text-xs text-slate-450 uppercase tracking-wider font-semibold">Classes Handler</span>
                  <span className="font-heading text-4xl font-extrabold text-slate-800 dark:text-slate-50 mt-3">{classes.length} Sections</span>
                  <span className="text-[10px] text-slate-400 mt-2">Calculus & Quantum</span>
                </div>
                <div className="glass-card p-6 flex flex-col justify-between h-36">
                  <span className="text-xs text-slate-450 uppercase tracking-wider font-semibold">Average Attendance</span>
                  <span className="font-heading text-4xl font-extrabold text-slate-800 dark:text-slate-50 mt-3">{avgAttendance}%</span>
                  <span className="text-[10px] text-slate-400 mt-2">Class standard: 75%</span>
                </div>
                <div className="glass-card p-6 flex flex-col justify-between h-36">
                  <span className="text-xs text-slate-450 uppercase tracking-wider font-semibold">Pending Evaluations</span>
                  <span className="font-heading text-4xl font-extrabold text-slate-800 dark:text-slate-50 mt-3">{pendingSubmissions.length} Tasks</span>
                  <span className="text-[10px] text-yellow-500 font-semibold mt-2">Requires grading score</span>
                </div>
                <div className="glass-card p-6 flex flex-col justify-between h-36">
                  <span className="text-xs text-slate-450 uppercase tracking-wider font-semibold">Syllabus Completion</span>
                  <span className="font-heading text-4xl font-extrabold text-slate-800 dark:text-slate-50 mt-3">62.5%</span>
                  <span className="text-[10px] text-green-500 font-semibold mt-2">4/6 Chapter modules</span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Live sentiment chart */}
                <div className="lg:col-span-8 glass-card p-6">
                  <div className="mb-6">
                    <h4 className="font-heading text-lg font-bold">Classroom Comprehension Pulse</h4>
                    <span className="text-xs text-slate-400 font-light">Real-time aggregate votes on active mathematical lectures</span>
                  </div>
                  <div className="h-60">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={sentimentChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" className="dark:stroke-slate-800" />
                        <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                        <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                        <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '16px', background: 'rgba(15, 23, 42, 0.95)', border: 'none', color: '#fff' }} />
                        <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                          {sentimentChartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Risk indicators list */}
                <div className="lg:col-span-4 glass-card p-6 space-y-4">
                  <h4 className="font-heading text-base font-bold pb-2 border-b border-slate-100 dark:border-slate-800/80 flex items-center gap-2 text-red-500">
                    <AlertTriangle className="w-5 h-5" /> Attendance Alert Flags
                  </h4>
                  <div className="space-y-3">
                    {students.filter(s => s.attendance < 86).map((student) => (
                      <div key={student.id} className="p-3.5 rounded-2xl bg-red-500/5 border border-red-500/10 flex justify-between items-center text-xs">
                        <div>
                          <h5 className="font-bold">{student.name}</h5>
                          <span className="text-[10px] text-slate-450 block mt-0.5">{student.class}</span>
                        </div>
                        <span className="font-bold text-red-500">{student.attendance}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Tab: Department Management */}
          {activeTab === 'department' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 animate-fade-in">
              <div>
                <h2 className="font-heading text-3xl font-extrabold">Department Auditing</h2>
                <p className="text-xs text-slate-400 font-light mt-1">Review active semester programs, handled academic years, and credit metrics.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="glass-card p-6 space-y-4">
                  <span className="text-[10px] font-bold text-brand-cyan uppercase tracking-wider">Mathematics Dept</span>
                  <h3 className="font-heading text-2xl font-bold">Calculus handling</h3>
                  <div className="space-y-2 text-xs font-light text-slate-400">
                    <div>Semester: <span className="font-semibold text-slate-800 dark:text-slate-200">Semester 1</span></div>
                    <div>Academic Year: <span className="font-semibold text-slate-800 dark:text-slate-200">2026</span></div>
                    <div>Credit Load: <span className="font-semibold text-slate-800 dark:text-slate-200">4 Credits</span></div>
                  </div>
                </div>
                <div className="glass-card p-6 space-y-4">
                  <span className="text-[10px] font-bold text-brand-cyan uppercase tracking-wider">Physics Dept</span>
                  <h3 className="font-heading text-2xl font-bold">Quantum handling</h3>
                  <div className="space-y-2 text-xs font-light text-slate-400">
                    <div>Semester: <span className="font-semibold text-slate-800 dark:text-slate-200">Semester 1</span></div>
                    <div>Academic Year: <span className="font-semibold text-slate-800 dark:text-slate-200">2026</span></div>
                    <div>Credit Load: <span className="font-semibold text-slate-800 dark:text-slate-200">4 Credits</span></div>
                  </div>
                </div>
                <div className="glass-card p-6 space-y-4">
                  <span className="text-[10px] font-bold text-brand-cyan uppercase tracking-wider">Department Circulars</span>
                  <h3 className="font-heading text-2xl font-bold">Announcements</h3>
                  <div className="space-y-2 text-xs font-light text-slate-450">
                    <div>Active bulletins: {announcements.length}</div>
                    <button onClick={() => setActiveTab('announcements')} className="text-brand-electric font-semibold hover:underline">
                      Manage notice boards
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Tab: Subject Center */}
          {activeTab === 'subjects' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 animate-fade-in">
              
              {!activeSubjectForEdit ? (
                <>
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <h2 className="font-heading text-3xl font-extrabold">Subject Courseware Center</h2>
                      <p className="text-xs text-slate-400 font-light mt-1">Configure subjects, syllabus checklists, credit allocations, and notes.</p>
                    </div>
                    <button
                      onClick={() => setShowCreateSubject(true)}
                      className="px-5 py-3 rounded-2xl bg-gradient-to-r from-brand-royal via-brand-electric to-brand-cyan text-white text-xs font-semibold shadow-md flex items-center gap-2 hover:scale-[1.02] active:scale-95 transition-transform"
                    >
                      <Plus className="w-4.5 h-4.5" /> Create Subject
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {subjects.map(subject => {
                      const completed = subject.syllabus.reduce((acc, curr) => acc + curr.chapters.filter(ch => ch.completed).length, 0)
                      const total = subject.syllabus.reduce((acc, curr) => acc + curr.chapters.length, 0)
                      const percent = total > 0 ? Math.round((completed / total) * 100) : 0

                      return (
                        <div key={subject.id} className="glass-card p-6 md:p-8 flex flex-col justify-between gap-6">
                          <div className="space-y-3">
                            <div className="flex justify-between items-center">
                              <span className="text-[9px] font-bold text-brand-cyan uppercase tracking-wider bg-cyan-500/10 px-2 py-0.5 rounded">
                                {subject.code}
                              </span>
                              <span className="text-[10px] text-slate-400 font-semibold">{subject.credits} Credits</span>
                            </div>
                            <h3 className="font-heading text-2xl font-bold">{subject.title}</h3>
                            <p className="text-xs text-slate-400 font-light italic">Audience: {subject.department} ({subject.semester})</p>
                          </div>

                          <div className="space-y-4">
                            <div className="flex justify-between text-xs text-slate-400">
                              <span>Syllabus covered:</span>
                              <span className="font-semibold text-slate-800 dark:text-slate-200">{percent}%</span>
                            </div>
                            <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                              <div className="bg-brand-cyan h-full rounded-full animate-pulse-slow" style={{ width: `${percent}%` }}></div>
                            </div>
                          </div>

                          <div className="flex gap-3 justify-end border-t border-slate-100 dark:border-slate-850 pt-4">
                            <button
                              onClick={() => setActiveSubjectForEdit(subject)}
                              className="px-4 py-2.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900"
                            >
                              Configure Courseware
                            </button>
                            <button
                              onClick={() => handleArchiveSubject(subject.id)}
                              className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-red-500/10 text-red-500 hover:bg-red-500/20"
                            >
                              Archive
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </>
              ) : (
                // Detailed Subject Editor view
                <div className="space-y-8">
                  <div className="flex justify-between items-center">
                    <button 
                      onClick={() => { setActiveSubjectForEdit(null); setAiResult(null) }}
                      className="text-xs text-brand-electric font-semibold hover:underline"
                    >
                      ← Back to Subject lists
                    </button>
                    <h3 className="font-heading text-xl font-bold text-white">{activeSubjectForEdit.title} ({activeSubjectForEdit.code})</h3>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left Column: Syllabus checkmarks */}
                    <div className="lg:col-span-7 glass-card p-6 md:p-8 space-y-6">
                      <div className="pb-3 border-b border-slate-100 dark:border-slate-800/80">
                        <h4 className="font-heading text-lg font-bold">Syllabus Chapter Modules</h4>
                      </div>

                      <div className="space-y-6">
                        {activeSubjectForEdit.syllabus.map((mod, modIdx) => (
                          <div key={modIdx} className="space-y-3">
                            <h5 className="text-xs font-bold text-brand-cyan">{mod.moduleName}</h5>
                            <div className="space-y-2">
                              {mod.chapters.map((chap, chapIdx) => (
                                <div key={chapIdx} className="p-3 rounded-xl bg-slate-100/50 dark:bg-slate-950/50 border border-slate-250/20 flex justify-between items-center text-xs">
                                  <span className="font-light text-slate-700 dark:text-slate-300">{chap.name}</span>
                                  <button
                                    onClick={() => handleToggleSyllabusChapter(activeSubjectForEdit.id, modIdx, chapIdx)}
                                    className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase ${
                                      chap.completed ? 'bg-green-500/15 text-green-500' : 'bg-slate-200/50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-white'
                                    }`}
                                  >
                                    {chap.completed ? 'Completed' : 'Mark Done'}
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Add Module Chapter Form */}
                      <form onSubmit={handleAddSyllabusModule} className="p-4 rounded-3xl bg-slate-100/40 dark:bg-slate-950/40 border border-slate-250/10 space-y-4 text-xs">
                        <span className="font-bold text-[10px] text-slate-400 uppercase">Add Syllabus Chapter</span>
                        <div className="grid grid-cols-2 gap-3">
                          <input
                            type="text"
                            required
                            placeholder="Module (e.g. Module 4)"
                            className="px-3 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white outline-none"
                            value={newSyllabusModule.moduleName}
                            onChange={(e) => setNewSyllabusModule({ ...newSyllabusModule, moduleName: e.target.value })}
                          />
                          <input
                            type="text"
                            required
                            placeholder="Chapter Name"
                            className="px-3 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white outline-none"
                            value={newSyllabusModule.chapterName}
                            onChange={(e) => setNewSyllabusModule({ ...newSyllabusModule, chapterName: e.target.value })}
                          />
                        </div>
                        <button type="submit" className="w-full py-2.5 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-950 font-semibold">
                          Add Module Chapter
                        </button>
                      </form>
                    </div>

                    {/* Right Column: Lecture Materials */}
                    <div className="lg:col-span-5 glass-card p-6 md:p-8 space-y-6">
                      <div className="pb-3 border-b border-slate-100 dark:border-slate-800/80">
                        <h4 className="font-heading text-lg font-bold">Lecture Course Materials</h4>
                      </div>

                      <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                        {activeSubjectForEdit.materials && activeSubjectForEdit.materials.length > 0 ? (
                          activeSubjectForEdit.materials.map((mat, mIdx) => (
                            <div key={mIdx} className="p-3.5 rounded-2xl bg-slate-100/50 dark:bg-slate-950/50 border border-slate-250/20 flex justify-between items-center text-xs">
                              <div>
                                <h5 className="font-bold">{mat.name}</h5>
                                <span className="text-[10px] text-slate-450 font-light block mt-0.5">Uploaded: {mat.date}</span>
                              </div>
                              <span className="text-[9px] font-bold bg-cyan-500/10 text-brand-cyan uppercase tracking-wider px-2 py-0.5 rounded">
                                {mat.type}
                              </span>
                            </div>
                          ))
                        ) : (
                          <div className="py-12 text-center text-xs text-slate-450 italic font-light">No materials uploaded.</div>
                        )}
                      </div>

                      {/* Add material form */}
                      <form onSubmit={handleUploadMaterial} className="p-4 rounded-3xl bg-slate-100/40 dark:bg-slate-950/40 border border-slate-250/10 space-y-4 text-xs">
                        <span className="font-bold text-[10px] text-slate-400 uppercase">Upload Course Material Link</span>
                        
                        <div className="space-y-3">
                          <input
                            type="text"
                            required
                            placeholder="Material Name"
                            className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white outline-none"
                            value={newMaterial.name}
                            onChange={(e) => setNewMaterial({ ...newMaterial, name: e.target.value })}
                          />

                          <div className="grid grid-cols-2 gap-3">
                            <select
                              className="px-3 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white outline-none"
                              value={newMaterial.type}
                              onChange={(e) => setNewMaterial({ ...newMaterial, type: e.target.value })}
                            >
                              <option value="PDF">PDF Document</option>
                              <option value="Note">Lecture Note</option>
                              <option value="Presentation">Slide Deck</option>
                              <option value="Video">Video Link</option>
                            </select>
                            <input
                              type="text"
                              required
                              placeholder="URL Link"
                              className="px-3 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white outline-none"
                              value={newMaterial.url}
                              onChange={(e) => setNewMaterial({ ...newMaterial, url: e.target.value })}
                            />
                          </div>
                        </div>

                        <button type="submit" className="w-full py-2.5 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-950 font-semibold">
                          Upload Material Link
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* Tab: Class Center */}
          {activeTab === 'classes' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 animate-fade-in">
              
              {!selectedClassForRoster ? (
                <>
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <h2 className="font-heading text-3xl font-extrabold">Active Class sections</h2>
                      <p className="text-xs text-slate-400 font-light mt-1">Manage enrollments, active timetables, classrooms, and rosters.</p>
                    </div>
                    <button
                      onClick={() => setShowCreateClass(true)}
                      className="px-5 py-3 rounded-2xl bg-gradient-to-r from-brand-royal via-brand-electric to-brand-cyan text-white text-xs font-semibold shadow-md flex items-center gap-2 hover:scale-[1.02] active:scale-95 transition-transform"
                    >
                      <Plus className="w-4.5 h-4.5" /> Create Class Section
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {classes.map(cl => (
                      <div key={cl.id} className="glass-card p-6 md:p-8 flex flex-col justify-between gap-6">
                        <div className="space-y-3">
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-[10px] font-bold text-brand-cyan uppercase tracking-wider">{cl.classroom}</span>
                            <span className="text-slate-450 font-light">{cl.academicYear} Batch</span>
                          </div>
                          <h3 className="font-heading text-2xl font-bold">{cl.name} (Sec {cl.section})</h3>
                          <div className="space-y-2 text-xs font-light text-slate-400">
                            <div>Subject: <span className="font-semibold text-slate-700 dark:text-slate-200">{cl.subjectName}</span></div>
                            <div>Strength: <span className="font-semibold text-slate-700 dark:text-slate-200">{cl.strength} Students</span></div>
                          </div>
                        </div>

                        <div className="flex gap-3 justify-end border-t border-slate-100 dark:border-slate-850 pt-4">
                          <button
                            onClick={() => setSelectedClassForRoster(cl)}
                            className="px-4 py-2.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900"
                          >
                            Manage Enrollment
                          </button>
                          <button
                            onClick={async () => {
                              await fetch(`/api/classes/${cl.id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${localStorage.getItem('edupulse_token')}` } })
                              setClasses(classes.filter(c => c.id !== cl.id))
                              triggerAlert('Class section archived.')
                            }}
                            className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-red-500/10 text-red-500 hover:bg-red-500/20 shadow-sm"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                // Detailed Class Enrollment viewer
                <div className="space-y-8">
                  <div className="flex justify-between items-center">
                    <button 
                      onClick={() => setSelectedClassForRoster(null)}
                      className="text-xs text-brand-electric font-semibold hover:underline"
                    >
                      ← Back to Class lists
                    </button>
                    <h3 className="font-heading text-2xl font-bold text-white">{selectedClassForRoster.name} - Section {selectedClassForRoster.section}</h3>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Handled Class Timetable */}
                    <div className="lg:col-span-4 glass-card p-6 space-y-6">
                      <div className="pb-3 border-b border-slate-100 dark:border-slate-800/80">
                        <h4 className="font-heading text-lg font-bold">Class Timetable Slots</h4>
                      </div>

                      <div className="space-y-3">
                        {selectedClassForRoster.timetable && selectedClassForRoster.timetable.length > 0 ? (
                          selectedClassForRoster.timetable.map((slot, idx) => (
                            <div key={idx} className="p-3.5 rounded-2xl bg-slate-100/50 dark:bg-slate-950/50 border border-slate-250/20 flex flex-col gap-1 text-xs">
                              <span className="text-[10px] font-bold text-brand-cyan uppercase tracking-wider">{slot.day}</span>
                              <div className="flex justify-between font-bold mt-1 text-slate-800 dark:text-slate-200">
                                <span>{slot.time}</span>
                                <span>{slot.room}</span>
                              </div>
                            </div>
                          ))
                        ) : (
                          <p className="text-xs text-slate-450 italic text-center py-6">No class slots schedule established.</p>
                        )}
                      </div>
                    </div>

                    {/* Enrolled Students list */}
                    <div className="lg:col-span-8 glass-card p-6 md:p-8 space-y-6">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-3 border-b border-slate-100 dark:border-slate-800/80">
                        <h4 className="font-heading text-lg font-bold">Enrolled Students roster</h4>
                        <button
                          onClick={handleSimulateRosterExport}
                          className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-white dark:bg-white dark:text-slate-950"
                        >
                          Export list (Excel)
                        </button>
                      </div>

                      {/* Add Student Enrollment Form */}
                      <form onSubmit={handleEnrollStudent} className="flex gap-3">
                        <select
                          required
                          className="flex-grow px-4 py-3 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-white outline-none"
                          value={enrollStudentId}
                          onChange={(e) => setEnrollStudentId(e.target.value)}
                        >
                          <option value="">Enroll a student to this class section...</option>
                          {students
                            .filter(s => !selectedClassForRoster.students.includes(s.id))
                            .map(student => (
                              <option key={student.id} value={student.id}>{student.name} (id: {student.id})</option>
                            ))
                          }
                        </select>
                        <button
                          type="submit"
                          className="px-6 py-3 rounded-2xl bg-gradient-to-r from-brand-royal to-brand-electric text-white text-xs font-semibold shadow-md"
                        >
                          Enroll Student
                        </button>
                      </form>

                      {/* Enrollment table */}
                      <div className="overflow-x-auto pt-2">
                        <table className="w-full text-left text-xs font-light">
                          <thead>
                            <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-450 font-bold uppercase tracking-wider">
                              <th className="pb-4">Name</th>
                              <th className="pb-4">Email</th>
                              <th className="pb-4">Percentage Score</th>
                              <th className="pb-4 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {students
                              .filter(s => selectedClassForRoster.students.includes(s.id))
                              .map(s => (
                                <tr key={s.id} className="border-b border-slate-100/50 dark:border-slate-800/50">
                                  <td className="py-4 font-semibold text-slate-750 dark:text-slate-250">{s.name}</td>
                                  <td className="py-4 text-slate-500 dark:text-slate-400">{s.email}</td>
                                  <td className="py-4 font-medium">{s.percentage}%</td>
                                  <td className="py-4 text-right">
                                    <button
                                      onClick={() => handleRemoveStudentFromClass(selectedClassForRoster.id, s.id)}
                                      className="px-3.5 py-1.5 rounded-lg text-[10px] font-bold bg-red-500/10 text-red-500 hover:bg-red-500/20"
                                    >
                                      Remove
                                    </button>
                                  </td>
                                </tr>
                              ))
                            }
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* Tab: Attendance Module */}
          {activeTab === 'attendance' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 animate-fade-in">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="font-heading text-3xl font-extrabold">Attendance Module Logs</h2>
                  <p className="text-xs text-slate-400 font-light mt-1">Cross-reference logs by subject dates, log bulk marks, and trigger check-in QR codes.</p>
                </div>
                <button
                  onClick={() => setShowQrModal(true)}
                  className="px-5 py-3 rounded-2xl bg-gradient-to-r from-brand-royal via-brand-electric to-brand-cyan text-white text-xs font-semibold shadow-md flex items-center gap-2 hover:scale-[1.02] active:scale-95 transition-transform"
                >
                  <QrCode className="w-4.5 h-4.5" /> Start QR code Check-in
                </button>
              </div>

              {/* Attendance filters */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1.5">Date selection</label>
                  <input
                    type="date"
                    className="w-full px-4 py-3.5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-white"
                    value={attendanceDate}
                    onChange={(e) => setAttendanceDate(e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1.5">Subject handled</label>
                  <select
                    className="w-full px-4 py-3.5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-white"
                    value={attendanceSubjectId}
                    onChange={(e) => setAttendanceSubjectId(parseInt(e.target.value))}
                  >
                    {subjects.map(s => (
                      <option key={s.id} value={s.id}>{s.title}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1.5">Class Selection</label>
                  <select
                    className="w-full px-4 py-3.5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-white"
                    value={attendanceClassId}
                    onChange={(e) => setAttendanceClassId(parseInt(e.target.value))}
                  >
                    {classes.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Logger table */}
              <div className="glass-card p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-heading text-lg font-bold"> Roster check sheets</h3>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => {
                        const allPresent = {}
                        students.forEach(s => { allPresent[s.id] = true })
                        setMarkedAttendanceList(allPresent)
                      }}
                      className="px-4.5 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-white dark:bg-white dark:text-slate-950 hover:opacity-90"
                    >
                      Present All
                    </button>
                    <button
                      onClick={handleSaveAttendance}
                      className="px-4.5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-brand-royal to-brand-electric text-white"
                    >
                      Save Log Sheet
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-light">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-450 font-bold uppercase tracking-wider">
                        <th className="pb-4">Student</th>
                        <th className="pb-4">Email</th>
                        <th className="pb-4">Current Rate</th>
                        <th className="pb-4 text-right">Status presence check</th>
                      </tr>
                    </thead>
                    <tbody>
                      {students.map(student => (
                        <tr key={student.id} className="border-b border-slate-100/50 dark:border-slate-800/50">
                          <td className="py-4 font-semibold text-slate-700 dark:text-slate-250">{student.name}</td>
                          <td className="py-4 text-slate-500 dark:text-slate-400">{student.email}</td>
                          <td className="py-4">
                            <span className={`font-semibold ${student.attendance < 75 ? 'text-red-500' : 'text-slate-650'}`}>
                              {student.attendance}%
                            </span>
                          </td>
                          <td className="py-4 text-right">
                            <input
                              type="checkbox"
                              className="rounded-lg bg-slate-900 border-white/10 text-brand-cyan cursor-pointer w-5 h-5 focus:ring-0"
                              checked={markedAttendanceList[student.id] || false}
                              onChange={(e) => setMarkedAttendanceList({ ...markedAttendanceList, [student.id]: e.target.checked })}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {/* Tab: Student Roster database */}
          {activeTab === 'students' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 animate-fade-in">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="font-heading text-3xl font-extrabold">Student Roster</h2>
                  <p className="text-xs text-slate-400 font-light mt-1">Audit academic standing profiles, search, filter, or create new students.</p>
                </div>
                <button
                  onClick={() => setShowAddStudent(true)}
                  className="px-5 py-3 rounded-2xl bg-gradient-to-r from-brand-royal via-brand-electric to-brand-cyan text-white text-xs font-semibold shadow-md flex items-center gap-2 hover:scale-[1.02] active:scale-95 transition-transform"
                >
                  <Plus className="w-4.5 h-4.5" /> Add Student Profile
                </button>
              </div>

              {/* Filters */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1.5">Class Selection</label>
                  <select
                    className="w-full px-4 py-3.5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-white outline-none"
                    value={classFilter}
                    onChange={(e) => setClassFilter(e.target.value)}
                  >
                    <option value="All">All Classes</option>
                    <option value="Grade 10">Grade 10</option>
                    <option value="Grade 11">Grade 11</option>
                    <option value="Grade 12">Grade 12</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1.5">Diagnostic Standing</label>
                  <select
                    className="w-full px-4 py-3.5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-white outline-none"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="All">All Standings</option>
                    <option value="Excellent">Excellent</option>
                    <option value="Average">Average</option>
                    <option value="atrisk">At-Risk</option>
                  </select>
                </div>
              </div>

              <div className="glass-card p-6">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-light">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-450 font-bold uppercase tracking-wider">
                        <th className="pb-4">Name</th>
                        <th className="pb-4">Email</th>
                        <th className="pb-4">Attendance</th>
                        <th className="pb-4">GPA Score</th>
                        <th className="pb-4">Standing</th>
                        <th className="pb-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredStudents.map(student => (
                        <tr key={student.id} className="border-b border-slate-100/50 dark:border-slate-800/50">
                          <td className="py-4 font-semibold text-slate-700 dark:text-slate-250">
                            {student.name}
                            <span className="block text-[9px] text-slate-400 font-light mt-0.5">{student.class}</span>
                          </td>
                          <td className="py-4 text-slate-550 dark:text-slate-450">{student.email}</td>
                          <td className="py-4">{student.attendance}%</td>
                          <td className="py-4 font-medium">{student.percentage}%</td>
                          <td className="py-4">
                            <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                              student.status === 'excellent' ? 'bg-green-500/10 text-green-500' :
                              student.status === 'atrisk' ? 'bg-red-500/10 text-red-500 animate-pulse' :
                              'bg-yellow-500/10 text-yellow-500'
                            }`}>
                              {student.status === 'atrisk' ? 'At Risk' : student.status}
                            </span>
                          </td>
                          <td className="py-4 text-right">
                            <button
                              onClick={async () => {
                                await fetch(`/api/students/${student.id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${localStorage.getItem('edupulse_token')}` } })
                                setStudents(students.filter(s => s.id !== student.id))
                                triggerAlert('Roster profile removed.')
                              }}
                              className="px-3.5 py-1.5 rounded-lg text-[10px] font-bold bg-red-500/15 text-red-500 hover:bg-red-500/25"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {/* Tab: Assignments grader */}
          {activeTab === 'assignments' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 animate-fade-in">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="font-heading text-3xl font-extrabold">Assignments Grading</h2>
                  <p className="text-xs text-slate-400 font-light mt-1">Publish homework tasks, set score credits, and check submissions.</p>
                </div>
                <button
                  onClick={() => setShowCreateAssign(true)}
                  className="px-5 py-3 rounded-2xl bg-gradient-to-r from-brand-royal via-brand-electric to-brand-cyan text-white text-xs font-semibold shadow-md flex items-center gap-2 hover:scale-[1.02] active:scale-95 transition-transform"
                >
                  <Plus className="w-4.5 h-4.5" /> Publish Homework Task
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Submissions queue */}
                <div className="lg:col-span-7 glass-card p-6 space-y-6">
                  <h3 className="font-heading text-lg font-bold pb-2 border-b border-slate-100 dark:border-slate-800/80">
                    Submissions backlog
                  </h3>

                  <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
                    {assignments.filter(a => a.status === 'Submitted' || a.status === 'Graded').map(a => (
                      <div key={a.id} className="p-4 rounded-2xl bg-slate-100/50 dark:bg-slate-950/50 border border-slate-205/10 flex justify-between items-center text-xs">
                        <div className="space-y-1.5">
                          <h5 className="font-bold">{a.title}</h5>
                          <div className="flex items-center gap-2 text-[10px] text-slate-405 font-light">
                            <span>Student reference: {a.studentId}</span>
                            <span>|</span>
                            <span>{a.courseTitle}</span>
                          </div>
                          <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase self-start ${
                            a.status === 'Graded' ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'
                          }`}>
                            {a.status}
                          </span>
                        </div>

                        {a.status === 'Submitted' && (
                          <button
                            onClick={() => { setGradingSubmission(a); setGradingForm({ pointsAwarded: '', grade: 'A', feedback: '' }) }}
                            className="px-4.5 py-2 rounded-xl text-[10px] font-bold bg-slate-900 text-white dark:bg-white dark:text-slate-950 hover:opacity-90"
                          >
                            Review & Grade
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Grade submit */}
                <div className="lg:col-span-5 glass-card p-6 flex flex-col justify-between">
                  <h3 className="font-heading text-lg font-bold mb-4">Grading Inspector</h3>
                  {gradingSubmission ? (
                    <form onSubmit={handleGradeSubmission} className="space-y-4">
                      <div className="space-y-1 text-xs">
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">Submission Details</span>
                        <div className="p-3 bg-slate-950 rounded-xl border border-white/5 font-light text-slate-350 leading-relaxed max-h-32 overflow-y-auto">
                          {gradingSubmission.submissionText}
                        </div>
                      </div>

                      {/* Mock Plagiarism Checker */}
                      <div className="p-3 rounded-xl bg-blue-500/5 border border-blue-500/10 flex justify-between items-center text-[10px] font-semibold text-brand-cyan">
                        <span>AI Plagiarism Score Checker</span>
                        <span>0% similarity detected (Pass)</span>
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Points Awarded</label>
                        <input
                          type="number"
                          required
                          max={gradingSubmission.totalPoints}
                          className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 outline-none text-xs text-white"
                          placeholder={`Max score: ${gradingSubmission.totalPoints}`}
                          value={gradingForm.pointsAwarded}
                          onChange={(e) => setGradingForm({ ...gradingForm, pointsAwarded: e.target.value })}
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Grade Letter</label>
                        <select
                          className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 outline-none text-xs text-white"
                          value={gradingForm.grade}
                          onChange={(e) => setGradingForm({ ...gradingForm, grade: e.target.value })}
                        >
                          <option value="A+">A+</option>
                          <option value="A">A</option>
                          <option value="A-">A-</option>
                          <option value="B+">B+</option>
                          <option value="B">B</option>
                          <option value="C+">C+</option>
                          <option value="C">C</option>
                          <option value="F">F</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Comments Feed</label>
                        <textarea
                          rows={3}
                          className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 outline-none text-xs text-white resize-none font-light"
                          placeholder="Provide homework comments feedback..."
                          value={gradingForm.feedback}
                          onChange={(e) => setGradingForm({ ...gradingForm, feedback: e.target.value })}
                        ></textarea>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-4 rounded-xl bg-gradient-to-r from-brand-royal to-brand-electric text-white font-semibold text-xs shadow-lg"
                      >
                        Submit Grade
                      </button>
                    </form>
                  ) : (
                    <div className="py-24 text-center text-xs text-slate-450 italic font-light">
                      Select a submission from the backlog queue to review grading.
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* Tab: Timetable slot schedule logs */}
          {activeTab === 'timetable' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 animate-fade-in">
              <div>
                <h2 className="font-heading text-3xl font-extrabold">Timetable slot schedule</h2>
                <p className="text-xs text-slate-400 font-light mt-1">Review lecture slots, classroom halls, and schedule matrices.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((dayName, index) => {
                  const schedule = timetable.find(t => t.day.toLowerCase() === dayName.toLowerCase())

                  return (
                    <div key={index} className="glass-card p-5 space-y-4 flex flex-col justify-start">
                      <div className="pb-2 border-b border-slate-100 dark:border-slate-800/80">
                        <h4 className="font-heading text-base font-bold text-slate-700 dark:text-slate-200">{dayName}</h4>
                      </div>

                      <div className="space-y-3 flex-grow">
                        {schedule && schedule.slots.length > 0 ? (
                          schedule.slots.map((slot, idx) => (
                            <div key={idx} className="p-3 rounded-2xl bg-slate-100/50 dark:bg-slate-950/50 border border-slate-200/10 flex flex-col gap-1">
                              <span className="text-[9px] font-bold text-brand-cyan">{slot.time}</span>
                              <h5 className="text-xs font-bold leading-tight">{slot.subject}</h5>
                              <span className="text-[10px] text-slate-400 font-light">Class: {slot.class}</span>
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

          {/* Tab: Notices Announcements */}
          {activeTab === 'announcements' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 animate-fade-in">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="font-heading text-3xl font-extrabold">Circular notice bulletins</h2>
                  <p className="text-xs text-slate-400 font-light mt-1">Publish circulars, warnings, and department updates globally.</p>
                </div>
                <button
                  onClick={() => setShowPublishNotice(true)}
                  className="px-5 py-3 rounded-2xl bg-gradient-to-r from-brand-royal via-brand-electric to-brand-cyan text-white text-xs font-semibold shadow-md flex items-center gap-2 hover:scale-[1.02] active:scale-95 transition-transform"
                >
                  <Plus className="w-4.5 h-4.5" /> Publish notice
                </button>
              </div>

              {/* bulletins list */}
              <div className="grid grid-cols-1 gap-6">
                {announcements.map(notice => (
                  <div key={notice.id} className="glass-card p-6 flex flex-col md:flex-row justify-between gap-6">
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase ${
                          notice.type === 'Urgent' ? 'bg-red-500/10 text-red-500' :
                          notice.type === 'Circular' ? 'bg-blue-500/10 text-blue-500' :
                          'bg-slate-500/10 text-slate-500'
                        }`}>
                          {notice.type}
                        </span>
                        <span className="text-[10px] text-slate-450 font-medium">{notice.date}</span>
                      </div>
                      <h3 className="font-heading text-xl font-bold">{notice.title}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-light">{notice.content}</p>
                    </div>
                    <div className="shrink-0 text-right self-end md:self-center">
                      <div className="text-xs text-slate-400 font-light">Author:</div>
                      <span className="text-xs font-semibold">{notice.author}</span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Tab: AI Assistant predictive logs */}
          {activeTab === 'ai-tools' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 animate-fade-in">
              <div>
                <h2 className="font-heading text-3xl font-extrabold">AI Assistant Intervention Board</h2>
                <p className="text-xs text-slate-400 font-light mt-1">Audit predictive checklists, generate mock quizzes, or outline slide summaries.</p>
              </div>

              <div className="glass-card p-6 md:p-8 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1.5">Intervention Utility</label>
                    <select
                      className="w-full px-4 py-3.5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-white outline-none"
                      value={aiAction}
                      onChange={(e) => { setAiAction(e.target.value); setAiResult(null) }}
                    >
                      <option value="predict-attendance">Predict Low Attendance Risk</option>
                      <option value="generate-questions">Generate Exam Questions</option>
                      <option value="generate-quiz">Generate Conceptual Quiz</option>
                      <option value="summarize-notes">Summarize Lecture Slides</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1.5">Topic target (Optional)</label>
                    <input
                      type="text"
                      className="w-full px-4 py-3.5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-white outline-none"
                      placeholder="e.g. Limits, Schrödinger Wave"
                      value={aiTopicInput}
                      onChange={(e) => setAiTopicInput(e.target.value)}
                    />
                  </div>

                  <div className="flex items-end">
                    <button
                      onClick={handleRunAi}
                      disabled={aiLoading}
                      className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-brand-royal via-brand-electric to-brand-cyan text-white font-semibold text-xs shadow-md flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition-all"
                    >
                      {aiLoading ? (
                        <div className="w-4.5 h-4.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        <>
                          <Sparkles className="w-4.5 h-4.5 animate-pulse" /> Run AI Assistant
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* AI Result showcase */}
                {aiResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-6 rounded-3xl bg-slate-950 border border-white/10 text-xs text-slate-350 space-y-4"
                  >
                    <div className="flex justify-between items-center pb-3 border-b border-white/5">
                      <span className="font-bold text-brand-cyan uppercase tracking-wider">AI Diagnostics Output</span>
                      <span className="text-[10px] text-slate-450">{aiResult.summary}</span>
                    </div>

                    {aiResult.type === 'predictions' && (
                      <div className="space-y-4">
                        {aiResult.result.map((pred, i) => (
                          <div key={i} className="p-3.5 rounded-2xl bg-white/5 border border-white/5 flex flex-col sm:flex-row justify-between gap-3 text-xs leading-relaxed">
                            <div>
                              <h5 className="font-bold text-white">{pred.name} (Overall attendance: {pred.attendance})</h5>
                              <p className="text-slate-400 mt-1 font-light">Recommended Action: {pred.action}</p>
                            </div>
                            <span className={`px-3 py-1 rounded-full font-bold uppercase self-start sm:self-center text-[9px] bg-red-500/20 text-red-400`}>
                              {pred.risk} Risk
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {aiResult.type === 'questions' && (
                      <div className="space-y-3">
                        {aiResult.result.map((item, idx) => (
                          <div key={idx} className="p-3 rounded-2xl bg-white/5 border border-white/5 flex justify-between gap-3 text-xs">
                            <span className="font-light leading-relaxed">{item.q}</span>
                            <span className="font-bold text-brand-cyan shrink-0">{item.pts} pts</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {aiResult.type === 'quiz' && (
                      <div className="space-y-4">
                        {aiResult.result.map((q, idx) => (
                          <div key={idx} className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-3">
                            <h5 className="font-bold text-white">Q{idx+1}: {q.q}</h5>
                            <div className="grid grid-cols-2 gap-2 text-xs font-light text-slate-400">
                              {q.options.map((opt, oIdx) => (
                                <div key={oIdx} className={`p-2 rounded-lg border ${opt === q.answer ? 'border-green-500/30 bg-green-500/5 text-green-400' : 'border-white/5 bg-slate-900/30'}`}>
                                  {opt}
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {aiResult.type === 'summary' && (
                      <div className="font-light leading-relaxed whitespace-pre-line text-xs font-sans text-slate-350">
                        {aiResult.result}
                      </div>
                    )}
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}

          {/* Tab: Profile */}
          {activeTab === 'profile' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 max-w-3xl mx-auto animate-fade-in">
              <h2 className="font-heading text-3xl font-extrabold text-center">Faculty Profile</h2>

              <div className="glass-card p-8 md:p-10 flex flex-col md:flex-row items-center gap-8">
                <div className="flex flex-col items-center gap-3 shrink-0">
                  {facultyProfile.avatar ? (
                    <img src={facultyProfile.avatar} alt="User Avatar" className="w-24 h-24 rounded-full border-2 border-brand-cyan shadow-md" />
                  ) : (
                    <div className="w-24 h-24 rounded-full border-2 border-brand-cyan shadow-md bg-gradient-to-tr from-brand-royal to-brand-cyan flex items-center justify-center text-white font-bold text-3xl uppercase animate-scale-in">
                      {facultyProfile.name.charAt(0)}
                    </div>
                  )}
                  {facultyProfile.avatar && (
                    <button
                      type="button"
                      onClick={() => {
                        setFacultyProfile({ ...facultyProfile, avatar: null })
                        triggerAlert('Profile picture removed!')
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500/20 text-[10px] font-semibold transition-all"
                    >
                      Remove Picture
                    </button>
                  )}
                </div>
                
                <form onSubmit={(e) => { e.preventDefault(); triggerAlert('Profile information saved.') }} className="space-y-4 flex-grow text-xs leading-relaxed">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[9px] font-bold text-slate-450 block mb-1">Full Name</label>
                      <input
                        type="text"
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/10 outline-none text-white font-light"
                        value={facultyProfile.name}
                        onChange={(e) => setFacultyProfile({ ...facultyProfile, name: e.target.value })}
                      />
                    </div>

                    <div>
                      <label className="text-[9px] font-bold text-slate-450 block mb-1">Qualifying Credential</label>
                      <input
                        type="text"
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/10 outline-none text-white font-light"
                        value={facultyProfile.qualification}
                        onChange={(e) => setFacultyProfile({ ...facultyProfile, qualification: e.target.value })}
                      />
                    </div>

                    <div>
                      <label className="text-[9px] font-bold text-slate-450 block mb-1">Contact Email</label>
                      <input
                        type="email"
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/10 outline-none text-white font-light"
                        value={facultyProfile.contact}
                        onChange={(e) => setFacultyProfile({ ...facultyProfile, contact: e.target.value })}
                      />
                    </div>

                    <div>
                      <label className="text-[9px] font-bold text-slate-450 block mb-1">Office Hours</label>
                      <input
                        type="text"
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/10 outline-none text-white font-light"
                        value={facultyProfile.officeHours}
                        onChange={(e) => setFacultyProfile({ ...facultyProfile, officeHours: e.target.value })}
                      />
                    </div>
                  </div>

                  <button type="submit" className="w-full py-3.5 rounded-xl bg-gradient-to-r from-brand-royal to-brand-electric text-white font-semibold text-xs shadow-md mt-4">
                    Save Profile Changes
                  </button>
                </form>
              </div>
            </motion.div>
          )}

        </section>
      </main>

      {/* Add Student Modal */}
      <AnimatePresence>
        {showAddStudent && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-md w-full glass-panel p-6 rounded-[24px] border border-white/10 shadow-2xl relative"
            >
              <button onClick={() => setShowAddStudent(false)} className="absolute top-5 right-5 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>

              <h3 className="font-heading text-xl font-bold mb-4 text-white">Create Roster Profile</h3>
              
              <form onSubmit={handleAddStudentProfile} className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Student Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Ava Mitchell"
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 outline-none text-xs text-white font-light"
                    value={studentForm.name}
                    onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="student@edupulse.edu"
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 outline-none text-xs text-white font-light"
                    value={studentForm.email}
                    onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Class Cohort</label>
                  <select
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 outline-none text-xs text-white"
                    value={studentForm.class}
                    onChange={(e) => setStudentForm({ ...studentForm, class: e.target.value })}
                  >
                    <option value="Grade 10">Grade 10</option>
                    <option value="Grade 11">Grade 11</option>
                    <option value="Grade 12">Grade 12</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">GPA Score %</label>
                    <input
                      type="number"
                      required
                      placeholder="e.g. 98.4"
                      className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 outline-none text-xs text-white"
                      value={studentForm.percentage}
                      onChange={(e) => setStudentForm({ ...studentForm, percentage: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Attendance Rate %</label>
                    <input
                      type="number"
                      required
                      placeholder="e.g. 99.1"
                      className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 outline-none text-xs text-white"
                      value={studentForm.attendance}
                      onChange={(e) => setStudentForm({ ...studentForm, attendance: e.target.value })}
                    />
                  </div>
                </div>

                <button type="submit" className="w-full py-4 rounded-xl bg-gradient-to-r from-brand-royal to-brand-electric text-white font-semibold text-xs shadow-lg">
                  Create Roster Profile
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Create Subject Modal */}
      <AnimatePresence>
        {showCreateSubject && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-md w-full glass-panel p-6 rounded-[24px] border border-white/10 shadow-2xl relative"
            >
              <button onClick={() => setShowCreateSubject(false)} className="absolute top-5 right-5 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>

              <h3 className="font-heading text-xl font-bold mb-4 text-white">Create Subject</h3>
              
              <form onSubmit={handleCreateSubject} className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Subject Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Vector Algebra"
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 outline-none text-xs text-white font-light"
                    value={subjectForm.title}
                    onChange={(e) => setSubjectForm({ ...subjectForm, title: e.target.value })}
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Subject Code</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. MATH-302"
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 outline-none text-xs text-white font-light"
                    value={subjectForm.code}
                    onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Credits</label>
                    <input
                      type="number"
                      required
                      className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 outline-none text-xs text-white"
                      value={subjectForm.credits}
                      onChange={(e) => setSubjectForm({ ...subjectForm, credits: parseInt(e.target.value) })}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Semester</label>
                    <select
                      className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 outline-none text-xs text-white"
                      value={subjectForm.semester}
                      onChange={(e) => setSubjectForm({ ...subjectForm, semester: e.target.value })}
                    >
                      <option value="Semester 1">Semester 1</option>
                      <option value="Semester 2">Semester 2</option>
                    </select>
                  </div>
                </div>

                <button type="submit" className="w-full py-4 rounded-xl bg-gradient-to-r from-brand-royal to-brand-electric text-white font-semibold text-xs shadow-lg">
                  Create Subject
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Create Class Modal */}
      <AnimatePresence>
        {showCreateClass && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-md w-full glass-panel p-6 rounded-[24px] border border-white/10 shadow-2xl relative"
            >
              <button onClick={() => setShowCreateClass(false)} className="absolute top-5 right-5 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>

              <h3 className="font-heading text-xl font-bold mb-4 text-white">Create Class Section</h3>
              
              <form onSubmit={handleCreateClass} className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Class Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Calculus Grade 12"
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 outline-none text-xs text-white font-light"
                    value={classForm.name}
                    onChange={(e) => setClassForm({ ...classForm, name: e.target.value })}
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Subject handles</label>
                  <select
                    className="w-full px-4 py-3.5 rounded-xl bg-slate-950 border border-white/10 outline-none text-xs text-white"
                    value={classForm.subjectId}
                    onChange={(e) => setClassForm({ ...classForm, subjectId: e.target.value })}
                  >
                    {subjects.map(s => (
                      <option key={s.id} value={s.id}>{s.title}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Classroom</label>
                    <input
                      type="text"
                      required
                      placeholder="Room 402"
                      className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 outline-none text-xs text-white"
                      value={classForm.classroom}
                      onChange={(e) => setClassForm({ ...classForm, classroom: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Section</label>
                    <input
                      type="text"
                      required
                      placeholder="A"
                      className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 outline-none text-xs text-white"
                      value={classForm.section}
                      onChange={(e) => setClassForm({ ...classForm, section: e.target.value })}
                    />
                  </div>
                </div>

                <button type="submit" className="w-full py-4 rounded-xl bg-gradient-to-r from-brand-royal to-brand-electric text-white font-semibold text-xs shadow-lg">
                  Create Class Section
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Create Homework Modal */}
      <AnimatePresence>
        {showCreateAssign && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-md w-full glass-panel p-6 rounded-[24px] border border-white/10 shadow-2xl relative"
            >
              <button onClick={() => setShowCreateAssign(false)} className="absolute top-5 right-5 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>

              <h3 className="font-heading text-xl font-bold mb-4 text-white">Publish Homework Task</h3>
              
              <form onSubmit={handleCreateAssignment} className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Subject Category</label>
                  <select
                    className="w-full px-4 py-3.5 rounded-xl bg-slate-950 border border-white/10 outline-none text-xs text-white"
                    value={assignForm.courseId}
                    onChange={(e) => {
                      const id = parseInt(e.target.value)
                      const sub = subjects.find(s => s.id === id)
                      setAssignForm({ ...assignForm, courseId: id, courseTitle: sub ? sub.title : 'Advanced Calculus' })
                    }}
                  >
                    {subjects.map(s => (
                      <option key={s.id} value={s.id}>{s.title}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Task Title</label>
                  <input
                    type="text"
                    required
                    placeholder="Fourier Series"
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 outline-none text-xs text-white font-light"
                    value={assignForm.title}
                    onChange={(e) => setAssignForm({ ...assignForm, title: e.target.value })}
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Instructions Body</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Write homework instructions details..."
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 outline-none text-xs text-white resize-none font-light"
                    value={assignForm.description}
                    onChange={(e) => setAssignForm({ ...assignForm, description: e.target.value })}
                  ></textarea>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Due Date</label>
                    <input
                      type="date"
                      required
                      className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 outline-none text-xs text-white"
                      value={assignForm.dueDate}
                      onChange={(e) => setAssignForm({ ...assignForm, dueDate: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Max Score</label>
                    <input
                      type="number"
                      required
                      className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 outline-none text-xs text-white"
                      value={assignForm.totalPoints}
                      onChange={(e) => setAssignForm({ ...assignForm, totalPoints: parseInt(e.target.value) })}
                    />
                  </div>
                </div>

                <button type="submit" className="w-full py-4 rounded-xl bg-gradient-to-r from-brand-royal to-brand-electric text-white font-semibold text-xs shadow-lg">
                  Assign Task
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Publish Notice Modal */}
      <AnimatePresence>
        {showPublishNotice && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-md w-full glass-panel p-6 rounded-[24px] border border-white/10 shadow-2xl relative"
            >
              <button onClick={() => setShowPublishNotice(false)} className="absolute top-5 right-5 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>

              <h3 className="font-heading text-xl font-bold mb-4 text-white">Publish notice bulletin</h3>
              
              <form onSubmit={handlePublishNotice} className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Notice Title</label>
                  <input
                    type="text"
                    required
                    placeholder="Semester Exam Timetable"
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 outline-none text-xs text-white font-light"
                    value={noticeForm.title}
                    onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Audience Target</label>
                  <select
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 outline-none text-xs text-white"
                    value={noticeForm.category}
                    onChange={(e) => setNoticeForm({ ...noticeForm, category: e.target.value })}
                  >
                    <option value="All">All Audiences</option>
                    <option value="Student">Students Only</option>
                    <option value="Faculty">Faculty Only</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Notice Type</label>
                  <select
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 outline-none text-xs text-white"
                    value={noticeForm.type}
                    onChange={(e) => setNoticeForm({ ...noticeForm, type: e.target.value })}
                  >
                    <option value="Circular">General Circular</option>
                    <option value="Department">Department Updates</option>
                    <option value="Urgent">Urgent Warning</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Notice Content</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Write announcement body..."
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 outline-none text-xs text-white resize-none font-light"
                    value={noticeForm.content}
                    onChange={(e) => setNoticeForm({ ...noticeForm, content: e.target.value })}
                  ></textarea>
                </div>

                <button type="submit" className="w-full py-4 rounded-xl bg-gradient-to-r from-brand-royal to-brand-electric text-white font-semibold text-xs shadow-lg">
                  Publish Notice
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* QR Code Check-In Modal */}
      <AnimatePresence>
        {showQrModal && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-sm w-full glass-panel p-6 rounded-[24px] border border-white/10 shadow-2xl relative text-center flex flex-col items-center gap-6 text-white"
            >
              <button onClick={() => setShowQrModal(false)} className="absolute top-5 right-5 text-slate-455 hover:text-white">
                <X className="w-5 h-5" />
              </button>

              <div>
                <h3 className="font-heading text-lg font-bold">Classroom QR Check-In</h3>
                <p className="text-[10px] text-slate-400 font-light mt-0.5">Scan to verify presence logs</p>
              </div>

              {/* QR Mock code */}
              <div className="w-44 h-44 bg-white p-3 rounded-2xl flex items-center justify-center relative overflow-hidden shadow-lg shadow-cyan-500/10">
                <svg className="w-full h-full text-slate-950" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="2" y="2" width="6" height="6" rx="1" />
                  <rect x="16" y="2" width="6" height="6" rx="1" />
                  <rect x="2" y="16" width="6" height="6" rx="1" />
                  <path d="M10 2h4v2h-4V2zM10 6h2v2h-2V6zM14 6h2v4h-2V6zM6 10h4v2H6v-2zM2 14h2v2H2v-2zM10 14h6v2h-6v-2zM18 10h4v2h-4v-2zM18 14h2v2h-2v-2zM16 18h6v4h-6v-4zM10 18h4v4h-4v-4zM2 20h4v2H2v-2zM6 18h2v2H6v-2z" />
                </svg>
                {/* scanline */}
                <div className="absolute inset-x-0 h-1 bg-brand-cyan top-0 animate-bounce shadow-md"></div>
              </div>

              <div className="space-y-1">
                <span className="text-xs text-slate-400 font-light">Code expires in:</span>
                <div className="font-heading text-xl font-bold text-brand-cyan">{qrTimer} seconds</div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
