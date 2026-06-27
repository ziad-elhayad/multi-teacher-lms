import { Router } from 'express';
import {
  createTeacher,
  listTeachers,
  getTeacher,
  updateTeacher,
  suspendTeacher,
  activateTeacher,
  deleteTeacher,
  renewSubscription,
} from '../controllers/teacher.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { 
  createTeacherValidator,
  updateTeacherValidator,
  renewSubscriptionValidator,
} from '../validators/teacher.validator.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

// ─── Admin: Manage Teachers ───────────────────────────────────────────────────
router.post('/', authorize('admin'), createTeacherValidator, createTeacher);
router.get('/', authorize('admin'), listTeachers);
router.get('/:id', authorize('admin'), getTeacher);
router.patch('/:id', authorize('admin'), updateTeacherValidator, updateTeacher);
router.patch('/:id/suspend', authorize('admin'), suspendTeacher);
router.patch('/:id/activate', authorize('admin'), activateTeacher);
router.patch('/:id/subscription/renew', authorize('admin'), renewSubscriptionValidator, renewSubscription);
router.delete('/:id', authorize('admin'), deleteTeacher);

export default router;
