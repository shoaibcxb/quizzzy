import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

const DashboardPage = () => {
  const [dashboard, setDashboard] = useState(null);
  const [selectedQuizId, setSelectedQuizId] = useState("");
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();
        if (userError || !user) {
          throw new Error("You must be logged in");
        }

        const { data: quizzes, error: quizzesError } = await supabase
          .from("quizzes")
          .select("id,title,description,is_public,attempts(id,percentage)")
          .eq("owner_id", user.id)
          .order("created_at", { ascending: false });

        if (quizzesError) {
          throw quizzesError;
        }

        const mapped = (quizzes || []).map((quiz) => {
          const totalAttempts = quiz.attempts?.length || 0;
          const averageScorePercentage = totalAttempts
            ? Math.round(quiz.attempts.reduce((sum, row) => sum + row.percentage, 0) / totalAttempts)
            : 0;
          return {
            id: quiz.id,
            title: quiz.title,
            description: quiz.description,
            totalAttempts,
            averageScorePercentage,
          };
        });

        setDashboard({ quizzes: mapped });
      } catch (err) {
        setError(err.message || "Unable to load dashboard");
      }
    };

    fetchDashboard();
  }, []);

  const loadResults = async (quizId) => {
    setSelectedQuizId(quizId);
    setError("");
    try {
      const { data: quiz, error: quizError } = await supabase
        .from("quizzes")
        .select("id,title")
        .eq("id", quizId)
        .single();
      if (quizError) {
        throw quizError;
      }

      const { data: attempts, error: attemptsError } = await supabase
        .from("attempts")
        .select("id,participant_id,score,total_questions,percentage,created_at,profiles(full_name,email)")
        .eq("quiz_id", quizId)
        .order("created_at", { ascending: false });

      if (attemptsError) {
        throw attemptsError;
      }

      const totalAttempts = attempts?.length || 0;
      const averageScorePercentage = totalAttempts
        ? Math.round(attempts.reduce((sum, row) => sum + row.percentage, 0) / totalAttempts)
        : 0;

      setResults({
        quiz,
        analytics: {
          totalAttempts,
          averageScorePercentage,
        },
        attempts: (attempts || []).map((attempt) => ({
          id: attempt.id,
          participant: {
            name: attempt.profiles?.full_name || "Unknown",
            email: attempt.profiles?.email || "",
          },
          score: attempt.score,
          totalQuestions: attempt.total_questions,
          percentage: attempt.percentage,
        })),
      });
    } catch (err) {
      setResults(null);
      setError(err.message || "Unable to load quiz results");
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
