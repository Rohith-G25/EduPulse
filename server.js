import express from 'express'
import cors from 'cors'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import mongoose from 'mongoose'
import dotenv from 'dotenv'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'

import Student from './models/Student.js'
import Course from './models/Course.js'
import Sentiment from './models/Sentiment.js'
import Question from './models/Question.js'
import User from './models/User.js'
import Assignment from './models/Assignment.js'
import LeaveRequest from './models/LeaveRequest.js'
import Announcement from './models/Announcement.js'
import Event from './models/Event.js'
import Timetable from './models/Timetable.js'
import Subject from './models/Subject.js'
import Class from './models/Class.js'

dotenv.config()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
app.use(cors())
app.use(express.json())

const PORT = process.env.PORT || 3001
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/edupulse'
const JWT_SECRET = process.env.JWT_SECRET || 'edupulse_secret_key_123'

// Connect to MongoDB
mongoose.connect(MONGODB_URI)
  .then(async () => {
    console.log(`Connected to MongoDB at ${MONGODB_URI}`)
    await autoSeed()
  })
  .catch(err => {
    console.error('MongoDB connection error:', err)
  })

// Auto-seed helper
const autoSeed = async () => {
  try {
    const userCount = await User.countDocuments()
    if (userCount === 0) {
      console.log('No users found in MongoDB. Starting automatic database seeding...')
      const dbPath = path.join(__dirname, 'db.json')
      if (fs.existsSync(dbPath)) {
        const data = JSON.parse(fs.readFileSync(dbPath, 'utf-8'))
        
        if (data.students && data.students.length > 0) {
          await Student.insertMany(data.students)
          console.log(`Auto-seeded ${data.students.length} students.`)
        }
        if (data.courses && data.courses.length > 0) {
          await Course.insertMany(data.courses)
          console.log(`Auto-seeded ${data.courses.length} courses.`)
        }
        if (data.sentimentVotes) {
          await Sentiment.create({
            Excited: data.sentimentVotes.Excited || 0,
            Focused: data.sentimentVotes.Focused || 0,
            Confused: data.sentimentVotes.Confused || 0,
            Bored: data.sentimentVotes.Bored || 0
          })
          console.log('Auto-seeded sentiment votes.')
        }
        if (data.questions && data.questions.length > 0) {
          await Question.insertMany(data.questions)
          console.log(`Auto-seeded ${data.questions.length} questions.`)
        }
        if (data.users && data.users.length > 0) {
          const hashedUsers = await Promise.all(data.users.map(async (u) => {
            const hashedPassword = await bcrypt.hash(u.password, 10)
            return { ...u, password: hashedPassword }
          }))
          await User.insertMany(hashedUsers)
          console.log(`Auto-seeded ${data.users.length} users.`)
        }
        if (data.assignments && data.assignments.length > 0) {
          await Assignment.insertMany(data.assignments)
          console.log(`Auto-seeded ${data.assignments.length} assignments.`)
        }
        if (data.leaveRequests && data.leaveRequests.length > 0) {
          await LeaveRequest.insertMany(data.leaveRequests)
          console.log(`Auto-seeded ${data.leaveRequests.length} leave requests.`)
        }
        if (data.timetable && data.timetable.length > 0) {
          await Timetable.insertMany(data.timetable)
          console.log(`Auto-seeded ${data.timetable.length} timetable slots.`)
        }
        if (data.announcements && data.announcements.length > 0) {
          await Announcement.insertMany(data.announcements)
          console.log(`Auto-seeded ${data.announcements.length} announcements.`)
        }
        if (data.events && data.events.length > 0) {
          await Event.insertMany(data.events)
          console.log(`Auto-seeded ${data.events.length} events.`)
        }
        if (data.subjects && data.subjects.length > 0) {
          await Subject.insertMany(data.subjects)
          console.log(`Auto-seeded ${data.subjects.length} subjects.`)
        }
        if (data.classes && data.classes.length > 0) {
          await Class.insertMany(data.classes)
          console.log(`Auto-seeded ${data.classes.length} classes.`)
        }
        console.log('Automatic database seeding complete!')
      }
    }
  } catch (err) {
    console.error('Error during auto-seeding:', err)
  }
}

