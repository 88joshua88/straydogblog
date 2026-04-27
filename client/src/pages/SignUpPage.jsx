import { useState } from 'react';
import { Link } from 'react-router-dom';
import Modal from '../components/Modal';

const INITIAL = { name: '', username: '', email: '', password: '', terms: false };

function validate(fields) {
  const errs = {};
  if (!fields.name.trim()) errs.name = 'Name is required.';
  if (!fields.username.trim()) errs.username = 'Username is required.';
  else if (!/^[a-z0-9_]{3,20}$/i.test(fields.username)) errs.username = '3–20 characters, letters, numbers and underscores only.';
  if (!fields.email.trim()) errs.email = 'Email is required.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) errs.email = 'Enter a valid email address.';
  if (!fields.password) errs.password = 'Password is required.';
  else if (fields.password.length < 8) errs.password = 'Password must be at least 8 characters.';
  if (!fields.terms) errs.terms = 'You must accept the Terms & Conditions.';
  return errs;
}

export default function SignUpPage() {
  const [fields, setFields] = useState(INITIAL);
  const [touched, setTouched] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const [verifyEmail, setVerifyEmail] = useState(''); // non-empty = show popup

  const errors = validate(fields);
  const isComplete = Object.keys(errors).length === 0;

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setFields(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
    setServerError('');
  }

  function handleBlur(e) {
    setTouched(t => ({ ...t, [e.target.name]: true }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setTouched({ name: true, username: true, email: true, password: true, terms: true });
    if (!isComplete) return;

    setLoading(true);
    setServerError('');

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fields.name,
          username: fields.username,
          email: fields.email,
          password: fields.password,
          termsAccepted: fields.terms,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setServerError(data.message || 'Something went wrong. Please try again.');
        return;
      }

      setVerifyEmail(fields.email);
    } catch {
      setServerError('Could not reach the server. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      {verifyEmail && (
        <Modal title="Check Your Email" onClose={() => setVerifyEmail('')}>
          <div className="verify-modal-body">
            <p>
              We've sent a verification link to <strong>{verifyEmail}</strong>.
            </p>
            <p>
              Click the link in the email to confirm your address and gain access to your account. The link will take you straight to your dashboard.
            </p>
            <p className="verify-modal-note">
              Can't find it? Check your spam folder. If it still hasn't arrived after a minute, close this and try signing up again.
            </p>
            <button className="btn btn-primary btn-full" style={{ marginTop: '1rem' }} onClick={() => setVerifyEmail('')}>
              OK, got it
            </button>
          </div>
        </Modal>
      )}

      <div className="auth-card">
        <div className="auth-header">
          <span className="section-tag">Join the Pack</span>
          <h1 className="auth-title">Create Account</h1>
          <p className="auth-sub">Start documenting your adventures.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>

          <div className="field-group">
            <label htmlFor="name">Full Name</label>
            <input
              id="name" name="name" type="text"
              placeholder="Maya Thornton"
              value={fields.name}
              onChange={handleChange}
              onBlur={handleBlur}
              className={touched.name && errors.name ? 'input-error' : ''}
              autoComplete="name"
            />
            {touched.name && errors.name && <span className="field-error">{errors.name}</span>}
          </div>

          <div className="field-group">
            <label htmlFor="username">Username</label>
            <div className="input-prefix-wrap">
              <span className="input-prefix">@</span>
              <input
                id="username" name="username" type="text"
                placeholder="mayathornton"
                value={fields.username}
                onChange={handleChange}
                onBlur={handleBlur}
                className={touched.username && errors.username ? 'input-error' : ''}
                autoComplete="username"
              />
            </div>
            {touched.username && errors.username && <span className="field-error">{errors.username}</span>}
          </div>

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
            <label htmlFor="password">Password <span className="label-hint">(min. 8 characters)</span></label>
            <input
              id="password" name="password" type="password"
              placeholder="••••••••"
              value={fields.password}
              onChange={handleChange}
              onBlur={handleBlur}
              className={touched.password && errors.password ? 'input-error' : ''}
              autoComplete="new-password"
            />
            {touched.password && errors.password && <span className="field-error">{errors.password}</span>}
          </div>

          <div className="field-group terms-group">
            <label className={`terms-label ${touched.terms && errors.terms ? 'terms-error' : ''}`}>
              <input
                type="checkbox" name="terms"
                checked={fields.terms}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              <span>
                I agree to the{' '}
                <Link to="/terms" className="terms-link">Terms &amp; Conditions</Link>
              </span>
            </label>
            {touched.terms && errors.terms && <span className="field-error">{errors.terms}</span>}
          </div>

          {serverError && <p className="server-error">{serverError}</p>}

          <button
            type="submit"
            className={`btn btn-primary btn-full ${!isComplete ? 'btn-disabled' : ''}`}
            disabled={loading}
          >
            {loading ? 'Creating account…' : 'Create Account'}
          </button>

        </form>

        <p className="auth-footer-text">
          Already have an account? <Link to="/login" className="terms-link">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
