const mongoose = require('mongoose');

const bugReportSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Bug title is required'],
    trim: true,
    maxlength: [200, 'Title cannot be more than 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Bug description is required'],
    trim: true,
    maxlength: [2000, 'Description cannot be more than 2000 characters']
  },
  code: {
    type: String,
    trim: true,
    maxlength: [10000, 'Code cannot be more than 10000 characters']
  },
  stackTrace: {
    type: String,
    required: [true, 'Stack trace is required'],
    trim: true,
    maxlength: [5000, 'Stack trace cannot be more than 5000 characters']
  },
  language: {
    type: String,
    trim: true,
    maxlength: [50, 'Language cannot be more than 50 characters']
  },
  framework: {
    type: String,
    trim: true,
    maxlength: [100, 'Framework cannot be more than 100 characters']
  },
  status: {
    type: String,
    enum: ['open', 'analyzing', 'resolved', 'closed'],
    default: 'open'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [30, 'Tag cannot be more than 30 characters']
  }],
  // AI Analysis Results
  aiAnalysis: {
    reproductionSteps: [{
      type: String,
      trim: true
    }],
    rootCause: {
      type: String,
      trim: true,
      maxlength: [2000, 'Root cause cannot be more than 2000 characters']
    },
    patch: {
      type: String,
      trim: true,
      maxlength: [5000, 'Patch cannot be more than 5000 characters']
    },
    testCases: [{
      type: String,
      trim: true
    }],
    confidence: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    analyzedAt: {
      type: Date,
      default: null
    }
  },
  // User who submitted the bug
  submittedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Assigned developer (optional)
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  // Resolution tracking
  resolvedAt: {
    type: Date,
    default: null
  },
  resolvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  // Analytics
  viewCount: {
    type: Number,
    default: 0
  },
  commentCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Indexes for better query performance
bugReportSchema.index({ submittedBy: 1, createdAt: -1 });
bugReportSchema.index({ status: 1 });
bugReportSchema.index({ priority: 1 });
bugReportSchema.index({ tags: 1 });
bugReportSchema.index({ language: 1 });
bugReportSchema.index({ framework: 1 });

// Virtual for time since creation
bugReportSchema.virtual('timeSinceCreation').get(function() {
  return Date.now() - this.createdAt;
});

// Virtual for time since resolution
bugReportSchema.virtual('timeSinceResolution').get(function() {
  if (!this.resolvedAt) return null;
  return Date.now() - this.resolvedAt;
});

// Method to mark as resolved
bugReportSchema.methods.markAsResolved = function(userId) {
  this.status = 'resolved';
  this.resolvedAt = new Date();
  this.resolvedBy = userId;
  return this.save();
};

// Method to increment view count
bugReportSchema.methods.incrementViewCount = function() {
  this.viewCount += 1;
  return this.save();
};

// Method to update comment count
bugReportSchema.methods.updateCommentCount = function() {
  return this.model('Comment').countDocuments({ bugReport: this._id })
    .then(count => {
      this.commentCount = count;
      return this.save();
    });
};

// Method to get detailed bug information
bugReportSchema.methods.getDetailedInfo = function() {
  return {
    id: this._id,
    title: this.title,
    description: this.description,
    stackTrace: this.stackTrace,
    code: this.code,
    language: this.language,
    framework: this.framework,
    status: this.status,
    priority: this.priority,
    tags: this.tags,
    aiAnalysis: {
      reproductionSteps: this.aiAnalysis.reproductionSteps,
      rootCause: this.aiAnalysis.rootCause,
      patch: this.aiAnalysis.patch,
      testCases: this.aiAnalysis.testCases,
      confidence: this.aiAnalysis.confidence,
      analyzedAt: this.aiAnalysis.analyzedAt
    },
    submittedBy: this.submittedBy,
    assignedTo: this.assignedTo,
    resolvedAt: this.resolvedAt,
    resolvedBy: this.resolvedBy,
    viewCount: this.viewCount,
    commentCount: this.commentCount,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
    timeSinceCreation: this.timeSinceCreation,
    timeSinceResolution: this.timeSinceResolution
  };
};

module.exports = mongoose.model('BugReport', bugReportSchema); 