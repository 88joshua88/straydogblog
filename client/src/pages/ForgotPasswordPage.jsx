import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState('');

  const emailError = touched && !email.trim() ? 'Email is required.' : '';

  async function handleSubmit(e) {
    e.preventDefault();
    setTouched(true);
    if (!email.trim()) return;

    setLoading(true);
    setServerError('');

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (!res.ok) {
        setServerError(data.message || 'Something went wrong.');
      } else {
        setSent(true);
      }
    } catch {
      setServerError('Could not reach the server. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-header">
            <span className="section-tag">Check your inbox</span>
            <h1 className="auth-title">Reset Link Sent</h1>
            <p className="auth-sub">
              If <strong>{email}</strong> is registered, you'll receive a password reset email shortly.
            </p>
            <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              <Link to="/login" className="terms-link">Back to sign in</Link>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <span className="section-tag">Account recovery</span>
          <h1 className="auth-title">Forgot Password</h1>
          <p className="auth-sub">Enter your email and we'll send you a reset link.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="field-group">
            <label htmlFor="email">Email</label>
            <input
              id="email" name="email" type="email"
              placeholder="maya@example.com"
              value={email}
              onChange={e => { setEmail(e.target.value); setServerError(''); }}
              onBlur={() => setTouched(true)}
              className={emailError ? 'input-error' : ''}
              autoComplete="email"
            />
            {emailError && <span className="field-error">{emailError}</span>}
          </div>

          {serverError && <p className="server-error">{serverError}</p>}

          <button
            type="submit"
            className={`btn btn-primary btn-full ${!email.trim() ? 'btn-disabled' : ''}`}
            disabled={loading}
          >
            {loading ? 'Sending…' : 'Send Reset Link'}
          </button>
        </form>

        <p className="auth-footer-text">
          Remembered it? <Link to="/login" className="terms-link">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
