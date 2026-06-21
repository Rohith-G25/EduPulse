import express from 'express'
import cors from 'cors'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const dbPath = path.join(__dirname, 'db.json')

const app = express()
app.use(cors())
app.use(express.json())

// Initialize db.json if it doesn't exist
const initialDb = {
  students: [
    { id: 1, name: 'Ava Mitchell', email: 'ava.mitchell@edupulse.edu', grade: 'A+', percentage: 98.4, attendance: 99.1, status: 'excellent', class: 'Grade 12' },
    { id: 2, name: 'Benjamin Carter', email: 'ben.carter@edupulse.edu', grade: 'A', percentage: 92.5, attendance: 97.2, status: 'excellent', class: 'Grade 12' },
    { id: 3, name: 'Chloe Anderson', email: 'chloe.a@edupulse.edu', grade: 'B', percentage: 84.1, attendance: 92.6, status: 'average', class: 'Grade 11' },
    { id: 4, name: 'Daniel Brooks', email: 'daniel.b@edupulse.edu', grade: 'C-', percentage: 67.8, attendance: 85.3, status: 'atrisk', class: 'Grade 10' },
    { id: 5, name: 'Emma Watson', email: 'emma.watson@edupulse.edu', grade: 'A-', percentage: 90.2, attendance: 95.8, status: 'excellent', class: 'Grade 11' },
    { id: 6, name: 'Felix Nguyen', email: 'felix.n@edupulse.edu', grade: 'B-', percentage: 79.5, attendance: 91.0, status: 'average', class: 'Grade 10' },
    { id: 7, name: 'Grace Taylor', email: 'grace.t@edupulse.edu', grade: 'D+', percentage: 61.2, attendance: 78.4, status: 'atrisk', class: 'Grade 12' },
    { id: 8, name: 'Henry Phillips', email: 'henry.p@edupulse.edu', grade: 'B+', percentage: 88.7, attendance: 94.5, status: 'average', class: 'Grade 11' }
  ],
  courses: [
    {
      id: 1,
      title: 'Advanced Calculus',
      category: 'Mathematics',
      enrolled: 42,
      instructor: 'Dr. Sarah Jenkins',
      instructorAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100',
      syllabus: [
        { id: 1, name: 'Limits and Continuity', completed: true },
        { id: 2, name: 'Derivatives & Chain Rule', completed: true },
        { id: 3, name: 'Fundamental Integrals', completed: false },
        { id: 4, name: 'Taylor Series Expansion', completed: false }
      ]
    },
    {
      id: 2,
      title: 'Quantum Mechanics',
      category: 'Science',
      enrolled: 28,
      instructor: 'Prof. Richard Feynman',
      instructorAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=100',
      syllabus: [
        { id: 1, name: 'Wave-Particle Duality', completed: true },
        { id: 2, name: 'Schrödinger Wave Equation', completed: true },
        { id: 3, name: 'Quantum Tunneling Effect', completed: true },
        { id: 4, name: 'Spin & Angular Momentum', completed: false }
      ]
    },
    {
      id: 3,
      title: 'English Literature: The Classics',
      category: 'Humanities',
      enrolled: 35,
      instructor: 'Elena Rostova',
      instructorAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=100',
      syllabus: [
        { id: 1, name: 'Shakespearean Tragedies', completed: true },
        { id: 2, name: 'The Romantic Poetry Era', completed: false },
        { id: 3, name: 'Victorian Era Gothic Novels', completed: false },
        { id: 4, name: 'Post-Modern Narratives', completed: false }
      ]
    }
  ],
  sentimentVotes: {
    Excited: 142,
    Focused: 218,
    Confused: 34,
    Bored: 12
  },
  questions: [
    {
      id: 1,
      user: 'Anonymous Student',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100',
      text: 'Could you explain how the Schrödinger equation is derived in Wednesday\'s lecture?',
      votes: 18,
      voted: false,
      timestamp: '12 mins ago',
      answer: 'Yes! We will spend the first 15 minutes of the next class going over the wave equation derivation step-by-step.'
    },
    {
      id: 2,
      user: 'Chloe Anderson',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=100',
      text: 'Is the final calculus assignment going to cover polar coordinates integrals?',
      votes: 7,
      voted: false,
      timestamp: '45 mins ago',
      answer: null
    }
  ]
}

const getDb = () => {
  if (!fs.existsSync(dbPath)) {
    fs.writeFileSync(dbPath, JSON.stringify(initialDb, null, 2))
    return initialDb
  }
  try {
    const data = fs.readFileSync(dbPath, 'utf-8')
    return JSON.parse(data)
  } catch {
    return initialDb
  }
}

const saveDb = (data) => {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2))
}

// --- REST Endpoints ---

// Get all students
app.get('/api/students', (req, res) => {
  res.json(getDb().students)
})

// Add new student
app.post('/api/students', (req, res) => {
  const db = getDb()
  const newStudent = req.body
  db.students.push(newStudent)
  saveDb(db)
  res.json(newStudent)
})

// Delete student by ID
app.delete('/api/students/:id', (req, res) => {
  const db = getDb()
  const id = parseInt(req.params.id)
  db.students = db.students.filter(s => s.id !== id)
  saveDb(db)
  res.json({ success: true })
})

// Get all courses
app.get('/api/courses', (req, res) => {
  res.json(getDb().courses)
})

// Toggle course syllabus completion
app.post('/api/courses/:id/syllabus/:chapterId/toggle', (req, res) => {
  const db = getDb()
  const id = parseInt(req.params.id)
  const chapterId = parseInt(req.params.chapterId)
  
  db.courses = db.courses.map(course => {
    if (course.id === id) {
      const updatedSyllabus = course.syllabus.map(chap => {
        if (chap.id === chapterId) {
          return { ...chap, completed: !chap.completed }
        }
        return chap
      })
      return { ...course, syllabus: updatedSyllabus }
    }
    return course
  })
  
  saveDb(db)
  const updatedCourse = db.courses.find(c => c.id === id)
  res.json(updatedCourse)
})

// Get sentiment votes
app.get('/api/sentiment', (req, res) => {
  res.json(getDb().sentimentVotes)
})

// Register sentiment vote
app.post('/api/sentiment/vote', (req, res) => {
  const db = getDb()
  const { type, previousType } = req.body
  
  if (type) {
    db.sentimentVotes[type] = (db.sentimentVotes[type] || 0) + 1
  }
  if (previousType) {
    db.sentimentVotes[previousType] = Math.max(0, (db.sentimentVotes[previousType] || 0) - 1)
  }
  
  saveDb(db)
  res.json(db.sentimentVotes)
})

// Get all Q&A questions
app.get('/api/questions', (req, res) => {
  res.json(getDb().questions)
})

// Add new classroom question
app.post('/api/questions', (req, res) => {
  const db = getDb()
  const newQ = req.body
  db.questions.unshift(newQ)
  saveDb(db)
  res.json(newQ)
})

// Vote on classroom question
app.post('/api/questions/:id/vote', (req, res) => {
  const db = getDb()
  const id = parseInt(req.params.id)
  const { voted } = req.body
  
  db.questions = db.questions.map(q => {
    if (q.id === id) {
      return {
        ...q,
        votes: voted ? q.votes + 1 : Math.max(0, q.votes - 1),
        voted: voted
      }
    }
    return q
  })
  
  saveDb(db)
  const updatedQ = db.questions.find(q => q.id === id)
  res.json(updatedQ)
})

const PORT = 3001
app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`)
})
