import mongoose from 'mongoose';

const TimeSlotSchema = new mongoose.Schema({
  time: {
    type: String,
    required: true
  },
  subject: {
    type: String,
    required: true
  },
  instructor: {
    type: String,
    required: true
  },
  room: {
    type: String,
    required: true
  },
  class: {
    type: String,
    default: ''
  }
});

const TimetableSchema = new mongoose.Schema({
  role: {
    type: String,
    required: true,
    enum: ['student', 'faculty']
  },
  roleId: {
    type: Number,
    required: true
  },
  day: {
    type: String,
    required: true,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  },
  slots: [TimeSlotSchema]
}, {
  timestamps: true
});

const Timetable = mongoose.model('Timetable', TimetableSchema);
export default Timetable;
