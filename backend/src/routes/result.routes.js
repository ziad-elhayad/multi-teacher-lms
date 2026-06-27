import { Router } from 'express';
import { getMyResults, getCourseResults, getExamResults, getResult, getResultByExam, getLeaderboard, gradeResult } from '../controllers/result.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';

const router = Router();

router.use(authenticate);

router.get('/my', authorize('student'), getMyResults);
router.get('/leaderboard', authorize('student'), getLeaderboard);
router.get('/exam/:examId', authorize('student'), getResultByExam);
router.get('/exam/:examId/all', authorize('teacher', 'admin'), getExamResults);
router.get('/course/:courseId', authorize('teacher'), getCourseResults);
router.get('/:id', getResult);
router.patch('/:id/grade', authorize('teacher', 'admin'), gradeResult);


export default router;


