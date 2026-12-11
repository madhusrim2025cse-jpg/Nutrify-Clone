import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Leaf, Loader2, Sparkles, UserPlus } from 'lucide-react';
import { registerUser } from '../services/authService';
import { useNotification } from '../context/NotificationContext';
import './Auth.css';

const REGISTER_PHOTO =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1200&q=85';

const INITIAL_FORM = {
  name: '',
  age: '',
  email: '',
  password: '',
  height: '',
  weight: '',
  role: 'user',
};

export default function Register() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const { notify } = useNotification();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    if (formData.name.trim().length < 3) {
      return 'Name must be at least 3 characters long.';
    }
    if (Number(formData.age) < 16) {
      return 'Age must be at least 16.';
    }
    if (!formData.email.trim()) {
      return 'Email address is required.';
    }
    if (formData.password.length < 8) {
      return 'Password must be at least 8 characters long.';
    }
    if (!formData.height || Number(formData.height) <= 0) {
      return 'Please enter a valid height in cm.';
    }
    if (!formData.weight || Number(formData.weight) <= 0) {
      return 'Please enter a valid weight in kg.';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const validationError = validateForm();
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setLoading(true);
    try {
      const response = await registerUser(formData);
      const message = response?.message || 'User Created Successfully';
      setSuccessMsg(message);
      notify(message, 'success');
      setFormData(INITIAL_FORM);
      setTimeout(() => {
        navigate('/login');
      }, 1200);
    } catch (err) {
      const msg = err.userMessage || 'Registration failed. Please try again.';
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
          src={REGISTER_PHOTO}
          alt="Balanced nutrient-dense grain bowl with avocado, fresh greens, and citrus"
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
            Start Mindfully
          </span>
          <h2 className="auth-visual-title">
            Build lasting habits, <em>one meal at a time.</em>
          </h2>
          <p className="auth-visual-desc">
            Set up your personal profile with age, height, and weight to begin tracking whole-food
            calories, protein, carbs, fats, and micronutrients.
          </p>

          <div className="auth-telemetry-strip" aria-hidden="true">
            <div className="auth-telemetry-card">
              <span>Categories</span>
              <strong>Curated</strong>
            </div>
            <div className="auth-telemetry-card">
              <span>Analytics</span>
              <strong>7-Day</strong>
            </div>
            <div className="auth-telemetry-card">
              <span>Security</span>
              <strong>JWT + Hash</strong>
            </div>
          </div>
        </div>
      </aside>

      <main className="auth-form-side">
        <div className="auth-form-container register-container page-transition">
          <div className="auth-form-header">
            <div className="auth-form-eyebrow">New Member Profile</div>
            <h1>Create Account</h1>
            <p>Fill in your profile details to get started with Nutrify.</p>
          </div>

          {errorMsg && <div className="form-error">{errorMsg}</div>}
          {successMsg && <div className="form-success">{successMsg}</div>}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label className="form-label" htmlFor="reg-name">
                Full Name
              </label>
              <input
                id="reg-name"
                name="name"
                type="text"
                autoComplete="name"
                className="form-input"
                placeholder="Aarav Sharma"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="auth-form-grid">
              <div className="form-field">
                <label className="form-label" htmlFor="reg-email">
                  Email Address
                </label>
                <input
                  id="reg-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  className="form-input"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="reg-age">
                  Age (min. 16)
                </label>
                <input
                  id="reg-age"
                  name="age"
                  type="number"
                  min={16}
                  className="form-input"
                  placeholder="21"
                  value={formData.age}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="auth-form-grid">
              <div className="form-field">
                <label className="form-label" htmlFor="reg-height">
                  Height (cm)
                </label>
                <input
                  id="reg-height"
                  name="height"
                  type="number"
                  min={50}
                  className="form-input"
                  placeholder="165"
                  value={formData.height}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="reg-weight">
                  Weight (kg)
                </label>
                <input
                  id="reg-weight"
                  name="weight"
                  type="number"
                  min={20}
                  className="form-input"
                  placeholder="60"
                  value={formData.weight}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="auth-form-grid">
              <div className="form-field">
                <label className="form-label" htmlFor="reg-password">
                  Password
                </label>
                <div className="password-input-wrap">
                  <input
                    id="reg-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    className="form-input"
                    placeholder="Min. 8 characters"
                    value={formData.password}
                    onChange={handleChange}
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
                <span className="auth-field-hint">At least 8 characters</span>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="reg-role">
                  Account Role
                </label>
                <select
                  id="reg-role"
                  name="role"
                  className="form-select"
                  value={formData.role}
                  onChange={handleChange}
                >
                  <option value="user">user</option>
                  <option value="admin">admin</option>
                </select>
                <span className="auth-field-hint">Select standard user or catalog admin</span>
              </div>
            </div>

            <button type="submit" className="btn btn-primary auth-submit-btn" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 size={18} className="spin-icon" />
                  Creating Account...
                </>
              ) : (
                <>
                  <UserPlus size={18} />
                  Create Nutrify Account
                </>
              )}
            </button>
          </form>

          <p className="auth-switch">
            Already registered? <Link to="/login">Sign in here</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
