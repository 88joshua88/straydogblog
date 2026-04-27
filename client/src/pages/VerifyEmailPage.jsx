import { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('loading'); // loading | success | error
  const [message, setMessage] = useState('');

  useEffect(() => {
    const token = searchParams.get('token');
    const uid = searchParams.get('uid');

    if (!token || !uid) {
      setStatus('error');
      setMessage('This verification link is incomplete or invalid.');
      return;
    }

    fetch(`/api/auth/verify-email?token=${token}&uid=${uid}`)
      .then(res => res.json().then(data => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (ok) {
          localStorage.setItem('sdb_user', JSON.stringify(data.user));
          setStatus('success');
          setTimeout(() => navigate('/dashboard'), 2000);
        } else {
          setStatus('error');
          setMessage(data.message || 'Verification failed.');
        }
      })
      .catch(() => {
        setStatus('error');
        setMessage('Could not reach the server. Please try again.');
      });
  }, []);

  return (
    <div className="auth-page">
      <div className="auth-card">
        {status === 'loading' && (
          <div className="auth-header">
            <p className="auth-sub">Verifying your email…</p>
          </div>
        )}

        {status === 'success' && (
          <div className="auth-header">
            <span className="section-tag">All good</span>
            <h1 className="auth-title">Email Verified</h1>
            <p className="auth-sub">Your account is confirmed. Taking you to your dashboard…</p>
          </div>
        )}

        {status === 'error' && (
          <div className="auth-header">
            <span className="section-tag">Problem</span>
            <h1 className="auth-title">Verification Failed</h1>
            <p className="auth-sub">{message}</p>
            <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              Already verified? <Link to="/login" className="terms-link">Sign in</Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
