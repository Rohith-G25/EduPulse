import mongoose from 'mongoose';

const EventSchema = new mongoose.Schema({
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
  date: {
    type: String,
    required: true
  },
  time: {
    type: String,
    default: ''
  },
  type: {
    type: String,
    required: true,
    enum: ['Hackathon', 'Workshop', 'Symposium', 'Social', 'Other'],
    default: 'Workshop'
  },
  location: {
    type: String,
    required: true
  },
  organizer: {
    type: String,
    default: 'EduPulse Campus'
  }
}, {
  timestamps: true
});

const Event = mongoose.model('Event', EventSchema);
export default Event;
