import User from '../models/User.model.js';
import Course from '../models/Course.model.js';
import mongoose from 'mongoose';
import { AppError, sendSuccess, getPaginationMeta } from '../utils/apiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { PAGINATION } from '../config/constants.js';
import { setCookieAndRespond } from '../utils/jwt.utils.js';
import crypto from 'crypto';
import { generateUniqueSlug, normalizeSlug } from '../utils/slugGenerator.js';

const normalizeEmail = (email) => (email || '').trim().toLowerCase();
const normalizePhone = (phone) => String(phone || '').replace(/\s+/g, '').trim();

// ─── POST /admin/teachers (Admin: Create Teacher) ──────────────────────────────
export const createTeacher = asyncHandler(async (req, res, next) => {
  const { name, email, phone, password, subject, subscriptionStatus, subscriptionExpiry, slug } = req.body;
  
  if (!req.user || req.user.role !== 'admin') {
    return next(new AppError('Only admins can create teachers.', 403));
  }

  const normalizedEmail = normalizeEmail(email);
  const normalizedPhone = normalizePhone(phone);

  // Check if email/phone already exists
  const exists = await User.findOne({
    $or: [{ email: normalizedEmail }, { phone: normalizedPhone }],
  }).lean();
  if (exists?.email === normalizedEmail) {
    return next(new AppError('An account with that email already exists.', 409));
  }
  if (exists?.phone === normalizedPhone) {
    return next(new AppError('An account with that phone number already exists.', 409));
  }

  // Generate or use provided slug
  let teacherSlug = slug;
  if (teacherSlug) {
    teacherSlug = normalizeSlug(teacherSlug);
    // Check if slug is already taken
    const slugExists = await User.findOne({ slug: teacherSlug }).lean();
    if (slugExists) {
      return next(new AppError('This slug is already taken. Please choose another.', 409));
    }
  } else {
    // Auto-generate slug from name and subject (always required for teachers)
    teacherSlug = await generateUniqueSlug(name, subject);
  }

  if (!teacherSlug) {
    return next(new AppError('Failed to generate slug for teacher.', 500));
  }

  const teacher = await User.create({
    name,
    email: normalizedEmail,
    phone: normalizedPhone,
    password,
    role: 'teacher',
    status: 'active',
    slug: teacherSlug,
    subject: subject || null,
    subscriptionStatus: subscriptionStatus || 'trial',
    subscriptionExpiry: subscriptionExpiry || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days trial
    totalStudents: 0,
  });

  sendSuccess(res, 201, { 
    teacher: {
      _id: teacher._id,
      name: teacher.name,
      email: teacher.email,
      phone: teacher.phone,
      slug: teacher.slug,
      subject: teacher.subject,
      subscriptionStatus: teacher.subscriptionStatus,
      subscriptionExpiry: teacher.subscriptionExpiry,
      totalStudents: teacher.totalStudents,
      createdAt: teacher.createdAt,
    }
  });
});

// ─── GET /admin/teachers (Admin: List All Teachers) ────────────────────────────
export const listTeachers = asyncHandler(async (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return next(new AppError('Only admins can list teachers.', 403));
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || PAGINATION.DEFAULT_PAGE);
  const limit = Math.min(
    parseInt(req.query.limit, 10) || PAGINATION.DEFAULT_LIMIT,
    PAGINATION.MAX_LIMIT
  );
  const skip = (page - 1) * limit;

  const filter = { role: 'teacher' };
  
  if (req.query.subscriptionStatus) {
    filter.subscriptionStatus = req.query.subscriptionStatus;
  }
  if (req.query.status) {
    filter.status = req.query.status;
  }
  if (req.query.search) {
    filter.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { email: { $regex: req.query.search, $options: 'i' } },
    ];
  }

  const [teachers, total] = await Promise.all([
    User.find(filter)
      .select('name email phone slug subject subscriptionStatus subscriptionExpiry status totalStudents isActive lastLogin createdAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  sendSuccess(res, 200, { teachers }, getPaginationMeta(page, limit, total));
});

// ─── GET /admin/teachers/:id (Admin: Get Teacher Details) ────────────────────
export const getTeacher = asyncHandler(async (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return next(new AppError('Only admins can view teacher details.', 403));
  }

  const teacher = await User.findOne({ _id: req.params.id, role: 'teacher' })
    .select('-password')
    .lean();

  if (!teacher) return next(new AppError('Teacher not found.', 404));

  // Get teacher's statistics
  const [courseCount, studentCount, totalStudents] = await Promise.all([
    Course.countDocuments({ teacher: req.params.id }),
    Course.aggregate([
      { $match: { teacher: new mongoose.Types.ObjectId(req.params.id) } },
      { $lookup: { from: 'progresses', localField: '_id', foreignField: 'course', as: 'enrollments' } },
      { $group: { _id: null, uniqueStudents: { $addToSet: '$enrollments.student' } } }
    ]).then(result => result[0]?.uniqueStudents.flat().length || 0),
    User.findById(req.params.id).select('totalStudents').lean(),
  ]);

  sendSuccess(res, 200, {
    teacher: {
      ...teacher,
      stats: {
        courseCount,
        studentCount,
        totalStudents: totalStudents?.totalStudents || 0,
      }
    }
  });
});

