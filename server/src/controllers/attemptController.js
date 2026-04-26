const Quiz = require("../models/Quiz");
const Attempt = require("../models/Attempt");

const submitAttempt = async (req, res) => {
  const { answers } = req.body;
  const quiz = await Quiz.findById(req.params.id);

  if (!quiz) {
    return res.status(404).json({ message: "Quiz not found" });
  }

  const mappedAnswers = quiz.questions.map((question, questionIndex) => {
    const selectedChoiceIndex = answers?.[questionIndex];
    const isCorrect = selectedChoiceIndex === question.correctAnswerIndex;
    return {
      questionIndex,
      selectedChoiceIndex,
      isCorrect,
    };
  });

  const score = mappedAnswers.filter((answer) => answer.isCorrect).length;
  const totalQuestions = quiz.questions.length;
  const percentage = Math.round((score / totalQuestions) * 100);

  const attempt = await Attempt.create({
    quiz: quiz._id,
    participant: req.user._id,
    answers: mappedAnswers,
    score,
    totalQuestions,
    percentage,
  });

  return res.status(201).json({
    message: "Quiz submitted successfully",
    result: {
      attemptId: attempt._id,
      score,
      totalQuestions,
      percentage,
    },
  });
};

const getQuizResultsForOwner = async (req, res) => {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) {
    return res.status(404).json({ message: "Quiz not found" });
  }

  if (quiz.owner.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "Only the quiz creator can view results" });
  }

  const attempts = await Attempt.find({ quiz: quiz._id })
    .populate("participant", "name email")
    .sort({ createdAt: -1 });

  const totalAttempts = attempts.length;
  const averageScorePercentage =
    totalAttempts > 0
      ? Math.round(
          attempts.reduce((acc, attempt) => acc + attempt.percentage, 0) / totalAttempts
        )
      : 0;

  return res.json({
    quiz: {
      id: quiz._id,
      title: quiz.title,
    },
    analytics: {
      totalAttempts,
      averageScorePercentage,
    },
    attempts: attempts.map((attempt) => ({
      id: attempt._id,
      participant: attempt.participant,
      score: attempt.score,
      totalQuestions: attempt.totalQuestions,
      percentage: attempt.percentage,
      submittedAt: attempt.createdAt,
    })),
  });
};

module.exports = {
  submitAttempt,
  getQuizResultsForOwner,
};
