import mongoose from 'mongoose';

const QuestionSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true
  },
  user: {
    type: String,
    required: true
  },
  avatar: {
    type: String,
    required: true
  },
  text: {
    type: String,
    required: true
  },
  votes: {
    type: Number,
    default: 0
  },
  voted: {
    type: Boolean,
    default: false
  },
  timestamp: {
    type: String,
    required: true
  },
  answer: {
    type: String,
    default: null
  }
}, {
  timestamps: true
});

const Question = mongoose.model('Question', QuestionSchema);
export default Question;
