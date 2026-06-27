import Course from '../models/Course.model.js';
import mongoose from 'mongoose';
import Exam from '../models/Exam.model.js';
import Result from '../models/Result.model.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

const assertTeacherOwns = (course, user) => {
  if (user.role === 'admin') return;
  const userId = user._id || user;
  if (course.teacher.toString() !== userId.toString()) {
    throw new AppError('You are not the teacher of this course.', 403);
  }
};

// ─── GET /courses/:courseId/exams ─────────────────────────────────────────────
export const getExams = asyncHandler(async (req, res, next) => {
  const course = await Course.findById(req.params.courseId);
  if (!course) return next(new AppError('Course not found.', 404));

  // Students: block access if course level doesn't match theirs
  if (req.user.role === 'student' && course.level !== req.user.level) {
    return sendSuccess(res, 200, { exams: [] });
  }

  const filter = { course: req.params.courseId };
  if (req.user.role === 'student') {
    filter.isPublished = true;
    filter.level = req.user.level; // strict level match
  } else if (req.user.role !== 'teacher' && req.user.role !== 'admin') {
    filter.isPublished = true;
  }

  // Students: select only safe fields; teachers/admins: include question count
  const select =
    req.user.role === 'teacher' || req.user.role === 'admin'
      ? 'title description timeLimit passingScore maxAttempts isPublished level createdAt questions availableFrom availableUntil'
      : 'title description timeLimit passingScore maxAttempts level availableFrom availableUntil';

  const exams = await Exam.find(filter).select(select).lean();

  // Add question count without leaking answers
  const safeExams = exams.map(({ questions, ...e }) => ({
    ...e,
    questionCount: questions?.length ?? 0,
  }));

  sendSuccess(res, 200, { exams: safeExams });
});

// ─── GET /exams (GLOBAL) ──────────────────────────────────────────────────────
export const getGlobalExams = asyncHandler(async (req, res) => {
  let filter = {};

  if (req.user.role === 'teacher') {
    // Teachers see only their own exams
    filter.teacher = req.user.id;
  } else if (req.user.role === 'admin') {
    // Admins see everything — no extra filter
  } else if (req.user.role === 'student') {
    // STRICT: Only exams whose level exactly matches the student's assigned academic level
    if (!req.user.level) return sendSuccess(res, 200, { exams: [] });

    filter = {
      level: req.user.level,  // exact match only — no $or, no fallback
      isPublished: true,
    };
  }

  // Students: select only safe fields; teachers/admins: include question count
  const select =
    req.user.role === 'student'
      ? 'title description course level timeLimit passingScore maxAttempts availableFrom availableUntil'
      : 'title description course level timeLimit passingScore maxAttempts isPublished createdAt questions availableFrom availableUntil';

  const exams = await Exam.find(filter).select(select).populate('course', 'title').lean();

  const safeExams = exams.map(({ questions, ...e }) => ({
    ...e,
    questionCount: questions?.length ?? 0,
  }));

  sendSuccess(res, 200, { exams: safeExams });
});



// ─── GET /exams/:id (student — no answers) ───────────────────────────────────
export const getExam = asyncHandler(async (req, res, next) => {
  const exam = await Exam.findById(req.params.id).lean();

  if (!exam) return next(new AppError('Exam not found.', 404));

  if (!exam.isPublished && req.user.role !== 'teacher' && req.user.role !== 'admin') {
    return next(new AppError('This exam is not available.', 403));
  }

  // STRICT: Students can only access exams that exactly match their level
  if (req.user.role === 'student') {
    if (!req.user.level || exam.level !== req.user.level) {
      return next(new AppError('This exam is not available for your academic level.', 403));
    }
  }

  // Availability window is enforced for students only.
  const now = new Date();
  if (req.user.role === 'student') {
    if (exam.availableFrom && now < new Date(exam.availableFrom)) {
      return next(new AppError('This exam is not available yet.', 403));
    }
    if (exam.availableUntil && now > new Date(exam.availableUntil)) {
      return next(new AppError('This exam has expired.', 403));
    }
  }

  // Strip correct answers for students
  if (req.user.role === 'student') {
    exam.questions = exam.questions.map((question) => {
      const safeQuestion = { ...question };
      delete safeQuestion.correctOptionIndex;
      return safeQuestion;
    });
  }

  // Attach student session info
  let attemptCount = 0;
  let existingSession = null;
  let completedResult = null;

  if (req.user.role === 'student') {
    attemptCount = await Result.countDocuments({ student: req.user.id, exam: exam._id });

    // Check if there's an in-progress session
    existingSession = await Result.findOne({
      student: req.user.id,
      exam: exam._id,
      status: 'in-progress',
    }).select('_id status createdAt').lean();

    // Check if there's a completed result (for review redirect)
    completedResult = await Result.findOne({
      student: req.user.id,
      exam: exam._id,
      status: 'completed',
    }).select('_id score passed completedAt').sort({ completedAt: -1 }).lean();

    // Enforce attempt limit for students
    if (
      !existingSession &&
      exam.maxAttempts !== -1 &&
      typeof exam.maxAttempts === 'number' &&
      attemptCount >= exam.maxAttempts
    ) {
      return next(new AppError('You have already used all allowed attempts for this exam.', 403));
    }
  }

  sendSuccess(res, 200, {
    exam,
    attemptCount,
    existingSession,
    completedResult,
  });
});


