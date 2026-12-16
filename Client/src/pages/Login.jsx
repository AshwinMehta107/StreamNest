import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Auth.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to login. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='auth-page'>
      <h1 className='auth-brand'>STREAMFLIX</h1>

      <div className='auth-container'>
        <h2>Sign In</h2>

        {error && <p className='auth-error'>{error}</p>}

        <form onSubmit={handleSubmit}>
          <input
            type='email'
            placeholder='Email address'
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete='email'
            aria-label='Email address'
            required
          />

          <input
            type='password'
            placeholder='Password'
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete='current-password'
            aria-label='Password'
            required
          />

          <button type='submit' disabled={loading}>
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <p className='auth-switch'>
          New to StreamFlix? <Link to='/register'>Sign up now</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
