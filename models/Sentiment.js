import mongoose from 'mongoose';

const SentimentSchema = new mongoose.Schema({
  Excited: {
    type: Number,
    default: 0
  },
  Focused: {
    type: Number,
    default: 0
  },
  Confused: {
    type: Number,
    default: 0
  },
  Bored: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

const Sentiment = mongoose.model('Sentiment', SentimentSchema);
export default Sentiment;
