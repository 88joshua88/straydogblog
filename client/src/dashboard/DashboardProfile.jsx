import { useState, useEffect, useRef } from 'react';
import Modal from '../components/Modal';
import { uploadImage } from '../utils/cloudinary';
import { apiFetch } from '../utils/api';

// ── Small edit pencil button ──────────────────────────────
function EditBtn({ onClick, label = 'Edit' }) {
  return (
    <button className="profile-edit-btn" onClick={onClick} title={label}>
      ✎
    </button>
  );
}

// ── Generic text field modal ──────────────────────────────
function TextModal({ title, value, multiline, onSave, onClose }) {
  const [val, setVal] = useState(value || '');
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    await onSave(val);
    setSaving(false);
  }

  return (
    <Modal title={title} onClose={onClose}>
      {multiline ? (
        <textarea
          className="modal-input modal-textarea"
          value={val}
          onChange={e => setVal(e.target.value)}
          rows={4}
          autoFocus
        />
      ) : (
        <input
          className="modal-input"
          type="text"
          value={val}
          onChange={e => setVal(e.target.value)}
          autoFocus
        />
      )}
      <div className="modal-actions">
        <button className="btn btn-outline btn-sm" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary btn-sm" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>
    </Modal>
  );
}

// ── Image upload modal ────────────────────────────────────
function ImageModal({ title, onSave, onClose }) {
  const inputRef = useRef();
  const [preview, setPreview] = useState(null);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  function handleFile(e) {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setError('');
  }

  async function handleSave() {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file);
      await onSave(url);
    } catch {
      setError('Upload failed. Check your Cloudinary config.');
    } finally {
      setUploading(false);
    }
  }

  return (
    <Modal title={title} onClose={onClose}>
      <div
        className="image-drop-zone"
        onClick={() => inputRef.current.click()}
      >
        {preview
          ? <img src={preview} alt="preview" className="image-preview" />
          : <span className="image-drop-hint">Click to choose an image</span>
        }
      </div>
      <input ref={inputRef} type="file" accept="image/*" hidden onChange={handleFile} />
      {error && <p className="field-error" style={{ marginTop: 8 }}>{error}</p>}
      <div className="modal-actions">
        <button className="btn btn-outline btn-sm" onClick={onClose}>Cancel</button>
        <button
          className="btn btn-primary btn-sm"
          onClick={handleSave}
          disabled={!file || uploading}
        >
          {uploading ? 'Uploading…' : 'Save'}
        </button>
      </div>
    </Modal>
  );
}

// ── Main profile page ─────────────────────────────────────
export default function DashboardProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // { type, field? }

  useEffect(() => {
    apiFetch('/api/users/me')
      .then(setProfile)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  async function saveField(field, value) {
    const updated = await apiFetch('/api/users/me', {
      method: 'PUT',
      body: JSON.stringify({ [field]: value }),
    });
    setProfile(updated);
    localStorage.setItem('sdb_user', JSON.stringify(updated));
    setModal(null);
  }

  if (loading) return <div className="profile-loading">Loading profile…</div>;
  if (!profile) return <div className="profile-loading">Could not load profile. Are you signed in?</div>;

  const initials = profile.name
    ? profile.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
    : '??';

  return (
    <div className="profile-page">

      {/* ── Cover photo ── */}
      <div className="profile-cover" style={profile.coverPhoto ? { backgroundImage: `url(${profile.coverPhoto})` } : {}}>
        <div className="profile-cover-overlay" />
        <EditBtn label="Edit cover photo" onClick={() => setModal({ type: 'image', field: 'coverPhoto', title: 'Update Cover Photo' })} />
      </div>

      {/* ── Avatar + name row ── */}
      <div className="profile-identity">
        <div className="profile-avatar-wrap">
          <div className="profile-avatar">
            {profile.avatar
              ? <img src={profile.avatar} alt={profile.name} />
              : <span className="profile-initials">{initials}</span>
            }
          </div>
          <EditBtn label="Edit profile photo" onClick={() => setModal({ type: 'image', field: 'avatar', title: 'Update Profile Photo' })} />
        </div>

        <div className="profile-name-block">
          <div className="profile-name-row">
            <h1 className="profile-name">{profile.name}</h1>
            <EditBtn onClick={() => setModal({ type: 'text', field: 'name', label: 'Full Name', title: 'Edit Name' })} />
          </div>
          <p className="profile-username">@{profile.username}</p>
        </div>
      </div>

      {/* ── Info cards ── */}
      <div className="profile-body">

        <div className="profile-card">
          <div className="profile-card-header">
            <h3 className="profile-card-title">About</h3>
            <EditBtn onClick={() => setModal({ type: 'text', field: 'bio', multiline: true, label: 'Bio', title: 'Edit Bio' })} />
          </div>
          <p className="profile-card-value">
            {profile.bio || <span className="profile-empty">No bio yet. Tell the pack who you are.</span>}
          </p>
        </div>

        <div className="profile-card">
          <div className="profile-card-header">
            <h3 className="profile-card-title">Location</h3>
            <EditBtn onClick={() => setModal({ type: 'text', field: 'location', label: 'Location', title: 'Edit Location' })} />
          </div>
          <p className="profile-card-value">
            {profile.location || <span className="profile-empty">Where are you based?</span>}
          </p>
        </div>

        <div className="profile-card">
          <div className="profile-card-header">
            <h3 className="profile-card-title">Account</h3>
          </div>
          <div className="profile-meta-list">
            <div className="profile-meta-item">
              <span className="profile-meta-label">Email</span>
              <span className="profile-meta-value">{profile.email}</span>
            </div>
            <div className="profile-meta-item">
              <span className="profile-meta-label">Member since</span>
              <span className="profile-meta-value">
                {new Date(profile.createdAt).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
              </span>
            </div>
            <div className="profile-meta-item">
              <span className="profile-meta-label">Email verified</span>
              <span className={`profile-badge ${profile.emailVerified ? 'badge-ok' : 'badge-warn'}`}>
                {profile.emailVerified ? 'Verified' : 'Not verified'}
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* ── Modals ── */}
      {modal?.type === 'image' && (
        <ImageModal
          title={modal.title}
          onSave={url => saveField(modal.field, url)}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.type === 'text' && (
        <TextModal
          title={modal.title}
          value={profile[modal.field]}
          multiline={modal.multiline}
          onSave={val => saveField(modal.field, val)}
          onClose={() => setModal(null)}
        />
      )}

    </div>
  );
}
