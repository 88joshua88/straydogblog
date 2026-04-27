import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Modal from '../components/Modal';

const INITIAL = { email: '', password: '' };

function validate(fields) {
  const errs = {};
  if (!fields.email.trim()) errs.email = 'Email is required.';
  if (!fields.password) errs.password = 'Password is required.';
  return errs;
}

export default function LoginPage() {
  const navigate = useNavigate();
  const [fields, setFields] = useState(INITIAL);
  const [touched, setTouched] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendDone, setResendDone] = useState(false);

  const errors = validate(fields);
  const isComplete = Object.keys(errors).length === 0;

  function handleChange(e) {
    const { name, value } = e.target;
    setFields(f => ({ ...f, [name]: value }));
    setServerError('');
  }

  function handleBlur(e) {
    setTouched(t => ({ ...t, [e.target.name]: true }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setTouched({ email: true, password: true });
    if (!isComplete) return;

    setLoading(true);
    setServerError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.code === 'EMAIL_NOT_VERIFIED') {
          setShowVerifyModal(true);
        } else {
          setServerError(data.message || 'Invalid email or password.');
        }
        return;
      }

      localStorage.setItem('sdb_user', JSON.stringify(data.user));
      navigate('/dashboard');
    } catch {
      setServerError('Could not reach the server. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setResendLoading(true);
    try {
      await fetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: fields.email }),
      });
      setResendDone(true);
    } catch {
      // silently fail — user can try again
    } finally {
      setResendLoading(false);
    }
  }

  return (
    <div className="auth-page">
      {showVerifyModal && (
        <Modal title="Email Not Verified" onClose={() => { setShowVerifyModal(false); setResendDone(false); }}>
          <div className="verify-modal-body">
            {resendDone ? (
              <>
                <p>A new verification link has been sent to <strong>{fields.email}</strong>.</p>
                <p className="verify-modal-note">Click the link in the email to activate your account and sign in.</p>
                <button
                  className="btn btn-primary btn-full"
                  style={{ marginTop: '1rem' }}
                  onClick={() => { setShowVerifyModal(false); setResendDone(false); }}
                >
                  OK, got it
                </button>
              </>
            ) : (
              <>
                <p>You need to verify your email address before you can sign in.</p>
                <p>We'll send a new confirmation link to <strong>{fields.email}</strong>.</p>
                <button
                  className="btn btn-primary btn-full"
                  style={{ marginTop: '1rem' }}
                  onClick={handleResend}
                  disabled={resendLoading}
                >
                  {resendLoading ? 'Sending…' : 'Send Verification Email'}
                </button>
              </>
            )}
          </div>
        </Modal>
      )}

      <div className="auth-card">
        <div className="auth-header">
          <span className="section-tag">Welcome Back</span>
          <h1 className="auth-title">Sign In</h1>
          <p className="auth-sub">Good to have you back in the pack.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>

          <div className="field-group">
            <label htmlFor="email">Email</label>
            <input
              id="email" name="email" type="email"
              placeholder="maya@example.com"
              value={fields.email}
              onChange={handleChange}
              onBlur={handleBlur}
              className={touched.email && errors.email ? 'input-error' : ''}
              autoComplete="email"
            />
            {touched.email && errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          <div className="field-group">
            <div className="label-row">
              <label htmlFor="password">Password</label>
              <button type="button" className="forgot-link" onClick={() => navigate('/forgot-password')}>Forgot password?</button>
            </div>
            <input
              id="password" name="password" type="password"
              placeholder="••••••••"
              value={fields.password}
              onChange={handleChange}
              onBlur={handleBlur}
              className={touched.password && errors.password ? 'input-error' : ''}
              autoComplete="current-password"
            />
            {touched.password && errors.password && <span className="field-error">{errors.password}</span>}
          </div>

          {serverError && <p className="server-error">{serverError}</p>}

          <button
            type="submit"
            className={`btn btn-primary btn-full ${!isComplete ? 'btn-disabled' : ''}`}
            disabled={loading}
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>

        </form>

        <p className="auth-footer-text">
          Don't have an account? <Link to="/signup" className="terms-link">Sign up</Link>
        </p>
      </div>
    </div>
  );
}
