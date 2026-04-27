import { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [done, setDone] = useState(false);

  const passwordError = touched.password && password.length < 8
    ? 'Password must be at least 8 characters.'
    : '';
  const confirmError = touched.confirm && confirm !== password
    ? 'Passwords do not match.'
    : '';

  const isValid = password.length >= 8 && confirm === password;

  async function handleSubmit(e) {
    e.preventDefault();
    setTouched({ password: true, confirm: true });
    if (!isValid) return;

    setLoading(true);
    setServerError('');

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setServerError(data.message || 'Something went wrong.');
      } else {
        setDone(true);
        setTimeout(() => navigate('/login'), 3000);
      }
    } catch {
      setServerError('Could not reach the server. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  if (!token) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-header">
            <span className="section-tag">Problem</span>
            <h1 className="auth-title">Invalid Link</h1>
            <p className="auth-sub">This reset link is missing a token. Please request a new one.</p>
            <Link to="/forgot-password" className="btn btn-primary" style={{ marginTop: '1.5rem', display: 'inline-block' }}>
              Request New Link
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-header">
            <span className="section-tag">All done</span>
            <h1 className="auth-title">Password Updated</h1>
            <p className="auth-sub">Your password has been reset. Redirecting you to sign in…</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <span className="section-tag">New password</span>
          <h1 className="auth-title">Reset Password</h1>
          <p className="auth-sub">Choose a new password for your account.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="field-group">
            <label htmlFor="password">New Password</label>
            <input
              id="password" name="password" type="password"
              placeholder="At least 8 characters"
              value={password}
              onChange={e => { setPassword(e.target.value); setServerError(''); }}
              onBlur={() => setTouched(t => ({ ...t, password: true }))}
              className={passwordError ? 'input-error' : ''}
              autoComplete="new-password"
            />
            {passwordError && <span className="field-error">{passwordError}</span>}
          </div>

          <div className="field-group">
            <label htmlFor="confirm">Confirm Password</label>
            <input
              id="confirm" name="confirm" type="password"
              placeholder="Repeat your password"
              value={confirm}
              onChange={e => setConfirm(e.target.value)}
              onBlur={() => setTouched(t => ({ ...t, confirm: true }))}
              className={confirmError ? 'input-error' : ''}
              autoComplete="new-password"
            />
            {confirmError && <span className="field-error">{confirmError}</span>}
          </div>

          {serverError && <p className="server-error">{serverError}</p>}

          <button
            type="submit"
            className={`btn btn-primary btn-full ${!isValid ? 'btn-disabled' : ''}`}
            disabled={loading}
          >
            {loading ? 'Updating…' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
