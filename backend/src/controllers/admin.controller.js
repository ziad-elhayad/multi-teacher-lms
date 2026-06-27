import User from '../models/User.model.js';
import Course from '../models/Course.model.js';
import Exam from '../models/Exam.model.js';
import Result from '../models/Result.model.js';
import Progress from '../models/Progress.model.js';
import mongoose from 'mongoose';
import { AppError, sendSuccess } from '../utils/apiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

// ─── GET /admin/dashboard (Admin: Platform Statistics) ──────────────────────
export const getDashboard = asyncHandler(async (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return next(new AppError('Only admins can access dashboard.', 403));
  }

  const [
    teacherCount,
    activeTeachers,
    studentCount,
    courseCount,
    examCount,
    totalSubscriptions,
    activeSubscriptions,
    suspendedTeachers,
    platformStats,
  ] = await Promise.all([
    User.countDocuments({ role: 'teacher' }),
    User.countDocuments({ role: 'teacher', subscriptionStatus: 'active', isActive: true }),
    User.countDocuments({ role: 'student' }),
    Course.countDocuments(),
    Exam.countDocuments(),
    User.countDocuments({ role: 'teacher' }),
    User.countDocuments({ role: 'teacher', subscriptionStatus: 'active' }),
    User.countDocuments({ role: 'teacher', subscriptionStatus: 'suspended' }),
    Result.aggregate([
      {
        $group: {
          _id: null,
          totalExams: { $sum: 1 },
          avgScore: { $avg: '$score' },
          passedCount: { $sum: { $cond: [{ $gte: ['$passed', true] }, 1, 0] } },
        }
      }
    ]),
  ]);

  const stats = platformStats[0] || {
    totalExams: 0,
    avgScore: 0,
    passedCount: 0,
  };

  sendSuccess(res, 200, {
    dashboard: {
      teachers: {
        total: teacherCount,
        active: activeTeachers,
        suspended: suspendedTeachers,
      },
      students: {
        total: studentCount,
      },
      content: {
        courses: courseCount,
        exams: examCount,
      },
      subscriptions: {
        total: totalSubscriptions,
        active: activeSubscriptions,
      },
      exams: {
        total: stats.totalExams,
        avgScore: Math.round(stats.avgScore * 100) / 100,
        passedCount: stats.passedCount,
      },
    }
  });
});

// ─── GET /admin/statistics/teachers (Admin: Teacher Statistics) ───────────────
export const getTeacherStatistics = asyncHandler(async (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return next(new AppError('Only admins can access statistics.', 403));
  }

  const stats = await User.aggregate([
    { $match: { role: 'teacher' } },
    {
      $group: {
        _id: '$subscriptionStatus',
        count: { $sum: 1 },
      }
    },
    { $sort: { _id: 1 } }
  ]);

  const teacherDetails = await User.aggregate([
    { $match: { role: 'teacher' } },
    {
      $lookup: {
        from: 'courses',
        localField: '_id',
        foreignField: 'teacher',
        as: 'courses'
      }
    },
    {
      $lookup: {
        from: 'progresses',
        let: { courseIds: '$courses._id' },
        pipeline: [
          { $match: { $expr: { $in: ['$course', '$$courseIds'] } } },
          { $group: { _id: '$student' } }
        ],
        as: 'students'
      }
    },
    {
      $project: {
        name: 1,
        email: 1,
        subscriptionStatus: 1,
        subscriptionExpiry: 1,
        courseCount: { $size: '$courses' },
        studentCount: { $size: '$students' },
        createdAt: 1,
      }
    },
    { $sort: { createdAt: -1 } }
  ]);

  sendSuccess(res, 200, {
    statistics: {
      bySubscription: stats,
      details: teacherDetails,
    }
  });
});

