import mongoose from 'mongoose';

const SyllabusChapterSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  completed: {
    type: Boolean,
    default: false
  }
});

const SyllabusModuleSchema = new mongoose.Schema({
  moduleName: {
    type: String,
    required: true
  },
  chapters: [SyllabusChapterSchema]
});

const CourseMaterialSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: ['Note', 'Presentation', 'PDF', 'Video'],
    default: 'PDF'
  },
  url: {
    type: String,
    default: ''
  },
  date: {
    type: String,
    required: true
  }
});

const SubjectSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true
  },
  code: {
    type: String,
    required: true,
    unique: true
  },
  department: {
    type: String,
    required: true
  },
  semester: {
    type: String,
    required: true
  },
  credits: {
    type: Number,
    required: true,
    default: 4
  },
  enrolledCount: {
    type: Number,
    default: 0
  },
  syllabus: [SyllabusModuleSchema],
  materials: [CourseMaterialSchema],
  facultyId: {
    type: Number,
    required: true
  }
}, {
  timestamps: true
});

const Subject = mongoose.model('Subject', SubjectSchema);
export default Subject;
