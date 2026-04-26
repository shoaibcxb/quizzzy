import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";

const QuizListPage = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          throw new Error("You must be logged in");
        }

        const { data, error: fetchError } = await supabase
          .from("quizzes")
          .select("id,title,description,is_public,owner_id,created_at,profiles(full_name),questions(id)")
          .or(`is_public.eq.true,owner_id.eq.${user.id}`)
          .order("created_at", { ascending: false });

        if (fetchError) {
          throw fetchError;
        }

        setQuizzes(
          (data || []).map((quiz) => ({
            id: quiz.id,
            title: quiz.title,
            description: quiz.description,
            ownerName: quiz.profiles?.full_name || "Unknown",
            questionCount: quiz.questions?.length || 0,
          }))
        );
      } catch (err) {
        setError(err.message || "Unable to load quizzes");
      } finally {
        setLoading(false);
      }
    };

    fetchQuizzes();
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
              <strong>Creator:</strong> {quiz.ownerName}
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