// ─── GET /admin/statistics/students (Admin: Student Statistics) ───────────────
export const getStudentStatistics = asyncHandler(async (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return next(new AppError('Only admins can access statistics.', 403));
  }

  const stats = await User.aggregate([
    { $match: { role: 'student' } },
    {
      $group: {
        _id: '$level',
        count: { $sum: 1 },
      }
    },
    { $sort: { _id: 1 } }
  ]);

  const activityStats = await Progress.aggregate([
    {
      $group: {
        _id: null,
        totalEnrolled: { $sum: 1 },
        enrolledUnique: { $addToSet: '$student' },
        completedCourses: { $sum: { $cond: [{ $eq: ['$isCompleted', true] }, 1, 0] } },
      }
    }
  ]);

  const activity = activityStats[0] || {
    totalEnrolled: 0,
    enrolledUnique: [],
    completedCourses: 0,
  };

  sendSuccess(res, 200, {
    statistics: {
      byLevel: stats,
      activity: {
        totalEnrollments: activity.totalEnrolled,
        uniqueStudents: activity.enrolledUnique.length,
        completedCourses: activity.completedCourses,
      }
    }
  });
});

// ─── GET /admin/statistics/revenue (Admin: Revenue Statistics) ────────────────
export const getRevenueStatistics = asyncHandler(async (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return next(new AppError('Only admins can access statistics.', 403));
  }

  const subscriptionStats = await User.aggregate([
    { $match: { role: 'teacher', subscriptionStatus: 'active' } },
    {
      $group: {
        _id: null,
        activeSubscriptions: { $sum: 1 },
      }
    }
  ]);

  const subs = subscriptionStats[0] || { activeSubscriptions: 0 };

  sendSuccess(res, 200, {
    statistics: {
      subscriptions: {
        active: subs.activeSubscriptions,
      },
      // This can be extended to track actual payments from a Subscription model
    }
  });
});

// ─── GET /admin/statistics/exams (Admin: Exam Statistics) ────────────────────
export const getExamStatistics = asyncHandler(async (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return next(new AppError('Only admins can access statistics.', 403));
  }

  const stats = await Result.aggregate([
    {
      $group: {
        _id: null,
        totalAttempts: { $sum: 1 },
        avgScore: { $avg: '$score' },
        passedCount: { $sum: { $cond: ['$passed', 1, 0] } },
        failedCount: { $sum: { $cond: ['$passed', 0, 1] } },
      }
    }
  ]);

  const examBreakdown = await Exam.aggregate([
    {
      $lookup: {
        from: 'results',
        localField: '_id',
        foreignField: 'exam',
        as: 'results'
      }
    },
    {
      $group: {
        _id: '$title',
        attempts: { $sum: { $size: '$results' } },
        avgScore: { $avg: { $avg: '$results.score' } },
        passRate: {
          $avg: {
            $cond: [
              { $gt: [{ $size: '$results' }, 0] },
              {
                $multiply: [
                  {
                    $divide: [
                      { $sum: { $cond: [{ $eq: [{ $arrayElemAt: ['$results.passed', 0] }, true] }, 1, 0] } },
                      { $size: '$results' }
                    ]
                  },
                  100
                ]
              },
              0
            ]
          }
        }
      }
    },
    { $sort: { attempts: -1 } },
    { $limit: 10 }
  ]);

  const overall = stats[0] || {
    totalAttempts: 0,
    avgScore: 0,
    passedCount: 0,
    failedCount: 0,
  };

  sendSuccess(res, 200, {
    statistics: {
      overall: {
        totalAttempts: overall.totalAttempts,
        avgScore: Math.round(overall.avgScore * 100) / 100,
        passedCount: overall.passedCount,
        failedCount: overall.failedCount,
        passRate: overall.totalAttempts > 0 
          ? Math.round((overall.passedCount / overall.totalAttempts) * 10000) / 100
          : 0,
      },
      topExams: examBreakdown,
    }
  });
});

// ─── GET /admin/subscription-expiry (Admin: Check Expiring Subscriptions) ────
export const getExpiringSubscriptions = asyncHandler(async (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return next(new AppError('Only admins can access this.', 403));
  }

  const daysAhead = parseInt(req.query.days || 7, 10);
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() + daysAhead);

  const expiringTeachers = await User.find({
    role: 'teacher',
    subscriptionExpiry: {
      $gte: new Date(),
      $lte: cutoffDate
    },
    subscriptionStatus: { $in: ['active', 'trial'] }
  })
    .select('name email subscriptionExpiry subscriptionStatus')
    .sort({ subscriptionExpiry: 1 })
    .lean();

  sendSuccess(res, 200, {
    expiringTeachers,
    expiringIn: `${daysAhead} days`,
  });
});
