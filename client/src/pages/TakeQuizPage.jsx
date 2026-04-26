import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "../lib/supabase";

const TakeQuizPage = () => {
  const { id } = useParams();
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const { data, error: quizError } = await supabase
          .from("quizzes")
          .select("id,title,description,is_public,owner_id,questions(id,prompt,choices(id,choice_text,is_correct))")
          .eq("id", id)
          .single();

        if (quizError) {
          throw quizError;
        }

        const mappedQuiz = {
          ...data,
          questions: (data.questions || []).map((question) => ({
            id: question.id,
            prompt: question.prompt,
            choices: (question.choices || []).map((choice) => ({
              id: choice.id,
              choiceText: choice.choice_text,
              isCorrect: choice.is_correct,
            })),
          })),
        };

        setQuiz(mappedQuiz);
        setAnswers(new Array(mappedQuiz.questions.length).fill(null));
      } catch (err) {
        setError(err.message || "Unable to load quiz");
      } finally {
        setLoading(false);
      }
    };

    fetchQuiz();
  }, [id]);

  const submitQuiz = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();
      if (userError || !user) {
        throw new Error("You must be logged in");
      }

      const answered = quiz.questions.map((question, qIndex) => {
        const selectedChoiceIndex = answers[qIndex];
        const selectedChoice = question.choices[selectedChoiceIndex];
        return {
          questionId: question.id,
          selectedChoiceId: selectedChoice?.id || null,
          isCorrect: Boolean(selectedChoice?.isCorrect),
        };
      });

      const score = answered.filter((item) => item.isCorrect).length;
      const totalQuestions = quiz.questions.length;
      const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;

      const { data: attempt, error: attemptError } = await supabase
        .from("attempts")
        .insert({
          quiz_id: quiz.id,
          participant_id: user.id,
          score,
          total_questions: totalQuestions,
          percentage,
        })
        .select("id")
        .single();

      if (attemptError) {
        throw attemptError;
      }

      const payload = answered.map((item) => ({
        attempt_id: attempt.id,
        question_id: item.questionId,
        selected_choice_id: item.selectedChoiceId,
        is_correct: item.isCorrect,
      }));

      const { error: answersError } = await supabase.from("attempt_answers").insert(payload);
      if (answersError) {
        throw answersError;
      }

      setResult({ score, totalQuestions, percentage });
    } catch (err) {
      setError(err.message || "Unable to submit quiz");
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
                {choice.choiceText}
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
