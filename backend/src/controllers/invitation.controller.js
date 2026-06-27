import User from '../models/User.model.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

// ─── GET /join/:slug (Public: Get Teacher by Slug) ─────────────────────────────
export const getTeacherBySlug = asyncHandler(async (req, res, next) => {
  const { slug } = req.params;

  if (!slug) {
    return next(new AppError('Slug is required.', 400));
  }

  // Find teacher by slug
  const teacher = await User.findOne({ 
    slug: slug.toLowerCase(), 
    role: 'teacher',
    isActive: true 
  })
    .select('name slug subject avatar avatarUrl subscriptionStatus totalStudents')
    .lean();

  if (!teacher) {
    return next(new AppError('Teacher not found or invitation link is invalid.', 404));
  }

  // Return teacher public information
  sendSuccess(res, 200, {
    teacher: {
      _id: teacher._id,
      name: teacher.name,
      slug: teacher.slug,
      subject: teacher.subject,
      avatar: teacher.avatar,
      avatarUrl: teacher.avatarUrl,
      subscriptionStatus: teacher.subscriptionStatus,
      totalStudents: teacher.totalStudents,
    }
  });
});

// ─── POST /join/:slug/connect (Authenticated: Connect Student to Teacher) ───────
export const connectStudentToTeacher = asyncHandler(async (req, res, next) => {
  const { slug } = req.params;

  if (!req.user) {
    return next(new AppError('Authentication required.', 401));
  }

  if (req.user.role !== 'student') {
    return next(new AppError('Only students can connect to teachers.', 403));
  }

  if (!slug) {
    return next(new AppError('Slug is required.', 400));
  }

  // Find teacher by slug
  const teacher = await User.findOne({ 
    slug: slug.toLowerCase(), 
    role: 'teacher',
    isActive: true 
  });

  if (!teacher) {
    return next(new AppError('Teacher not found or invitation link is invalid.', 404));
  }

  // Check if student is already connected to this teacher
  const student = await User.findById(req.user._id);
  
  // We'll use enrolledCourses to track teacher associations
  // For now, we'll add teacher's ID to a custom field or use a different approach
  // Let's add a 'teachers' array to the student model to track connected teachers
  
  if (!student.teachers) {
    student.teachers = [];
  }

  // Check if already connected
  if (student.teachers.includes(teacher._id)) {
    return sendSuccess(res, 200, {
      message: 'Already connected to this teacher.',
      teacher: {
        _id: teacher._id,
        name: teacher.name,
        slug: teacher.slug,
        subject: teacher.subject,
      }
    });
  }

  // Add teacher to student's teachers array
  student.teachers.push(teacher._id);
  await student.save();

  // Increment teacher's student count
  teacher.totalStudents += 1;
  await teacher.save();

  sendSuccess(res, 200, {
    message: 'Successfully connected to teacher.',
    teacher: {
      _id: teacher._id,
      name: teacher.name,
      slug: teacher.slug,
      subject: teacher.subject,
    }
  });
});