// ─── PATCH /exams/:id  (GLOBAL) ───────────────────────────────────────────────
export const updateGlobalExam = asyncHandler(async (req, res, next) => {
  const exam = await Exam.findById(req.params.id);
  if (!exam) return next(new AppError('Exam not found.', 404));

  // Teachers can only edit their own exams (admins can edit all)
  if (req.user.role === 'teacher' && String(exam.teacher) !== String(req.user.id)) {
    return next(new AppError('You are not allowed to edit this exam.', 403));
  }

  const updates = { ...req.body };
  delete updates.teacher;
  delete updates.course;

  const updated = await Exam.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });

  sendSuccess(res, 200, { exam: updated });
});

// ─── DELETE /exams/:id  (GLOBAL) ──────────────────────────────────────────────
export const deleteGlobalExam = asyncHandler(async (req, res, next) => {
  const exam = await Exam.findById(req.params.id);
  if (!exam) return next(new AppError('Exam not found.', 404));

  if (req.user.role === 'teacher' && String(exam.teacher) !== String(req.user.id)) {
    return next(new AppError('You are not allowed to delete this exam.', 403));
  }

  await exam.deleteOne();
  sendSuccess(res, 204, {});
});

// ─── GET /courses/:courseId/exams/:id/full  (teacher — with answers) ──────────
export const getExamFull = asyncHandler(async (req, res, next) => {
  const exam = await Exam.findOne({ _id: req.params.id, course: req.params.courseId });
  if (!exam) return next(new AppError('Exam not found.', 404));

  const course = await Course.findById(req.params.courseId);
  assertTeacherOwns(course, req.user);

  sendSuccess(res, 200, { exam });
});

// ─── POST /courses/:courseId/exams or POST /exams ─────────────────────────────
export const createExam = asyncHandler(async (req, res, next) => {
  const { courseId } = req.params;
  let course = null;
  let level = req.body.level;

  if (courseId) {
    course = await Course.findById(courseId);
    if (!course) return next(new AppError('Course not found.', 404));
    assertTeacherOwns(course, req.user);
    // Inherit level from course if not explicitly provided
    if (!level) level = course.level;
  }

  const examData = {
    ...req.body,
    level,
    course: courseId || null,
    teacher: req.user.id,
  };

  const exam = await Exam.create(examData);

  if (courseId) {
    await Course.findByIdAndUpdate(courseId, { $push: { exams: exam._id } });
  }

  sendSuccess(res, 201, { exam });
});


// ─── PATCH /courses/:courseId/exams/:id ───────────────────────────────────────
export const updateExam = asyncHandler(async (req, res, next) => {
  const exam = await Exam.findOne({ _id: req.params.id, course: req.params.courseId });
  if (!exam) return next(new AppError('Exam not found.', 404));

  const course = await Course.findById(req.params.courseId);
  assertTeacherOwns(course, req.user);

  const updates = { ...req.body };
  delete updates.teacher;
  delete updates.course;

  const updated = await Exam.findByIdAndUpdate(req.params.id, updates, {
    new: true, runValidators: true,
  });

  sendSuccess(res, 200, { exam: updated });
});

// ─── DELETE /courses/:courseId/exams/:id ──────────────────────────────────────
export const deleteExam = asyncHandler(async (req, res, next) => {
  const exam = await Exam.findOne({ _id: req.params.id, course: req.params.courseId });
  if (!exam) return next(new AppError('Exam not found.', 404));

  const course = await Course.findById(req.params.courseId);
  assertTeacherOwns(course, req.user);

  await Promise.all([
    exam.deleteOne(),
    Course.findByIdAndUpdate(req.params.courseId, { $pull: { exams: exam._id } }),
  ]);

  sendSuccess(res, 204, {});
});

// ─── POST /courses/:courseId/exams/:examId/start or POST /exams/:examId/start ──────────
export const startExam = asyncHandler(async (req, res, next) => {
  const exam = await Exam.findOne({ _id: req.params.examId, isPublished: true }).lean();
  if (!exam) return next(new AppError('Exam not found or not available.', 404));

  // Check window
  const now = new Date();
  if (exam.availableFrom && now < new Date(exam.availableFrom))
    return next(new AppError('This exam is not available yet.', 403));
  if (exam.availableUntil && now > new Date(exam.availableUntil))
    return next(new AppError('This exam window has closed.', 403));

  if (req.user.role === 'student' && exam.level && exam.level !== req.user.level)
    return next(new AppError('This exam is not available for your academic level.', 403));

  // If an in-progress session already exists, return it (student can resume)
  const existingSession = await Result.findOne({
    student: req.user._id,
    exam: exam._id,
    status: 'in-progress',
  });
  if (existingSession) {
    console.log(`Student ${req.user._id} resuming session ${existingSession._id} for exam ${exam._id}`);
    return sendSuccess(res, 200, { sessionId: existingSession._id, resumed: true });
  }


  // Check attempt limit
  const prevAttempts = await Result.countDocuments({ student: req.user.id, exam: exam._id });
  if (exam.maxAttempts !== -1 && typeof exam.maxAttempts === 'number' && prevAttempts >= exam.maxAttempts)
    return next(new AppError('You have already used all allowed attempts.', 403));

  console.log(`Starting NEW session for student ${req.user.id} on exam ${exam._id}`);

  const result = await Result.create({
    student: req.user._id,
    teacher: exam.teacher,
    exam: exam._id,
    course: exam.course || null,   // null is fine — global exams have no course
    status: 'in-progress',
    attemptNumber: prevAttempts + 1,
    passed: false,
    score: 0,
    totalPoints: 0,
    earnedPoints: 0,
    totalQuestions: exam.questions.length,
    correctAnswers: 0,
  });

  sendSuccess(res, 201, { sessionId: result._id });
});

