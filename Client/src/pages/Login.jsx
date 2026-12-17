import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";
import "./Auth.css";
import { getApiErrorMessage } from "../../Services/api.js";
import ThemeToggle from "../Components/ThemeToggle.jsx";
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
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='auth-page'>
      <h1 className='auth-brand'><span>S</span>StreamNest</h1>
      <ThemeToggle className='auth-theme-toggle' />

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
          New to StreamNest? <Link to='/register'>Create an account</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
