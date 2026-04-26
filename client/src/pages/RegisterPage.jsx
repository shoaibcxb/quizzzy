import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const getErrorMessage = (error, fallback) => error?.message || error?.response?.data?.message || fallback;

const getRegisterErrorMessage = (error) => {
  const baseMessage = getErrorMessage(error, "Unable to register");
  const normalizedMessage = baseMessage.toLowerCase();
  const errorCode = `${error?.code || error?.error_code || ""}`.toLowerCase();

  const isEmailRateLimited =
    errorCode === "over_email_send_rate_limit" ||
    normalizedMessage.includes("email rate limit exceeded") ||
    (normalizedMessage.includes("security purposes") && normalizedMessage.includes("request this after"));

  if (isEmailRateLimited) {
    return "Too many signup attempts were made. Please wait a minute before trying again.";
  }

  return baseMessage;
};

const RegisterPage = () => {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { registerWithPassword } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await registerWithPassword(form);
      navigate("/");
    } catch (err) {
      setError(getRegisterErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container narrow">
      <h1>Register</h1>
      <form className="card form" onSubmit={handleSubmit}>
        <label>
          Name
          <input
            value={form.name}
            onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
            required
          />
        </label>
        <label>
          Email
          <input
            type="email"
            value={form.email}
            onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={form.password}
            onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
            required
          />
        </label>
        {error && <p className="error">{error}</p>}
        <button className="button" type="submit" disabled={submitting}>
          {submitting ? "Creating account..." : "Register"}
        </button>
      </form>
      <p>
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </div>
  );
};

export default RegisterPage;
