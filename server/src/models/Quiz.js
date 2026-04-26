const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema(
  {
    prompt: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    choices: {
      type: [String],
      required: true,
      validate: {
        validator: (value) => Array.isArray(value) && value.length >= 2 && value.length <= 8,
        message: "A question must include between 2 and 8 choices",
      },
    },
    correctAnswerIndex: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

questionSchema.pre("validate", function validateCorrectAnswer(next) {
  if (typeof this.correctAnswerIndex !== "number" || this.correctAnswerIndex >= this.choices.length) {
    return next(new Error("correctAnswerIndex must map to a valid choice"));
  }
  return next();
});

const quizSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    questions: {
      type: [questionSchema],
      required: true,
      validate: {
        validator: (value) => Array.isArray(value) && value.length > 0,
        message: "At least one question is required",
      },
    },
    isPublic: {
      type: Boolean,
      default: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Quiz", quizSchema);
