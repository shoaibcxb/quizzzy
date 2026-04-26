import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";

const QuizListPage = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/quizzes")
      .then((response) => setQuizzes(response.data.quizzes))
      .catch((err) => setError(err.response?.data?.message || "Unable to load quizzes"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="container">Loading quizzes...</div>;
  }

  return (
    <div className="container">
      <h1>Available Quizzes</h1>
      {error && <p className="error">{error}</p>}
      <div className="grid">
        {quizzes.map((quiz) => (
          <article className="card" key={quiz.id}>
            <h3>{quiz.title}</h3>
            <p>{quiz.description}</p>
            <p>
              <strong>Creator:</strong> {quiz.owner.name}
            </p>
            <p>
              <strong>Questions:</strong> {quiz.questionCount}
            </p>
            <Link className="button inline" to={`/quizzes/${quiz.id}`}>
              Take Quiz
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
};

export default QuizListPage;
