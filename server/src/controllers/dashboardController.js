const Quiz = require("../models/Quiz");
const Attempt = require("../models/Attempt");

const getCreatorDashboard = async (req, res) => {
  const quizzes = await Quiz.find({ owner: req.user._id }).sort({ createdAt: -1 });
  const quizIds = quizzes.map((quiz) => quiz._id);

  const attemptsByQuiz = await Attempt.aggregate([
    {
      $match: {
        quiz: { $in: quizIds },
      },
    },
    {
      $group: {
        _id: "$quiz",
        totalAttempts: { $sum: 1 },
        avgPercentage: { $avg: "$percentage" },
      },
    },
  ]);

  const attemptsMap = new Map(
    attemptsByQuiz.map((item) => [item._id.toString(), item])
  );

  const quizSummaries = quizzes.map((quiz) => {
    const summary = attemptsMap.get(quiz._id.toString());
    return {
      id: quiz._id,
      title: quiz.title,
      description: quiz.description,
      isPublic: quiz.isPublic,
      questionCount: quiz.questions.length,
      totalAttempts: summary?.totalAttempts || 0,
      averageScorePercentage: summary ? Math.round(summary.avgPercentage) : 0,
      createdAt: quiz.createdAt,
    };
  });

  return res.json({
    creator: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
    },
    quizzes: quizSummaries,
  });
};

module.exports = {
  getCreatorDashboard,
};
