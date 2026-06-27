import { Router } from 'express';
import {
  getDashboard,
  getTeacherStatistics,
  getStudentStatistics,
  getRevenueStatistics,
  getExamStatistics,
  getExpiringSubscriptions,
} from '../controllers/admin.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Dashboard
router.get('/dashboard', authorize('admin'), getDashboard);

// Statistics
router.get('/statistics/teachers', authorize('admin'), getTeacherStatistics);
router.get('/statistics/students', authorize('admin'), getStudentStatistics);
router.get('/statistics/revenue', authorize('admin'), getRevenueStatistics);
router.get('/statistics/exams', authorize('admin'), getExamStatistics);

// Subscriptions
router.get('/subscriptions/expiring', authorize('admin'), getExpiringSubscriptions);

export default router;
