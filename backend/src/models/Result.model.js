import mongoose from 'mongoose';

const answerSchema = new mongoose.Schema({
  questionId:          { type: mongoose.Schema.Types.ObjectId, required: true },
  selectedOptionIndex: { type: Number }, // For Multiple Choice
  essayAnswer:         { type: String }, // For Essays
  isCorrect:           { type: Boolean }, 
  pointsEarned:        { type: Number, default: 0 },
  timeSpentSeconds:    Number,
});


const resultSchema = new mongoose.Schema(
  {
    student: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },
    teacher: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
      index:    true,
    },
    exam: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Exam',
      required: true,
    },
    course: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Course',
      default:  null,  // optional — global exams have no course
    },
    answers:         [answerSchema],
    score:           { type: Number, default: 0, min: 0, max: 100 }, // percentage
    totalPoints:     { type: Number, default: 0 },
    earnedPoints:    { type: Number, default: 0 },
    totalQuestions:  { type: Number, default: 0 },
    correctAnswers:  { type: Number, default: 0 },
    passed:          { type: Boolean, default: false },
    timeTakenSeconds:{ type: Number, default: 0 },
    attemptNumber:   { type: Number, default: 1 },
    status:          { type: String, enum: ['in-progress', 'completed'], default: 'completed' },
    violations:      [{
      type: { type: String, required: true },
      at: { type: Date, default: Date.now }
    }],
    completedAt:     { type: Date,   default: null },
  },
  { timestamps: true }
);

resultSchema.index({ student: 1, exam: 1 });
resultSchema.index({ student: 1, course: 1 });
resultSchema.index({ exam: 1 });
resultSchema.index({ teacher: 1, exam: 1, createdAt: -1 });
resultSchema.index({ teacher: 1, student: 1, createdAt: -1 });
resultSchema.index({ teacher: 1, createdAt: -1 });

const Result = mongoose.model('Result', resultSchema);
export default Result;
