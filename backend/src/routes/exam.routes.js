import { Router } from 'express';
import {
  getExams,
  getExam,
  getExamFull,
  createExam,
  updateExam,
  deleteExam,
  startExam,
  submitExam,
} from '../controllers/exam.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize }    from '../middleware/authorize.js';
import { createExamValidator, submitExamValidator } from '../validators/exam.validator.js';

const router = Router({ mergeParams: true });

router.use(authenticate);

router.get('/',        getExams);
router.get('/:id',     getExam);
router.get('/:id/full', authorize('teacher', 'admin'), getExamFull);

router.post('/',       authorize('teacher', 'admin'), createExamValidator, createExam);
router.patch('/:id',   authorize('teacher', 'admin'), updateExam);
router.delete('/:id',  authorize('teacher', 'admin'), deleteExam);

router.post('/:examId/start', authorize('student'), startExam);
router.post('/:examId/submit', authorize('student'), submitExamValidator, submitExam);

export default router;
