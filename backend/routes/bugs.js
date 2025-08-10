const express = require('express');
const { body, validationResult } = require('express-validator');
const BugReport = require('../models/BugReport');
const { protect, developerOrAdmin, optionalAuth } = require('../middleware/auth');
const { analyzeBug, suggestTags, GeminiError } = require('../services/geminiService');

const router = express.Router();

// @desc    Submit a new bug report with AI analysis
// @route   POST /api/bugs
// @access  Private
router.post('/', protect, [
  body('title')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Title must be between 5 and 200 characters'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),
  body('stackTrace')
    .trim()
    .isLength({ min: 5, max: 5000 })
    .withMessage('Stack trace must be between 5 and 5000 characters'),
  body('code')
    .optional()
    .trim()
    .isLength({ max: 10000 })
    .withMessage('Code cannot exceed 10000 characters'),
  body('language')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Language cannot exceed 50 characters'),
  body('framework')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Framework cannot exceed 100 characters'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Priority must be low, medium, high, or critical')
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

    const {
      title,
      description,
      stackTrace,
      code,
      language,
      framework,
      priority = 'medium'
    } = req.body;

    // Create bug report with initial status
    const bugReport = new BugReport({
      title,
      description,
      stackTrace,
      code,
      language,
      framework,
      priority,
      submittedBy: req.user.id,
      status: 'analyzing'
    });

    // Save the bug report first
    await bugReport.save();

    try {
      // Perform AI analysis
      const aiAnalysis = await analyzeBug({
        title,
        description,
        stackTrace,
        code,
        language,
        framework
      });

      // Suggest tags
      const suggestedTags = await suggestTags({
        title,
        description,
        language,
        framework
      });

      // Update bug report with AI analysis
      bugReport.aiAnalysis = {
        reproductionSteps: aiAnalysis.reproductionSteps,
        rootCause: aiAnalysis.rootCause,
        patch: aiAnalysis.patch,
        testCases: aiAnalysis.testCases,
        confidence: aiAnalysis.confidence,
        analyzedAt: new Date()
      };

      bugReport.tags = suggestedTags;
      bugReport.status = 'open';

      await bugReport.save();

      // Populate user data for response
      await bugReport.populate('submittedBy', 'name email');

      res.status(201).json({
        success: true,
        message: 'Bug report submitted and analyzed successfully',
        data: { 
          bugReport,
          analysisSummary: {
            confidence: aiAnalysis.confidence,
            hasRootCause: !!aiAnalysis.rootCause,
            hasPatch: !!aiAnalysis.patch,
            stepsCount: aiAnalysis.reproductionSteps.length,
            testCasesCount: aiAnalysis.testCases.length
          },
          submittedBy: {
            id: req.user.id,
            name: req.user.name,
            email: req.user.email
          },
          submissionTime: new Date().toISOString()
        }
      });

    } catch (aiError) {
      // If AI analysis fails, still save the bug report but mark as failed
      bugReport.status = 'open';
      bugReport.aiAnalysis = {
        reproductionSteps: [],
        rootCause: 'AI analysis failed. Please try again later.',
        patch: '',
        testCases: [],
        confidence: 0,
        analyzedAt: new Date()
      };

      await bugReport.save();
      await bugReport.populate('submittedBy', 'name email');

      res.status(201).json({
        success: true,
        message: 'Bug report submitted but AI analysis failed',
        warning: aiError.message,
        data: { 
          bugReport,
          analysisSummary: {
            confidence: 0,
            hasRootCause: false,
            hasPatch: false,
            stepsCount: 0,
            testCasesCount: 0,
            error: aiError.message
          },
          submittedBy: {
            id: req.user.id,
            name: req.user.name,
            email: req.user.email
          },
          submissionTime: new Date().toISOString()
        }
      });
    }

  } catch (error) {
    console.error('Submit bug error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while submitting bug report'
    });
  }
});

// @desc    Get all bug reports (with filtering and pagination)
// @route   GET /api/bugs
// @access  Private
router.get('/', optionalAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build filter object
    const filter = {};
    
    if (req.query.status) {
      filter.status = req.query.status;
    }
    
    if (req.query.priority) {
      filter.priority = req.query.priority;
    }
    
    if (req.query.language) {
      filter.language = { $regex: req.query.language, $options: 'i' };
    }
    
    if (req.query.framework) {
      filter.framework = { $regex: req.query.framework, $options: 'i' };
    }
    
    if (req.query.tags) {
      filter.tags = { $in: req.query.tags.split(',') };
    }

    // If not admin, only show user's own bugs
    if (req.user && req.user.role !== 'admin') {
      filter.submittedBy = req.user.id;
    }

    const bugs = await BugReport.find(filter)
      .populate('submittedBy', 'name email')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await BugReport.countDocuments(filter);

    res.json({
      success: true,
      data: {
        bugs,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get bugs error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching bug reports'
    });
  }
});

