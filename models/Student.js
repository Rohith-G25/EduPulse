import mongoose from 'mongoose';

const StudentSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  grade: {
    type: String,
    required: true
  },
  percentage: {
    type: Number,
    required: true
  },
  attendance: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    required: true
  },
  class: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

const Student = mongoose.model('Student', StudentSchema);
export default Student;
