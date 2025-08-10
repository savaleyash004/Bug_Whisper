const express = require('express');
const { body, validationResult } = require('express-validator');
const Comment = require('../models/Comment');
const BugReport = require('../models/BugReport');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @desc    Get comments for a bug report
// @route   GET /api/comments/bug/:bugId
// @access  Private
router.get('/bug/:bugId', protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const comments = await Comment.find({ bugReport: req.params.bugId })
      .populate('user', 'name email avatar')
      .populate('parentComment')
      .sort({ createdAt: 1 })
      .skip(skip)
      .limit(limit);

    const total = await Comment.countDocuments({ bugReport: req.params.bugId });

    res.json({
      success: true,
      data: {
        comments,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get comments error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching comments'
    });
  }
});

// @desc    Create a new comment
// @route   POST /api/comments
// @access  Private
router.post('/', protect, [
  body('message')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Comment must be between 1 and 1000 characters'),
  body('bugReport')
    .isMongoId()
    .withMessage('Valid bug report ID is required'),
  body('parentComment')
    .optional()
    .isMongoId()
    .withMessage('Valid parent comment ID is required')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { message, bugReport, parentComment } = req.body;

    // Check if bug report exists
    const bugExists = await BugReport.findById(bugReport);
    if (!bugExists) {
      return res.status(404).json({
        success: false,
        message: 'Bug report not found'
      });
    }

    // If parent comment is provided, check if it exists
    if (parentComment) {
      const parentExists = await Comment.findById(parentComment);
      if (!parentExists) {
        return res.status(404).json({
          success: false,
          message: 'Parent comment not found'
        });
      }
    }

    const comment = new Comment({
      message,
      user: req.user.id,
      bugReport,
      parentComment: parentComment || null
    });

    await comment.save();
    await comment.populate('user', 'name email avatar');

    res.status(201).json({
      success: true,
      message: 'Comment created successfully',
      data: { comment }
    });
  } catch (error) {
    console.error('Create comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating comment'
    });
  }
});

// @desc    Update a comment
// @route   PUT /api/comments/:id
// @access  Private
router.put('/:id', protect, [
  body('message')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Comment must be between 1 and 1000 characters')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    // Check authorization
    if (comment.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this comment'
      });
    }

    comment.message = req.body.message;
    comment.edited = true;
    comment.editedAt = new Date();

    await comment.save();
    await comment.populate('user', 'name email avatar');

    res.json({
      success: true,
      message: 'Comment updated successfully',
      data: { comment }
    });
  } catch (error) {
    console.error('Update comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating comment'
    });
  }
});

// @desc    Delete a comment
// @route   DELETE /api/comments/:id
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    // Check authorization
    if (comment.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this comment'
      });
    }

    await Comment.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Comment deleted successfully'
    });
  } catch (error) {
    console.error('Delete comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting comment'
    });
  }
});

// @desc    Toggle like on a comment
// @route   POST /api/comments/:id/like
// @access  Private
router.post('/:id/like', protect, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    await comment.toggleLike(req.user.id);
    await comment.populate('user', 'name email avatar');

    res.json({
      success: true,
      message: 'Like toggled successfully',
      data: { comment }
    });
  } catch (error) {
    console.error('Toggle like error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while toggling like'
    });
  }
});

// @desc    Toggle dislike on a comment
// @route   POST /api/comments/:id/dislike
// @access  Private
router.post('/:id/dislike', protect, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    await comment.toggleDislike(req.user.id);
    await comment.populate('user', 'name email avatar');

    res.json({
      success: true,
      message: 'Dislike toggled successfully',
      data: { comment }
    });
  } catch (error) {
    console.error('Toggle dislike error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while toggling dislike'
    });
  }
});

// @desc    Mark comment as solution
// @route   POST /api/comments/:id/solution
// @access  Private
router.post('/:id/solution', protect, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    // Check if user is the bug report owner or admin
    const bugReport = await BugReport.findById(comment.bugReport);
    if (!bugReport) {
      return res.status(404).json({
        success: false,
        message: 'Bug report not found'
      });
    }

    if (bugReport.submittedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to mark this as solution'
      });
    }

    await comment.markAsSolution();
    await comment.populate('user', 'name email avatar');

    res.json({
      success: true,
      message: 'Comment marked as solution',
      data: { comment }
    });
  } catch (error) {
    console.error('Mark solution error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while marking solution'
    });
  }
});

module.exports = router; 