// ─── POST /courses/:courseId/exams/:examId/submit or POST /exams/:examId/submit ──────────
export const submitExam = asyncHandler(async (req, res, next) => {
  const { answers, timeTakenSeconds = 0, violations = [] } = req.body;
  const { examId } = req.params;

  console.log(`[SUBMIT] Attempting submission for Exam: ${examId}, Student: ${req.user.id}`);

  const exam = await Exam.findOne({
    _id: examId,
    isPublished: true,
  }).lean();

  if (!exam) {
    console.error(`[SUBMIT] Exam ${examId} not found or not published.`);
    return next(new AppError('Exam not found or not available.', 404));
  }

  // Find the in-progress session (use new for casting string to ObjectId)
  // Find the in-progress session (Broad search + Manual match for maximum reliability)
  const allStudentResults = await Result.find({
    student: req.user._id,
  });

  // Find by string comparison to avoid ObjectId casting issues
  let session = allStudentResults.find(r => 
    r.exam.toString() === examId.toString() && r.status === 'in-progress'
  );

  // If not found in-progress, try to find a completed one (idempotency)
  if (!session) {
    console.warn(`[SUBMIT] No 'in-progress' session found by string match. Checking completed...`);
    const existing = allStudentResults
      .filter(r => r.exam.toString() === examId.toString() && r.status === 'completed')
      .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())[0];

    if (existing) {
      console.log(`[SUBMIT] Found completed session ${existing._id}. Returning cached result.`);
      return sendSuccess(res, 200, {
        result: {
          _id: existing._id,
          score: existing.score,
          passed: existing.passed,
          correctAnswers: existing.correctAnswers,
          totalQuestions: existing.totalQuestions,
          earnedPoints: existing.earnedPoints,
          totalPoints: existing.totalPoints,
          attemptNumber: existing.attemptNumber,
          passingScore: exam.passingScore,
          violationsCount: existing.violations?.length ?? 0,
          answers: existing.answers,
          examQuestions: exam.questions,
        },
      });
    }

    console.error(`[SUBMIT] Total failure. No session found among ${allStudentResults.length} records for student.`);
    return next(new AppError('No active session found. Please try starting the exam again from the intro page.', 400));
  }



  // Grading
  let totalPoints = 0;
  let earnedPoints = 0;
  let correctCount = 0;

  const gradedAnswers = exam.questions.map((question) => {
    const studentAnswer = answers.find(
      (a) => a.questionId.toString() === question._id.toString()
    );

    totalPoints += question.points || 0;

    if (question.type === 'essay') {
      return {
        questionId: question._id,
        essayAnswer: studentAnswer?.essayAnswer || '',
        isCorrect: false, // Essays not auto-graded
        pointsEarned: 0,
      };
    }

    const selected = studentAnswer?.selectedOptionIndex ?? -1;
    const isCorrect = selected === question.correctOptionIndex;

    if (isCorrect) {
      earnedPoints += question.points || 0;
      correctCount++;
    }

    return {
      questionId: question._id,
      selectedOptionIndex: selected,
      isCorrect,
      pointsEarned: isCorrect ? (question.points || 0) : 0,
    };
  });

  const passingScore = exam.passingScore ?? 50; 
  const score = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;
  const passed = score >= passingScore;

  try {
    session.answers = gradedAnswers;
    session.score = score;
    session.totalPoints = totalPoints;
    session.earnedPoints = earnedPoints;
    session.correctAnswers = correctCount;
    session.passed = passed;
    session.timeTakenSeconds = timeTakenSeconds;
    session.status = 'completed';
    session.completedAt = new Date();
    session.violations = violations;

    await session.save();
  } catch (saveError) {
    console.error('Error saving exam session:', saveError);
    return next(new AppError('Failed to save exam results. ' + (saveError.message || ''), 500));
  }

  sendSuccess(res, 201, {
    result: {
      _id: session._id,
      score,
      passed,
      correctAnswers: correctCount,
      totalQuestions: exam.questions.length,
      earnedPoints,
      totalPoints,
      attemptNumber: session.attemptNumber,
      passingScore: exam.passingScore,
      violationsCount: violations.length,
      answers: session.answers,
      examQuestions: exam.questions,
    },
  });
});