// @desc    Get bug report by ID
// @route   GET /api/bugs/:id
// @access  Private
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const bugReport = await BugReport.findById(req.params.id)
      .populate('submittedBy', 'name email')
      .populate('assignedTo', 'name email')
      .populate('resolvedBy', 'name email');

    if (!bugReport) {
      return res.status(404).json({
        success: false,
        message: 'Bug report not found'
      });
    }

    // Check authorization
    if (req.user && req.user.role !== 'admin' && bugReport.submittedBy._id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this bug report'
      });
    }

    // Increment view count if user is authenticated
    if (req.user) {
      await bugReport.incrementViewCount();
    }

    res.json({
      success: true,
      data: { bugReport }
    });
  } catch (error) {
    console.error('Get bug error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching bug report'
    });
  }
});

// @desc    Get bugs by user ID (current user's bugs)
// @route   GET /api/bugs/user/my-bugs
// @access  Private
router.get('/user/my-bugs', protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Get bugs submitted by the current user
    const bugs = await BugReport.find({ submittedBy: req.user.id })
      .populate('submittedBy', 'name email')
      .populate('assignedTo', 'name email')
      .populate('resolvedBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await BugReport.countDocuments({ submittedBy: req.user.id });

    // Calculate statistics
    const stats = await BugReport.aggregate([
      { $match: { submittedBy: req.user._id } },
      {
        $group: {
          _id: null,
          totalBugs: { $sum: 1 },
          openBugs: { $sum: { $cond: [{ $eq: ['$status', 'open'] }, 1, 0] } },
          resolvedBugs: { $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] } },
          criticalBugs: { $sum: { $cond: [{ $eq: ['$priority', 'critical'] }, 1, 0] } },
          highPriorityBugs: { $sum: { $cond: [{ $eq: ['$priority', 'high'] }, 1, 0] } }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        bugs,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        },
        statistics: stats[0] || {
          totalBugs: 0,
          openBugs: 0,
          resolvedBugs: 0,
          criticalBugs: 0,
          highPriorityBugs: 0
        }
      }
    });
  } catch (error) {
    console.error('Get user bugs error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user bug reports'
    });
  }
});

// @desc    Update bug report
// @route   PUT /api/bugs/:id
// @access  Private
router.put('/:id', protect, [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Title must be between 5 and 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),
  body('status')
    .optional()
    .isIn(['open', 'resolved', 'closed'])
    .withMessage('Status must be open, resolved, or closed'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Priority must be low, medium, high, or critical')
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

    const bugReport = await BugReport.findById(req.params.id);

    if (!bugReport) {
      return res.status(404).json({
        success: false,
        message: 'Bug report not found'
      });
    }

    // Check authorization
    if (req.user.role !== 'admin' && bugReport.submittedBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this bug report'
      });
    }

    // Update fields
    const updateFields = {};
    if (req.body.title) updateFields.title = req.body.title;
    if (req.body.description) updateFields.description = req.body.description;
    if (req.body.priority) updateFields.priority = req.body.priority;
    if (req.body.tags) updateFields.tags = req.body.tags;

    // Handle status change
    if (req.body.status) {
      updateFields.status = req.body.status;
      if (req.body.status === 'resolved') {
        updateFields.resolvedAt = new Date();
        updateFields.resolvedBy = req.user.id;
      }
    }

    const updatedBug = await BugReport.findByIdAndUpdate(
      req.params.id,
      updateFields,
      { new: true, runValidators: true }
    )
    .populate('submittedBy', 'name email')
    .populate('assignedTo', 'name email')
    .populate('resolvedBy', 'name email');

    res.json({
      success: true,
      message: 'Bug report updated successfully',
      data: { bugReport: updatedBug }
    });
  } catch (error) {
    console.error('Update bug error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating bug report'
    });
  }
});

// @desc    Delete bug report
// @route   DELETE /api/bugs/:id
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const bugReport = await BugReport.findById(req.params.id);

    if (!bugReport) {
      return res.status(404).json({
        success: false,
        message: 'Bug report not found'
      });
    }

    // Check authorization
    if (req.user.role !== 'admin' && bugReport.submittedBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this bug report'
      });
    }

    await BugReport.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Bug report deleted successfully'
    });
  } catch (error) {
    console.error('Delete bug error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting bug report'
    });
  }
});

// @desc    Re-analyze bug with AI
// @route   POST /api/bugs/:id/reanalyze
// @access  Private
router.post('/:id/reanalyze', protect, async (req, res) => {
  try {
    const bugReport = await BugReport.findById(req.params.id);

    if (!bugReport) {
      return res.status(404).json({
        success: false,
        message: 'Bug report not found'
      });
    }

    // Check authorization
    if (req.user.role !== 'admin' && bugReport.submittedBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to re-analyze this bug report'
      });
    }

    // Update status to analyzing
    bugReport.status = 'analyzing';
    await bugReport.save();

    try {
      // Perform AI analysis
      const aiAnalysis = await analyzeBug({
        title: bugReport.title,
        description: bugReport.description,
        stackTrace: bugReport.stackTrace,
        code: bugReport.code,
        language: bugReport.language,
        framework: bugReport.framework
      });

      // Update bug report with new AI analysis
      bugReport.aiAnalysis = {
        reproductionSteps: aiAnalysis.reproductionSteps,
        rootCause: aiAnalysis.rootCause,
        patch: aiAnalysis.patch,
        testCases: aiAnalysis.testCases,
        confidence: aiAnalysis.confidence,
        analyzedAt: new Date()
      };

      bugReport.status = 'open';
      await bugReport.save();

      await bugReport.populate('submittedBy', 'name email');

      res.json({
        success: true,
        message: 'Bug re-analyzed successfully',
        data: { bugReport }
      });

    } catch (aiError) {
      bugReport.status = 'open';
      await bugReport.save();

      res.status(500).json({
        success: false,
        message: 'AI analysis failed',
        error: aiError.message
      });
    }

  } catch (error) {
    console.error('Re-analyze bug error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while re-analyzing bug'
    });
  }
});

