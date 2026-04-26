import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";

const makeQuestion = () => ({
  prompt: "",
  choices: ["", ""],
  correctAnswerIndex: 0,
});

const CreateQuizPage = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [questions, setQuestions] = useState([makeQuestion()]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const updateQuestion = (index, updater) => {
    setQuestions((prev) => prev.map((question, i) => (i === index ? updater(question) : question)));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await api.post("/quizzes", { title, description, isPublic, questions });
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to create quiz");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <h1>Create Quiz</h1>
      <form className="form card" onSubmit={submit}>
        <label>
          Title
          <input value={title} onChange={(event) => setTitle(event.target.value)} required />
        </label>
        <label>
          Description
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            required
          />
        </label>
        <label className="inline-row">
          <input
            type="checkbox"
            checked={isPublic}
            onChange={(event) => setIsPublic(event.target.checked)}
          />
          Public quiz
        </label>

        {questions.map((question, qIndex) => (
          <section className="question-block" key={`question-${qIndex}`}>
            <h3>Question {qIndex + 1}</h3>
            <label>
              Prompt
              <input
                value={question.prompt}
                onChange={(event) =>
                  updateQuestion(qIndex, (q) => ({ ...q, prompt: event.target.value }))
                }
                required
              />
            </label>
            {question.choices.map((choice, cIndex) => (
              <label key={`q-${qIndex}-choice-${cIndex}`}>
                Choice {cIndex + 1}
                <input
                  value={choice}
                  onChange={(event) =>
                    updateQuestion(qIndex, (q) => ({
                      ...q,
                      choices: q.choices.map((item, index) =>
                        index === cIndex ? event.target.value : item
                      ),
                    }))
                  }
                  required
                />
              </label>
            ))}
            <button
              className="button secondary inline"
              type="button"
              onClick={() =>
                updateQuestion(qIndex, (q) => ({
                  ...q,
                  choices: [...q.choices, ""],
                }))
              }
            >
              Add Choice
            </button>
            <label>
              Correct Answer
              <select
                value={question.correctAnswerIndex}
                onChange={(event) =>
                  updateQuestion(qIndex, (q) => ({
                    ...q,
                    correctAnswerIndex: Number(event.target.value),
                  }))
                }
              >
                {question.choices.map((_, cIndex) => (
                  <option value={cIndex} key={`correct-${cIndex}`}>
                    Choice {cIndex + 1}
                  </option>
                ))}
              </select>
            </label>
          </section>
        ))}

        <button
          className="button secondary inline"
          type="button"
          onClick={() => setQuestions((prev) => [...prev, makeQuestion()])}
        >
          Add Question
        </button>

        {error && <p className="error">{error}</p>}
        <button className="button" type="submit" disabled={submitting}>
          {submitting ? "Creating..." : "Create Quiz"}
        </button>
      </form>
    </div>
  );
};

export default CreateQuizPage;
