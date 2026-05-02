const mongoose = require('mongoose');

const articleSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  summary: {
    type: [String],
    default: []
  },
  studentImpact: {
    type: String,
    default: ''
  },
  category: {
    type: String,
    required: true,
    enum: ['Technology', 'Internships', 'Startups', 'Exams', 'AI', 'Finance', 'Career', 'Education', 'General']
  },
  tags: {
    type: [String],
    default: []
  },
  source: {
    type: String,
    default: ''
  },
  sourceUrl: {
    type: String,
    default: ''
  },
  aiProcessed: {
    type: Boolean,
    default: false
  },
  relevantBranches: {
    type: [String],
    default: []
  },
  relevantGoals: {
    type: [String],
    default: []
  }
}, {
  timestamps: true
});

// Index for efficient querying
articleSchema.index({ category: 1, createdAt: -1 });
articleSchema.index({ tags: 1 });
articleSchema.index({ relevantBranches: 1 });

module.exports = mongoose.model('Article', articleSchema);
