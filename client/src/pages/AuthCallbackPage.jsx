import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

const AuthCallbackPage = () => {
  const navigate = useNavigate();
  const [error, setError] = useState("");

  useEffect(() => {
    const finalizeAuth = async () => {
      const { data, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) {
        setError(sessionError.message);
        return;
      }

      if (!data.session) {
        setError("No auth session found. Check Supabase redirect URL settings.");
        return;
      }

      navigate("/", { replace: true });
    };

    finalizeAuth();
  }, [navigate]);

  return (
    <div className="container narrow">
      <h1>Signing you in...</h1>
      <p>Completing authentication session.</p>
      {error && <p className="error">{error}</p>}
    </div>
  );
};

export default AuthCallbackPage;