// ─── PATCH /admin/teachers/:id (Admin: Update Teacher) ───────────────────────
export const updateTeacher = asyncHandler(async (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return next(new AppError('Only admins can update teachers.', 403));
  }

  const teacher = await User.findOne({ _id: req.params.id, role: 'teacher' });
  if (!teacher) return next(new AppError('Teacher not found.', 404));

  const updates = {};
  
  if (req.body.name) updates.name = req.body.name;
  if (req.body.slug) {
    const newSlug = normalizeSlug(req.body.slug);
    // Check if slug is already taken by another teacher
    const slugExists = await User.findOne({ slug: newSlug, _id: { $ne: req.params.id } }).lean();
    if (slugExists) {
      return next(new AppError('This slug is already taken. Please choose another.', 409));
    }
    updates.slug = newSlug;
  }
  if (req.body.subject) updates.subject = req.body.subject;
  if (req.body.email) {
    const normalizedEmail = normalizeEmail(req.body.email);
    const emailExists = await User.findOne({ email: normalizedEmail, _id: { $ne: req.params.id } }).lean();
    if (emailExists) return next(new AppError('Email already in use.', 409));
    updates.email = normalizedEmail;
  }
  if (req.body.phone) {
    const normalizedPhone = normalizePhone(req.body.phone);
    const phoneExists = await User.findOne({ phone: normalizedPhone, _id: { $ne: req.params.id } }).lean();
    if (phoneExists) return next(new AppError('Phone number already in use.', 409));
    updates.phone = normalizedPhone;
  }
  if (req.body.subscriptionStatus) updates.subscriptionStatus = req.body.subscriptionStatus;
  if (req.body.subscriptionExpiry) updates.subscriptionExpiry = req.body.subscriptionExpiry;
  if (req.body.status) updates.status = req.body.status;

  const updated = await User.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  }).select('-password');

  sendSuccess(res, 200, { teacher: updated });
});

// ─── PATCH /admin/teachers/:id/suspend (Admin: Suspend Teacher) ───────────────
export const suspendTeacher = asyncHandler(async (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return next(new AppError('Only admins can suspend teachers.', 403));
  }

  const { reason } = req.body;
  const teacher = await User.findOne({ _id: req.params.id, role: 'teacher' });
  if (!teacher) return next(new AppError('Teacher not found.', 404));

  teacher.subscriptionStatus = 'suspended';
  teacher.suspensionReason = reason || null;
  teacher.isActive = false;
  await teacher.save({ validateBeforeSave: false });

  sendSuccess(res, 200, {
    message: 'Teacher suspended successfully.',
    teacher: {
      _id: teacher._id,
      name: teacher.name,
      subscriptionStatus: teacher.subscriptionStatus,
      suspensionReason: teacher.suspensionReason,
    }
  });
});

// ─── PATCH /admin/teachers/:id/activate (Admin: Activate Teacher) ──────────────
export const activateTeacher = asyncHandler(async (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return next(new AppError('Only admins can activate teachers.', 403));
  }

  const teacher = await User.findOne({ _id: req.params.id, role: 'teacher' });
  if (!teacher) return next(new AppError('Teacher not found.', 404));

  teacher.subscriptionStatus = 'active';
  teacher.suspensionReason = null;
  teacher.isActive = true;
  await teacher.save({ validateBeforeSave: false });

  sendSuccess(res, 200, {
    message: 'Teacher activated successfully.',
    teacher: {
      _id: teacher._id,
      name: teacher.name,
      subscriptionStatus: teacher.subscriptionStatus,
    }
  });
});

// ─── DELETE /admin/teachers/:id (Admin: Delete Teacher) ─────────────────────
export const deleteTeacher = asyncHandler(async (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return next(new AppError('Only admins can delete teachers.', 403));
  }

  const teacher = await User.findOne({ _id: req.params.id, role: 'teacher' });
  if (!teacher) return next(new AppError('Teacher not found.', 404));

  // Check if teacher has students/courses
  const courseCount = await Course.countDocuments({ teacher: req.params.id });
  if (courseCount > 0) {
    return next(new AppError('Cannot delete teacher with active courses. Please delete courses first.', 409));
  }

  await User.findByIdAndDelete(req.params.id);

  sendSuccess(res, 200, {
    message: 'Teacher deleted successfully.',
  });
});

// ─── PATCH /admin/teachers/:id/subscription (Admin: Renew Subscription) ──────
export const renewSubscription = asyncHandler(async (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return next(new AppError('Only admins can manage subscriptions.', 403));
  }

  const { months = 1 } = req.body;
  const teacher = await User.findOne({ _id: req.params.id, role: 'teacher' });
  if (!teacher) return next(new AppError('Teacher not found.', 404));

  const newExpiry = new Date();
  newExpiry.setMonth(newExpiry.getMonth() + months);
  
  teacher.subscriptionStatus = 'active';
  teacher.subscriptionExpiry = newExpiry;
  await teacher.save({ validateBeforeSave: false });

  sendSuccess(res, 200, {
    message: `Subscription renewed for ${months} month(s).`,
    teacher: {
      _id: teacher._id,
      name: teacher.name,
      subscriptionStatus: teacher.subscriptionStatus,
      subscriptionExpiry: teacher.subscriptionExpiry,
    }
  });
});
