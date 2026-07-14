import mongoose from 'mongoose';

const ClassScheduleSlotSchema = new mongoose.Schema({
  day: {
    type: String,
    required: true,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  },
  time: {
    type: String,
    required: true
  },
  room: {
    type: String,
    required: true
  }
});

const ClassSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  department: {
    type: String,
    required: true
  },
  semester: {
    type: String,
    required: true
  },
  section: {
    type: String,
    required: true
  },
  subjectId: {
    type: Number,
    required: true
  },
  subjectName: {
    type: String,
    required: true
  },
  strength: {
    type: Number,
    default: 0
  },
  academicYear: {
    type: String,
    required: true
  },
  timetable: [ClassScheduleSlotSchema],
  classroom: {
    type: String,
    required: true
  },
  credits: {
    type: Number,
    required: true,
    default: 4
  },
  students: {
    type: [Number],
    default: []
  }
}, {
  timestamps: true
});

const Class = mongoose.model('Class', ClassSchema);
export default Class;
