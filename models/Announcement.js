import mongoose from 'mongoose';

const AnnouncementSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true
  },
  content: {
    type: String,
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: ['Circular', 'Department', 'Event', 'Urgent'],
    default: 'Circular'
  },
  category: {
    type: String,
    required: true,
    enum: ['Student', 'Faculty', 'All'],
    default: 'All'
  },
  date: {
    type: String,
    required: true
  },
  author: {
    type: String,
    default: 'Campus Administration'
  }
}, {
  timestamps: true
});

const Announcement = mongoose.model('Announcement', AnnouncementSchema);
export default Announcement;
