import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Leaf, Loader2, LogIn, Sparkles } from 'lucide-react';
import { loginUser } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import './Auth.css';

const LOGIN_PHOTO =
  'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1200&q=85';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const { loginWithToken } = useAuth();
  const { notify } = useNotification();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!email.trim() || !password) {
      setErrorMsg('Please enter both your email and password.');
      return;
    }

    setLoading(true);
    try {
      const data = await loginUser({ email: email.trim(), password });
      const decodedUser = loginWithToken(data.Token);
      const msg = data.message || 'User Logged in Successfully';
      setSuccessMsg(msg);
      notify(msg, 'success');

      const fromPath = location.state?.from?.pathname;
      if (fromPath && (decodedUser.role === 'admin' || fromPath !== '/admin')) {
        navigate(fromPath, { replace: true });
      } else if (decodedUser.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      const msg = err.userMessage || err.message || 'Unable to sign in.';
      setErrorMsg(msg);
      notify(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-split-page">
      <aside className="auth-visual-side">
        <img
          src={LOGIN_PHOTO}
          alt="Fresh colorful seasonal salad bowl with herbs and grains"
          className="auth-visual-photo"
        />
        <div className="auth-visual-scrim" />

        <div className="auth-visual-top">
          <Link to="/" className="auth-brand-link">
            <span className="auth-brand-icon">
              <Leaf size={20} strokeWidth={2.3} />
            </span>
            <span>Nutrify</span>
          </Link>
          <Link to="/" className="auth-home-pill">
            Back to Home
          </Link>
        </div>

        <div className="auth-visual-bottom">
          <span className="auth-visual-kicker">
            <Sparkles size={14} />
            Daily Nutrition Journal
          </span>
          <h2 className="auth-visual-title">
            Nourish with intention. <em>Track every bite.</em>
          </h2>
          <p className="auth-visual-desc">
            Return to your personal nutrition workspace to inspect today&apos;s calories, protein
            balance, and whole-food habits at a glance.
          </p>

          <div className="auth-telemetry-strip" aria-hidden="true">
            <div className="auth-telemetry-card">
              <span>Daily Balance</span>
              <strong>Macros</strong>
            </div>
            <div className="auth-telemetry-card">
              <span>Portion Math</span>
              <strong>Exact g</strong>
            </div>
            <div className="auth-telemetry-card">
              <span>Micronutrients</span>
              <strong>13+ Tracked</strong>
            </div>
          </div>
        </div>
      </aside>

      <main className="auth-form-side">
        <div className="auth-form-container page-transition">
          <div className="auth-form-header">
            <div className="auth-form-eyebrow">Member Access</div>
            <h1>Welcome Back</h1>
            <p>Sign in with your Nutrify credentials to continue.</p>
          </div>

          {errorMsg && <div className="form-error">{errorMsg}</div>}
          {successMsg && <div className="form-success">{successMsg}</div>}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label className="form-label" htmlFor="login-email">
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                className="form-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="login-password">
                Password
              </label>
              <div className="password-input-wrap">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="form-input"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary auth-submit-btn" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 size={18} className="spin-icon" />
                  Signing In...
                </>
              ) : (
                <>
                  <LogIn size={18} />
                  Sign In to Nutrify
                </>
              )}
            </button>
          </form>

          <div className="auth-divider">or</div>

          <p className="auth-switch">
            Don&apos;t have an account yet? <Link to="/register">Create a free account</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
