import express from 'express';
import { getTeacherBySlug, connectStudentToTeacher } from '../controllers/invitation.controller.js';
import { authenticate } from '../middleware/authenticate.js';

const router = express.Router();

// Public route to get teacher by slug
router.get('/:slug', getTeacherBySlug);

// Protected route to connect student to teacher
router.post('/:slug/connect', authenticate, connectStudentToTeacher);

export default router;
