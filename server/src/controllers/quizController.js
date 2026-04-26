const Quiz = require("../models/Quiz");

const sanitizeQuizForParticipant = (quiz) => ({
  id: quiz._id,
  title: quiz.title,
  description: quiz.description,
  isPublic: quiz.isPublic,
  owner: quiz.owner,
  createdAt: quiz.createdAt,
  updatedAt: quiz.updatedAt,
  questions: quiz.questions.map((question) => ({
    prompt: question.prompt,
    choices: question.choices,
  })),
});

const createQuiz = async (req, res) => {
  const { title, description, questions, isPublic = true } = req.body;
  const quiz = await Quiz.create({
    title,
    description,
    questions,
    isPublic,
    owner: req.user._id,
  });
  return res.status(201).json({ quiz });
};

const listQuizzes = async (req, res) => {
  const quizzes = await Quiz.find({
    $or: [{ isPublic: true }, { owner: req.user._id }],
  })
    .populate("owner", "name email")
    .sort({ createdAt: -1 });

  return res.json({
    quizzes: quizzes.map((quiz) => ({
      id: quiz._id,
      title: quiz.title,
      description: quiz.description,
      owner: quiz.owner,
      isPublic: quiz.isPublic,
      questionCount: quiz.questions.length,
      createdAt: quiz.createdAt,
    })),
  });
};

const getQuizById = async (req, res) => {
  const quiz = await Quiz.findById(req.params.id).populate("owner", "name email");
  if (!quiz) {
    return res.status(404).json({ message: "Quiz not found" });
  }

  const isOwner = quiz.owner._id.toString() === req.user._id.toString();
  if (!quiz.isPublic && !isOwner) {
    return res.status(403).json({ message: "You cannot access this quiz" });
  }

  return res.json({
    quiz: sanitizeQuizForParticipant(quiz),
    isOwner,
  });
};

module.exports = {
  createQuiz,
  listQuizzes,
  getQuizById,
};