// @desc    Get bug statistics
// @route   GET /api/bugs/stats/overview
// @access  Private
router.get('/stats/overview', protect, async (req, res) => {
  try {
    const filter = {};
    
    // If not admin, only show user's own stats
    if (req.user.role !== 'admin') {
      filter.submittedBy = req.user.id;
    }

    const [
      totalBugs,
      openBugs,
      resolvedBugs,
      analyzingBugs,
      avgConfidence
    ] = await Promise.all([
      BugReport.countDocuments(filter),
      BugReport.countDocuments({ ...filter, status: 'open' }),
      BugReport.countDocuments({ ...filter, status: 'resolved' }),
      BugReport.countDocuments({ ...filter, status: 'analyzing' }),
      BugReport.aggregate([
        { $match: filter },
        { $group: { _id: null, avgConfidence: { $avg: '$aiAnalysis.confidence' } } }
      ])
    ]);

    const avgConfidenceValue = avgConfidence.length > 0 ? Math.round(avgConfidence[0].avgConfidence) : 0;

    res.json({
      success: true,
      data: {
        stats: {
          totalBugs,
          openBugs,
          resolvedBugs,
          analyzingBugs,
          avgConfidence: avgConfidenceValue,
          resolutionRate: totalBugs > 0 ? ((resolvedBugs / totalBugs) * 100).toFixed(1) : 0
        }
      }
    });
  } catch (error) {
    console.error('Get bug stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching bug statistics'
    });
  }
});

// @desc    Get user bug statistics
// @route   GET /api/bugs/user/statistics
// @access  Private
router.get('/user/statistics', protect, async (req, res) => {
  try {
    // Get comprehensive statistics for the user's bugs
    const stats = await BugReport.aggregate([
      { $match: { submittedBy: req.user._id } },
      {
        $group: {
          _id: null,
          totalBugs: { $sum: 1 },
          openBugs: { $sum: { $cond: [{ $eq: ['$status', 'open'] }, 1, 0] } },
          analyzingBugs: { $sum: { $cond: [{ $eq: ['$status', 'analyzing'] }, 1, 0] } },
          resolvedBugs: { $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] } },
          closedBugs: { $sum: { $cond: [{ $eq: ['$status', 'closed'] }, 1, 0] } },
          criticalBugs: { $sum: { $cond: [{ $eq: ['$priority', 'critical'] }, 1, 0] } },
          highPriorityBugs: { $sum: { $cond: [{ $eq: ['$priority', 'high'] }, 1, 0] } },
          mediumPriorityBugs: { $sum: { $cond: [{ $eq: ['$priority', 'medium'] }, 1, 0] } },
          lowPriorityBugs: { $sum: { $cond: [{ $eq: ['$priority', 'low'] }, 1, 0] } },
          totalViews: { $sum: '$viewCount' },
          totalComments: { $sum: '$commentCount' },
          avgConfidence: { $avg: '$aiAnalysis.confidence' },
          bugsWithAI: { $sum: { $cond: [{ $gt: ['$aiAnalysis.confidence', 0] }, 1, 0] } }
        }
      }
    ]);

    // Get bugs by language
    const languageStats = await BugReport.aggregate([
      { $match: { submittedBy: req.user._id } },
      { $group: { _id: '$language', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Get recent bugs (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const recentBugs = await BugReport.countDocuments({
      submittedBy: req.user._id,
      createdAt: { $gte: sevenDaysAgo }
    });

    const result = stats[0] || {
      totalBugs: 0,
      openBugs: 0,
      analyzingBugs: 0,
      resolvedBugs: 0,
      closedBugs: 0,
      criticalBugs: 0,
      highPriorityBugs: 0,
      mediumPriorityBugs: 0,
      lowPriorityBugs: 0,
      totalViews: 0,
      totalComments: 0,
      avgConfidence: 0,
      bugsWithAI: 0
    };

    res.json({
      success: true,
      data: {
        overview: {
          ...result,
          recentBugs,
          avgConfidence: Math.round(result.avgConfidence || 0)
        },
        byLanguage: languageStats,
        user: {
          id: req.user.id,
          name: req.user.name,
          email: req.user.email
        }
      }
    });
  } catch (error) {
    console.error('Get user statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user statistics'
    });
  }
});

module.exports = router; 