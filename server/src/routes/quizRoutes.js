const express = require("express");
const { body } = require("express-validator");
const { createQuiz, listQuizzes, getQuizById } = require("../controllers/quizController");
const { submitAttempt, getQuizResultsForOwner } = require("../controllers/attemptController");
const auth = require("../middleware/auth");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.use(auth);

router.get("/", listQuizzes);
router.get("/:id", getQuizById);
router.get("/:id/results", getQuizResultsForOwner);

router.post(
  "/",
  [
    body("title").trim().notEmpty().withMessage("Title is required"),
    body("description").trim().notEmpty().withMessage("Description is required"),
    body("questions")
      .isArray({ min: 1 })
      .withMessage("Questions must be a non-empty array"),
    body("questions.*.prompt").trim().notEmpty().withMessage("Question prompt is required"),
    body("questions.*.choices")
      .isArray({ min: 2 })
      .withMessage("Each question needs at least two choices"),
    body("questions.*.correctAnswerIndex")
      .isInt({ min: 0 })
      .withMessage("Correct answer index must be a non-negative integer"),
    validateRequest,
  ],
  createQuiz
);

router.post(
  "/:id/attempt",
  [
    body("answers").isArray({ min: 1 }).withMessage("Answers array is required"),
    body("answers.*").isInt({ min: 0 }).withMessage("Each answer must be a valid choice index"),
    validateRequest,
  ],
  submitAttempt
);

module.exports = router;
