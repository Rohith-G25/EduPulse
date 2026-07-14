import mongoose from 'mongoose';

const AssignmentSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  courseId: {
    type: Number,
    required: true
  },
  courseTitle: {
    type: String,
    required: true
  },
  dueDate: {
    type: String,
    required: true
  },
  totalPoints: {
    type: Number,
    default: 100
  },
  status: {
    type: String,
    required: true,
    enum: ['Pending', 'Submitted', 'Graded'],
    default: 'Pending'
  },
  submissionText: {
    type: String,
    default: ''
  },
  submittedAt: {
    type: String,
    default: ''
  },
  grade: {
    type: String,
    default: ''
  },
  pointsAwarded: {
    type: Number,
    default: null
  },
  feedback: {
    type: String,
    default: ''
  },
  studentId: {
    type: Number,
    required: true
  },
  facultyId: {
    type: Number,
    required: true
  }
}, {
  timestamps: true
});

const Assignment = mongoose.model('Assignment', AssignmentSchema);
export default Assignment;
