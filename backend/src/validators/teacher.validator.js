import { body } from 'express-validator';
import { validate } from './auth.validator.js';

export const createTeacherValidator = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),

  body('email')
    .isEmail()
    .withMessage('Invalid email address')
    .normalizeEmail(),

  body('phone')
    .matches(/^01[0125]\d{8}$/)
    .withMessage('Please enter a valid Egyptian phone number (01XXXXXXXXX)'),

  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters'),

  body('slug')
    .optional()
    .trim()
    .matches(/^[a-z0-9-]+$/)
    .withMessage('Slug can only contain lowercase letters, numbers, and hyphens')
    .isLength({ min: 3, max: 50 })
    .withMessage('Slug must be between 3 and 50 characters'),

  body('subject')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Subject must be between 2 and 100 characters'),

  body('subscriptionStatus')
    .optional()
    .isIn(['trial', 'active', 'suspended', 'expired'])
    .withMessage('Invalid subscription status'),

  body('subscriptionExpiry')
    .optional()
    .isISO8601()
    .withMessage('Invalid date format'),

  validate,
];

export const updateTeacherValidator = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),

  body('slug')
    .optional()
    .trim()
    .matches(/^[a-z0-9-]+$/)
    .withMessage('Slug can only contain lowercase letters, numbers, and hyphens')
    .isLength({ min: 3, max: 50 })
    .withMessage('Slug must be between 3 and 50 characters'),

  body('email')
    .optional()
    .isEmail()
    .withMessage('Invalid email address')
    .normalizeEmail(),

  body('phone')
    .optional()
    .matches(/^01[0125]\d{8}$/)
    .withMessage('Please enter a valid Egyptian phone number'),

  body('subject')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Subject must be between 2 and 100 characters'),

  body('subscriptionStatus')
    .optional()
    .isIn(['trial', 'active', 'suspended', 'expired'])
    .withMessage('Invalid subscription status'),

  body('subscriptionExpiry')
    .optional()
    .isISO8601()
    .withMessage('Invalid date format'),

  body('status')
    .optional()
    .isIn(['pending', 'active'])
    .withMessage('Invalid status'),

  validate,
];

export const renewSubscriptionValidator = [
  body('months')
    .optional()
    .isInt({ min: 1, max: 36 })
    .withMessage('Months must be between 1 and 36'),
  
  validate,
];