// --- JWT Middleware ---
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization']
  const token = authHeader && authHeader.split(' ')[1]
  
  if (!token) return res.status(401).json({ error: 'Access token missing' })

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Token is invalid or expired' })
    req.user = user
    next()
  })
}

// --- Auth Endpoints ---
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' })
    }

    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' })
    }

    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid credentials' })
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role, name: user.name, profileId: user.profileId },
      JWT_SECRET,
      { expiresIn: '7d' }
    )

    res.json({
      token,
      user: {
        email: user.email,
        role: user.role,
        name: user.name,
        avatar: user.avatar,
        profileId: user.profileId
      }
    })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password')
    if (!user) return res.status(404).json({ error: 'User not found' })
    res.json(user)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// --- Courses ---
app.get('/api/courses', async (req, res) => {
  try {
    const courses = await Course.find().sort({ id: 1 })
    res.json(courses)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// --- Students ---
app.get('/api/students', async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: 1 })
    res.json(students)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.post('/api/students', async (req, res) => {
  try {
    const newStudentData = req.body
    if (!newStudentData.id) {
      newStudentData.id = Date.now()
    }
    const newStudent = new Student(newStudentData)
    await newStudent.save()
    res.json(newStudent)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.delete('/api/students/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id)
    await Student.deleteOne({ id })
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// --- Live Mood Sentiment ---
app.get('/api/sentiment', async (req, res) => {
  try {
    let sentiment = await Sentiment.findOne()
    if (!sentiment) {
      sentiment = await Sentiment.create({ Excited: 0, Focused: 0, Confused: 0, Bored: 0 })
    }
    res.json({
      Excited: sentiment.Excited,
      Focused: sentiment.Focused,
      Confused: sentiment.Confused,
      Bored: sentiment.Bored
    })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.post('/api/sentiment/vote', async (req, res) => {
  try {
    const { type, previousType } = req.body
    let sentiment = await Sentiment.findOne()
    if (!sentiment) {
      sentiment = await Sentiment.create({ Excited: 0, Focused: 0, Confused: 0, Bored: 0 })
    }
    
    if (type) {
      sentiment[type] = (sentiment[type] || 0) + 1
    }
    if (previousType) {
      sentiment[previousType] = Math.max(0, (sentiment[previousType] || 0) - 1)
    }
    
    await sentiment.save()
    res.json({
      Excited: sentiment.Excited,
      Focused: sentiment.Focused,
      Confused: sentiment.Confused,
      Bored: sentiment.Bored
    })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// --- Q&A Question board ---
app.get('/api/questions', async (req, res) => {
  try {
    const questions = await Question.find().sort({ id: -1 })
    res.json(questions)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.post('/api/questions', async (req, res) => {
  try {
    const newQData = req.body
    if (!newQData.id) {
      newQData.id = Date.now()
    }
    const newQ = new Question(newQData)
    await newQ.save()
    res.json(newQ)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.post('/api/questions/:id/vote', async (req, res) => {
  try {
    const id = parseInt(req.params.id)
    const { voted } = req.body
    
    const question = await Question.findOne({ id })
    if (!question) {
      return res.status(404).json({ error: 'Question not found' })
    }
    
    question.votes = voted ? question.votes + 1 : Math.max(0, question.votes - 1)
    question.voted = voted
    
    await question.save()
    res.json(question)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})


// --- Subject Management APIs ---

app.get('/api/subjects', authenticateToken, async (req, res) => {
  try {
    const { role, profileId } = req.user
    if (role === 'faculty') {
      const subjects = await Subject.find({ facultyId: profileId }).sort({ id: 1 })
      res.json(subjects)
    } else {
      // Student: find classes they belong to, then load matching subjects
      const enrolledClasses = await Class.find({ students: profileId })
      const subjectIds = enrolledClasses.map(c => c.subjectId)
      const subjects = await Subject.find({ id: { $in: subjectIds } }).sort({ id: 1 })
      res.json(subjects)
    }
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.post('/api/subjects', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'faculty') {
      return res.status(403).json({ error: 'Authorized faculty profile only' })
    }
    const data = req.body
    const newSub = new Subject({
      id: Date.now(),
      title: data.title,
      code: data.code,
      department: data.department,
      semester: data.semester,
      credits: data.credits || 4,
      facultyId: req.user.profileId,
      syllabus: [
        {
          moduleName: 'Module 1: Introduction & Scope',
          chapters: [{ name: 'Overview Basics', completed: false }]
        }
      ]
    })
    await newSub.save()
    res.json(newSub)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.put('/api/subjects/:id', authenticateToken, async (req, res) => {
  try {
    const id = parseInt(req.params.id)
    const updated = await Subject.findOneAndUpdate({ id }, req.body, { new: true })
    res.json(updated)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.delete('/api/subjects/:id', authenticateToken, async (req, res) => {
  try {
    const id = parseInt(req.params.id)
    await Subject.deleteOne({ id })
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.post('/api/subjects/:id/syllabus/toggle', authenticateToken, async (req, res) => {
  try {
    const id = parseInt(req.params.id)
    const { moduleIndex, chapterIndex } = req.body

    const sub = await Subject.findOne({ id })
    if (!sub) return res.status(404).json({ error: 'Subject not found' })

    const chapter = sub.syllabus[moduleIndex].chapters[chapterIndex]
    chapter.completed = !chapter.completed

    await sub.save()
    res.json(sub)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.post('/api/subjects/:id/materials', authenticateToken, async (req, res) => {
  try {
    const id = parseInt(req.params.id)
    const { name, type, url } = req.body

    const sub = await Subject.findOne({ id })
    if (!sub) return res.status(404).json({ error: 'Subject not found' })

    sub.materials.push({
      name,
      type,
      url: url || 'https://example.com/material.pdf',
      date: new Date().toISOString().split('T')[0]
    })

    await sub.save()
    res.json(sub)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})


// --- Class Management APIs ---

app.get('/api/classes', authenticateToken, async (req, res) => {
  try {
    const { role, profileId } = req.user
    if (role === 'faculty') {
      const classes = await Class.find().sort({ name: 1 })
      res.json(classes)
    } else {
      const classes = await Class.find({ students: profileId }).sort({ name: 1 })
      res.json(classes)
    }
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.post('/api/classes', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'faculty') return res.status(403).json({ error: 'Unauthorized faculty' })
    const data = req.body
    const newClass = new Class({
      id: Date.now(),
      name: data.name,
      department: data.department,
      semester: data.semester,
      section: data.section,
      subjectId: data.subjectId,
      subjectName: data.subjectName,
      strength: data.students ? data.students.length : 0,
      academicYear: data.academicYear || '2026',
      classroom: data.classroom,
      credits: data.credits || 4,
      students: data.students || [],
      timetable: data.timetable || []
    })
    await newClass.save()
    res.json(newClass)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.put('/api/classes/:id', authenticateToken, async (req, res) => {
  try {
    const id = parseInt(req.params.id)
    const updated = await Class.findOneAndUpdate({ id }, req.body, { new: true })
    res.json(updated)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.delete('/api/classes/:id', authenticateToken, async (req, res) => {
  try {
    const id = parseInt(req.params.id)
    await Class.deleteOne({ id })
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.post('/api/classes/:id/students/add', authenticateToken, async (req, res) => {
  try {
    const id = parseInt(req.params.id)
    const { studentId } = req.body

    const classObj = await Class.findOne({ id })
    if (!classObj) return res.status(404).json({ error: 'Class not found' })

    if (!classObj.students.includes(studentId)) {
      classObj.students.push(studentId)
      classObj.strength = classObj.students.length
      await classObj.save()
    }
    res.json(classObj)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.post('/api/classes/:id/students/remove', authenticateToken, async (req, res) => {
  try {
    const id = parseInt(req.params.id)
    const { studentId } = req.body

    const classObj = await Class.findOne({ id })
    if (!classObj) return res.status(404).json({ error: 'Class not found' })

    classObj.students = classObj.students.filter(sid => sid !== studentId)
    classObj.strength = classObj.students.length
    await classObj.save()
    res.json(classObj)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})


// --- Timetable, Bulletins, Leaves, Assignments ---

app.get('/api/timetable', authenticateToken, async (req, res) => {
  try {
    const { role, profileId } = req.user
    const timetable = await Timetable.find({ role, roleId: profileId })
    res.json(timetable)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.get('/api/announcements', async (req, res) => {
  try {
    const announcements = await Announcement.find().sort({ createdAt: -1 })
    res.json(announcements)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.post('/api/announcements', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'faculty') {
      return res.status(403).json({ error: 'Only faculty can publish notices' })
    }
    const data = req.body
    const newNotice = new Announcement({
      id: Date.now(),
      title: data.title,
      content: data.content,
      type: data.type || 'Department',
      category: data.category || 'All',
      date: new Date().toISOString().split('T')[0],
      author: req.user.name
    })
    await newNotice.save()
    res.json(newNotice)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.get('/api/events', async (req, res) => {
  try {
    const events = await Event.find().sort({ date: 1 })
    res.json(events)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.get('/api/leaves', authenticateToken, async (req, res) => {
  try {
    const { role, profileId } = req.user
    if (role === 'faculty') {
      const leaves = await LeaveRequest.find().sort({ createdAt: -1 })
      return res.json(leaves)
    } else {
      const leaves = await LeaveRequest.find({ studentId: profileId }).sort({ createdAt: -1 })
      return res.json(leaves)
    }
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.post('/api/leaves', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ error: 'Only students can apply for leaves' })
    }
    const { startDate, endDate, reason } = req.body
    const newLeave = new LeaveRequest({
      id: Date.now(),
      studentId: req.user.profileId,
      studentName: req.user.name,
      startDate,
      endDate,
      reason,
      status: 'Pending'
    })
    await newLeave.save()
    res.json(newLeave)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.post('/api/leaves/:id/status', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'faculty') {
      return res.status(403).json({ error: 'Only faculty can review leaves' })
    }
    const id = parseInt(req.params.id)
    const { status } = req.body
    
    const leave = await LeaveRequest.findOne({ id })
    if (!leave) return res.status(404).json({ error: 'Leave request not found' })
    
    leave.status = status
    await leave.save()
    res.json(leave)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.get('/api/assignments', authenticateToken, async (req, res) => {
  try {
    const { role, profileId } = req.user
    if (role === 'faculty') {
      const assignments = await Assignment.find().sort({ dueDate: 1 })
      res.json(assignments)
    } else {
      const assignments = await Assignment.find({ studentId: profileId }).sort({ dueDate: 1 })
      res.json(assignments)
    }
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.post('/api/assignments', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'faculty') {
      return res.status(403).json({ error: 'Only faculty can assign tasks' })
    }
    const data = req.body
    
    const students = await Student.find()
    const assignmentsCreated = []

    for (const student of students) {
      const newAssign = new Assignment({
        id: Date.now() + Math.floor(Math.random() * 10000),
        title: data.title,
        description: data.description,
        courseId: data.courseId || 1,
        courseTitle: data.courseTitle || 'Advanced Calculus',
        dueDate: data.dueDate,
        totalPoints: data.totalPoints || 100,
        status: 'Pending',
        studentId: student.id,
        facultyId: req.user.profileId
      })
      await newAssign.save()
      assignmentsCreated.push(newAssign)
    }
    
    res.json(assignmentsCreated[0])
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.post('/api/assignments/:id/submit', authenticateToken, async (req, res) => {
  try {
    const id = parseInt(req.params.id)
    const { submissionText } = req.body
    
    const assignment = await Assignment.findOne({ id, studentId: req.user.profileId })
    if (!assignment) return res.status(404).json({ error: 'Assignment not found' })

    assignment.status = 'Submitted'
    assignment.submissionText = submissionText
    assignment.submittedAt = new Date().toISOString().split('T')[0]
    
    await assignment.save()
    res.json(assignment)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.post('/api/assignments/:id/grade', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'faculty') {
      return res.status(403).json({ error: 'Only faculty can grade assignments' })
    }
    const id = parseInt(req.params.id)
    const { pointsAwarded, grade, feedback } = req.body
    
    const assignment = await Assignment.findOne({ id })
    if (!assignment) return res.status(404).json({ error: 'Assignment not found' })

    assignment.status = 'Graded'
    assignment.pointsAwarded = pointsAwarded
    assignment.grade = grade
    assignment.feedback = feedback
    
    await assignment.save()
    res.json(assignment)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})


// --- Simulated AI Integration ---

app.post('/api/ai/chat', authenticateToken, (req, res) => {
  const { message } = req.body
  const role = req.user.role
  const name = req.user.name

  let reply = `Hello ${name}! As your EduPulse AI assistant, I'm analyzing your academic queries. `
  const msgLower = message.toLowerCase()

  if (msgLower.includes('attendance')) {
    if (role === 'student') {
      reply += `Your current overall attendance is in excellent shape (99.1%). If you submit your upcoming leave requests for presenting research papers, your forecasted attendance will adjust to 97.4%, which remains well above the 75% flag limit.`
    } else {
      reply += `Looking at diagnostics: Student Grace Taylor has dropped to 78.4% attendance, and Daniel Brooks is flagged at-risk with 85.3% attendance. I recommend triggering an automated alert email.`
    }
  } else if (msgLower.includes('assignment') || msgLower.includes('grades') || msgLower.includes('study')) {
    if (role === 'student') {
      reply += `Here is your customized EduPulse AI study planner:\n- *Advanced Calculus*: Focus on integrals of polar coordinates (2 hours, Thursday evening).\n- *Quantum Mechanics*: Solve Schrödinger duality worksheets before the July 24 submission deadline.`
    } else {
      reply += `Currently, the grading queue has 1 pending submission (Quantum Tunneling Proofs by Ava Mitchell). The syllabus completion rate for Advanced Calculus stands at 50%.`
    }
  } else if (msgLower.includes('hackathon') || msgLower.includes('event')) {
    reply += `The upcoming campus event 'EduPulse AI Campus Hackathon 2026' starts on Friday, July 31, at the Campus Incubation Hub.`
  } else {
    reply += `I can help you search timetable rosters, review grades, summarize notes, predict student risks, or query upcoming events. What academic support can I provide today?`
  }

  res.json({ reply })
})

app.post('/api/ai/generate', authenticateToken, async (req, res) => {
  try {
    const { action, input } = req.body
    
    if (action === 'generate-questions') {
      const questions = [
        { q: "Evaluate the integral of e^(-x^2) from negative infinity to positive infinity using double integrals.", pts: 20 },
        { q: "Prove that a continuous function on a closed bounded interval [a, b] is Riemann integrable.", pts: 25 },
        { q: "State and prove the Second Fundamental Theorem of Calculus.", pts: 30 }
      ]
      return res.json({
        success: true,
        type: 'questions',
        result: questions,
        summary: `Successfully generated 3 analytical questions on "${input || 'Calculus'}" matching the cohort's average skill index.`
      })
    }
    
    if (action === 'generate-quiz') {
      const quiz = [
        { q: "Which approximation method is used for solving potential barriers in tunneling?", options: ["WKB Approximation", "Taylor Expansion", "Fourier Series", "Newton-Raphson"], answer: "WKB Approximation" },
        { q: "What does wave-particle duality imply about high velocity electrons?", options: ["Continuous particle stream only", "Behave as wave-like packets", "Zero net momentum", "Static electromagnetic fields"], answer: "Behave as wave-like packets" }
      ]
      return res.json({
        success: true,
        type: 'quiz',
        result: quiz,
        summary: `Generated a 2-question conceptual quiz on Quantum Mechanics.`
      })
    }
    
    if (action === 'summarize-notes') {
      const summary = `### EduPulse AI Lecture Summarizer\n\n**Topic: Wave-Particle Duality & Barrier Tunneling**\n\n1. **Key Postulate**: Quantum objects display properties of both waves and particles depending on measurement context. Wave nature is characterized by wavelength λ = h/p.\n2. **Schrödinger Equation Application**: Allows calculation of probability amplitudes inside potential barriers.\n3. **Barrier Penetration (Tunneling)**: Unlike classical systems, particles have non-zero transmission probabilities across energy barriers greater than particle energy.`
      return res.json({
        success: true,
        type: 'summary',
        result: summary,
        summary: "Lecture slides summarized into key outlines."
      })
    }
    
    if (action === 'predict-attendance') {
      const predictions = [
        { name: "Grace Taylor", attendance: "78.4%", risk: "High", action: "Schedule mandatory attendance makeup meeting" },
        { name: "Daniel Brooks", attendance: "85.3%", risk: "Medium", action: "Send automated email check-in alert" }
      ]
      return res.json({
        success: true,
        type: 'predictions',
        result: predictions,
        summary: "Analyzed weekly check-ins and predicted 2 students at-risk of slipping below 75% attendance."
      })
    }

    return res.status(400).json({ error: 'Action type is not recognized' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Serve static assets in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, 'dist')))
  app.get(/.*/, (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'))
  })
}

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`)
})
