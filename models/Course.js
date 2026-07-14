import mongoose from 'mongoose';

const SyllabusChapterSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  completed: {
    type: Boolean,
    default: false
  }
});

const CourseSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true
  },
  enrolled: {
    type: Number,
    required: true
  },
  instructor: {
    type: String,
    required: true
  },
  instructorAvatar: {
    type: String,
    required: true
  },
  syllabus: [SyllabusChapterSchema]
}, {
  timestamps: true
});

const Course = mongoose.model('Course', CourseSchema);
export default Course;
