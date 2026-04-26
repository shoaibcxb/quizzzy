import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/client";

const TakeQuizPage = () => {
  const { id } = useParams();
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get(`/quizzes/${id}`)
      .then((response) => {
        setQuiz(response.data.quiz);
        setAnswers(new Array(response.data.quiz.questions.length).fill(0));
      })
      .catch((err) => setError(err.response?.data?.message || "Unable to load quiz"))
      .finally(() => setLoading(false));
  }, [id]);

  const submitQuiz = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const response = await api.post(`/quizzes/${id}/attempt`, { answers });
      setResult(response.data.result);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to submit quiz");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="container">Loading quiz...</div>;
  }

  if (!quiz) {
    return <div className="container">Quiz not found</div>;
  }

  return (
    <div className="container">
      <h1>{quiz.title}</h1>
      <p>{quiz.description}</p>
      <form className="card form" onSubmit={submitQuiz}>
        {quiz.questions.map((question, qIndex) => (
          <section className="question-block" key={`quiz-question-${qIndex}`}>
            <h3>{question.prompt}</h3>
            {question.choices.map((choice, cIndex) => (
              <label key={`answer-${qIndex}-${cIndex}`} className="inline-row">
                <input
                  type="radio"
                  name={`q-${qIndex}`}
                  checked={answers[qIndex] === cIndex}
                  onChange={() =>
                    setAnswers((prev) => prev.map((value, i) => (i === qIndex ? cIndex : value)))
                  }
                />
                {choice}
              </label>
            ))}
          </section>
        ))}
        {error && <p className="error">{error}</p>}
        <button className="button" type="submit" disabled={submitting}>
          {submitting ? "Submitting..." : "Submit Quiz"}
        </button>
      </form>
      {result && (
        <section className="card">
          <h2>Your Result</h2>
          <p>
            Score: {result.score}/{result.totalQuestions}
          </p>
          <p>Percentage: {result.percentage}%</p>
        </section>
      )}
    </div>
  );
};

export default TakeQuizPage;
