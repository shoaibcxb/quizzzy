import { useEffect, useState } from "react";
import api from "../api/client";

const DashboardPage = () => {
  const [dashboard, setDashboard] = useState(null);
  const [selectedQuizId, setSelectedQuizId] = useState("");
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/dashboard")
      .then((response) => setDashboard(response.data))
      .catch((err) => setError(err.response?.data?.message || "Unable to load dashboard"));
  }, []);

  const loadResults = async (quizId) => {
    setSelectedQuizId(quizId);
    setError("");
    try {
      const response = await api.get(`/quizzes/${quizId}/results`);
      setResults(response.data);
    } catch (err) {
      setResults(null);
      setError(err.response?.data?.message || "Unable to load quiz results");
    }
  };

  return (
    <div className="container">
      <h1>Creator Dashboard</h1>
      {error && <p className="error">{error}</p>}
      {!dashboard ? (
        <p>Loading dashboard...</p>
      ) : (
        <>
          <div className="grid">
            {dashboard.quizzes.map((quiz) => (
              <article className="card" key={quiz.id}>
                <h3>{quiz.title}</h3>
                <p>{quiz.description}</p>
                <p>Total attempts: {quiz.totalAttempts}</p>
                <p>Average score: {quiz.averageScorePercentage}%</p>
                <button
                  className="button inline"
                  type="button"
                  onClick={() => loadResults(quiz.id)}
                >
                  View Results
                </button>
              </article>
            ))}
          </div>
          {results && selectedQuizId && (
            <section className="card">
              <h2>{results.quiz.title} Results</h2>
              <p>Total Attempts: {results.analytics.totalAttempts}</p>
              <p>Average Score: {results.analytics.averageScorePercentage}%</p>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Participant</th>
                      <th>Email</th>
                      <th>Score</th>
                      <th>Percentage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.attempts.map((attempt) => (
                      <tr key={attempt.id}>
                        <td>{attempt.participant.name}</td>
                        <td>{attempt.participant.email}</td>
                        <td>
                          {attempt.score}/{attempt.totalQuestions}
                        </td>
                        <td>{attempt.percentage}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
};

export default DashboardPage;
