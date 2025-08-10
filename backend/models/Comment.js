const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  message: {
    type: String,
    required: [true, 'Comment message is required'],
    trim: true,
    maxlength: [1000, 'Comment cannot be more than 1000 characters']
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  bugReport: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'BugReport',
    required: true
  },
  parentComment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comment',
    default: null // For nested comments/replies
  },
  isSolution: {
    type: Boolean,
    default: false // Mark if this comment contains a solution
  },
  isAccepted: {
    type: Boolean,
    default: false // Mark if this solution was accepted
  },
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  dislikes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  edited: {
    type: Boolean,
    default: false
  },
  editedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Indexes for better query performance
commentSchema.index({ bugReport: 1, createdAt: 1 });
commentSchema.index({ user: 1, createdAt: -1 });
commentSchema.index({ parentComment: 1 });

// Virtual for like count
commentSchema.virtual('likeCount').get(function() {
  return this.likes.length;
});

// Virtual for dislike count
commentSchema.virtual('dislikeCount').get(function() {
  return this.dislikes.length;
});

// Virtual for net score
commentSchema.virtual('score').get(function() {
  return this.likes.length - this.dislikes.length;
});

// Method to toggle like
commentSchema.methods.toggleLike = function(userId) {
  const likeIndex = this.likes.indexOf(userId);
  const dislikeIndex = this.dislikes.indexOf(userId);
  
  if (likeIndex > -1) {
    // Remove like
    this.likes.splice(likeIndex, 1);
  } else {
    // Add like and remove dislike if exists
    this.likes.push(userId);
    if (dislikeIndex > -1) {
      this.dislikes.splice(dislikeIndex, 1);
    }
  }
  
  return this.save();
};

// Method to toggle dislike
commentSchema.methods.toggleDislike = function(userId) {
  const dislikeIndex = this.dislikes.indexOf(userId);
  const likeIndex = this.likes.indexOf(userId);
  
  if (dislikeIndex > -1) {
    // Remove dislike
    this.dislikes.splice(dislikeIndex, 1);
  } else {
    // Add dislike and remove like if exists
    this.dislikes.push(userId);
    if (likeIndex > -1) {
      this.likes.splice(likeIndex, 1);
    }
  }
  
  return this.save();
};

// Method to mark as solution
commentSchema.methods.markAsSolution = function() {
  this.isSolution = true;
  return this.save();
};

// Method to accept solution
commentSchema.methods.acceptSolution = function() {
  this.isAccepted = true;
  return this.save();
};

// Pre-save middleware to update bug report comment count
commentSchema.pre('save', async function(next) {
  if (this.isNew) {
    try {
      const BugReport = mongoose.model('BugReport');
      await BugReport.findByIdAndUpdate(
        this.bugReport,
        { $inc: { commentCount: 1 } }
      );
    } catch (error) {
      next(error);
    }
  }
  next();
});

// Pre-remove middleware to update bug report comment count
commentSchema.pre('remove', async function(next) {
  try {
    const BugReport = mongoose.model('BugReport');
    await BugReport.findByIdAndUpdate(
      this.bugReport,
      { $inc: { commentCount: -1 } }
    );
  } catch (error) {
    next(error);
  }
  next();
});

module.exports = mongoose.model('Comment', commentSchema); 