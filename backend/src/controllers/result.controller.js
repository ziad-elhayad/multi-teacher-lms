import Result from '../models/Result.model.js';
import Course from '../models/Course.model.js';
import Progress from '../models/Progress.model.js';
import Exam from '../models/Exam.model.js';
import mongoose from 'mongoose';
import { AppError, sendSuccess } from '../utils/apiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

// ─── GET /results/my ──────────────────────────────────────────────────────────
export const getMyResults = asyncHandler(async (req, res) => {
  const results = await Result.find({ student: req.user.id })
    .populate('exam', 'title passingScore')
    .populate('course', 'title')
    .sort({ completedAt: -1 })
    .lean();

  sendSuccess(res, 200, { results });
});

// ─── GET /results/course/:courseId  (teacher) ─────────────────────────────────
export const getCourseResults = asyncHandler(async (req, res, next) => {
  const course = await Course.findById(req.params.courseId);
  if (!course) return next(new AppError('Course not found.', 404));

  if (req.user.role === 'teacher' && course.teacher.toString() !== req.user.id.toString()) {
    return next(new AppError('You are not authorized to view these results.', 403));
  }

  const results = await Result.find({ course: req.params.courseId, teacher: req.user.role === 'admin' ? course.teacher : req.user.id })
    .populate('student', 'name email level')
    .populate('exam', 'title passingScore')
    .sort({ completedAt: -1 })
    .lean();

  sendSuccess(res, 200, { results });
});

// ─── GET /results/exam/:examId/all (teacher) ──────────────────────────────────
export const getExamResults = asyncHandler(async (req, res, next) => {
  // Verify teacher owns this exam
  const exam = await Exam.findById(req.params.examId);
  if (!exam) return next(new AppError('Exam not found.', 404));
  
  if (req.user.role === 'teacher' && exam.teacher.toString() !== req.user.id.toString()) {
    return next(new AppError('You are not authorized to view these results.', 403));
  }

  const results = await Result.find({ exam: req.params.examId, teacher: req.user.role === 'admin' ? exam.teacher : req.user.id })
    .populate('student', 'name email level')
    .sort({ completedAt: -1 })
    .lean();

  sendSuccess(res, 200, { results });
});

// ─── GET /results/leaderboard ────────────────────────────────────────────────
export const getLeaderboard = asyncHandler(async (req, res) => {
  // Get leaderboard only for this student's teacher's exams
  const studentProgress = await Progress.find({ student: req.user.id }).select('teacher').lean();
  const teacherIds = [...new Set(studentProgress.map(p => p.teacher.toString()))];
  
  if (teacherIds.length === 0) {
    return sendSuccess(res, 200, { leaderboard: [] });
  }

  const leaderboard = await Result.aggregate([
    {
      $match: {
        teacher: { $in: teacherIds.map(id => new mongoose.Types.ObjectId(id)) },
        status: 'completed'
      }
    },
    {
      $group: {
        _id: '$student',
        avgScore: { $avg: '$score' },
        totalExams: { $sum: 1 },
        totalPoints: { $sum: '$earnedPoints' },
        lastActivity: { $max: '$completedAt' }
      }
    },
    { $sort: { avgScore: -1, totalPoints: -1 } },
    { $limit: 20 },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'studentInfo'
      }
    },
    { $unwind: '$studentInfo' },
    {
      $match: {
        'studentInfo.level': req.user.level 
      }
    },
    {
      $project: {
        _id: 1,
        avgScore: { $round: ['$avgScore', 1] },
        totalExams: 1,
        totalPoints: 1,
        name: '$studentInfo.name',
        avatar: '$studentInfo.avatar',
        level: '$studentInfo.level'
      }
    }
  ]);

  sendSuccess(res, 200, { leaderboard });
});

// ─── GET /results/:id ─────────────────────────────────────────────────────────
export const getResult = asyncHandler(async (req, res, next) => {
  const result = await Result.findById(req.params.id)
    .populate('exam', 'title questions passingScore showCorrectAnswers')
    .populate('course', 'title')
    .populate('student', 'name email level')
    .lean();

  if (!result) return next(new AppError('Result not found.', 404));

  const isOwner = result.student._id.toString() === req.user.id.toString();
  const isTeacher = result.teacher.toString() === req.user.id.toString();

  if (!isOwner && !isTeacher && req.user.role !== 'admin') {
    return next(new AppError('Access denied.', 403));
  }

  sendSuccess(res, 200, { result });
});

// ─── GET /results/exam/:examId  — student gets their latest result for an exam ─
export const getResultByExam = asyncHandler(async (req, res, next) => {
  const result = await Result.findOne({
    student: req.user.id,
    exam: req.params.examId,
    status: 'completed',
  })
    .populate('exam', 'title questions passingScore')
    .sort({ completedAt: -1 })
    .lean();

  if (!result) return next(new AppError('No result found for this exam.', 404));

  const fullResult = {
    ...result,
    examQuestions: result.exam?.questions ?? [],
  };

  sendSuccess(res, 200, { result: fullResult });
});

// ─── PATCH /results/:id/grade (teacher) ──────────────────────────────────────
export const gradeResult = asyncHandler(async (req, res, next) => {
  const { grades } = req.body; 

  const result = await Result.findById(req.params.id).populate('exam');
  if (!result) return next(new AppError('Result not found.', 404));

  if (result.course) {
    const course = await Course.findById(result.course);
    if (course && course.teacher.toString() !== req.user.id.toString() && req.user.role !== 'admin') {
      return next(new AppError('Access denied.', 403));
    }
  } else if (req.user.role !== 'teacher' && req.user.role !== 'admin') {
     return next(new AppError('Access denied.', 403));
  }

  if (grades && Array.isArray(grades)) {
    grades.forEach(grade => {
      const answer = result.answers.find(a => a.questionId.toString() === grade.questionId.toString());
      if (answer) {
        answer.pointsEarned = grade.pointsEarned;
        answer.isCorrect = grade.isCorrect;
      }
    });
  }

  const totalEarned = result.answers.reduce((acc, curr) => acc + (curr.pointsEarned || 0), 0);
  const totalPoints = result.totalPoints || result.exam.questions.reduce((acc, q) => acc + (q.points || 0), 0);
  
  result.earnedPoints = totalEarned;
  result.score = totalPoints > 0 ? Math.round((totalEarned / totalPoints) * 100) : 0;
  result.passed = result.score >= (result.exam.passingScore || 50);

  await result.save();

  sendSuccess(res, 200, { result });
});
