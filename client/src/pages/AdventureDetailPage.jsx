import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getEmbedUrl, isValidVideoUrl } from '../utils/video';
import { uploadImage } from '../utils/cloudinary';
import { apiFetch } from '../utils/api';
import LocationSearch from '../components/LocationSearch';

// ── Share button ─────────────────────────────────────────────
function ShareBtn() {
  const [copied, setCopied] = useState(false);
  function copy() {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }
  return (
    <button className="share-btn" onClick={copy}>
      {copied ? '✓ Copied!' : '↗ Share'}
    </button>
  );
}

// ── Single checkpoint — blog-post view ───────────────────────
function CheckpointBlogPost({ cp, index, total }) {
  const embedUrl = cp.videoLink ? getEmbedUrl(cp.videoLink) : null;
  return (
    <article className="blog-cp">
      {cp.image && (
        <div className="blog-cp-img-wrap">
          <img src={cp.image} alt={cp.title || `Checkpoint ${index + 1}`} className="blog-cp-img" />
        </div>
      )}
      <div className="blog-cp-content">
        {cp.title && <h2 className="blog-cp-title">{cp.title}</h2>}
        <div className="blog-cp-meta">
          {cp.location?.name && <span className="blog-cp-loc">📍 {cp.location.name}</span>}
          <span className="blog-cp-date">
            {new Date(cp.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
          </span>
        </div>
        <p className="blog-cp-text">{cp.text}</p>
        {embedUrl && (
          <div className="blog-cp-video-wrap">
            <iframe
              src={embedUrl}
              title={cp.title || `Checkpoint ${index + 1}`}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="blog-cp-video"
            />
          </div>
        )}
      </div>
      {index < total - 1 && <hr className="blog-divider" />}
    </article>
  );
}

// ── Edit mode ────────────────────────────────────────────────
const todayISO = () => new Date().toISOString().slice(0, 10);

function EditAdventureView({ adventure, onSave, onCancel, saving }) {
  const [draft, setDraft] = useState(() => JSON.parse(JSON.stringify(adventure)));
  const [errors, setErrors] = useState({});
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingCp, setUploadingCp] = useState({});

  const sorted = [...draft.checkpoints].sort((a, b) => new Date(a.date) - new Date(b.date));
  // We edit the draft.checkpoints directly (not sorted copy) to preserve order

  function setField(field, value) {
    setDraft(d => ({ ...d, [field]: value }));
  }

  function updateCp(idx, field, value) {
    setDraft(d => {
      const cps = [...d.checkpoints];
      cps[idx] = { ...cps[idx], [field]: value };
      return { ...d, checkpoints: cps };
    });
    setErrors(e => { const n = { ...e }; delete n[`cp_${idx}_${field}`]; return n; });
  }

  function removeCp(idx) {
    setDraft(d => ({ ...d, checkpoints: d.checkpoints.filter((_, i) => i !== idx) }));
  }

  function addCp() {
    setDraft(d => ({
      ...d,
      checkpoints: [...d.checkpoints, {
        _id: 'new_' + Date.now(),
        title: '', text: '', image: '', videoLink: '', location: null, date: todayISO(),
      }],
    }));
  }

  async function handleCoverImg(file) {
    setUploadingCover(true);
    try { setField('featuredImage', await uploadImage(file)); } catch { /* skip */ }
    setUploadingCover(false);
  }

  async function handleCpImg(idx, file) {
    setUploadingCp(u => ({ ...u, [idx]: true }));
    try { updateCp(idx, 'image', await uploadImage(file)); } catch { /* skip */ }
    setUploadingCp(u => ({ ...u, [idx]: false }));
  }

  function validate() {
    const errs = {};
    draft.checkpoints.forEach((cp, i) => {
      if (!cp.text?.trim()) errs[`cp_${i}_text`] = 'Description is required.';
      if (cp.videoLink && !isValidVideoUrl(cp.videoLink)) errs[`cp_${i}_videoLink`] = 'Must be a YouTube or Vimeo URL.';
    });
    return errs;
  }

  function handleSave() {
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    onSave(draft);
  }

  return (
    <div className="edit-page">
      {/* Sticky edit bar */}
      <div className="edit-topbar">
        <span className="edit-mode-label">✏️ Editing Adventure</span>
        <div className="edit-topbar-actions">
          <button className="btn btn-outline btn-sm" onClick={onCancel} disabled={saving}>Cancel</button>
          <button className="btn btn-primary btn-sm" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </div>

      <div className="edit-container">
        {/* Adventure-level fields */}
        <div className="edit-adv-fields">
          <div className="field-group">
            <label>Adventure Title</label>
            <input
              type="text"
              className="modal-input"
              value={draft.title}
              onChange={e => setField('title', e.target.value)}
            />
          </div>
          <div className="field-group">
            <label>Cover Image</label>
            <div className="edit-img-row">
              {draft.featuredImage && (
                <img src={draft.featuredImage} alt="cover" className="edit-cover-thumb" />
              )}
              <label className="btn btn-outline btn-sm edit-file-label">
                {uploadingCover ? 'Uploading…' : draft.featuredImage ? 'Change Image' : '+ Add Image'}
                <input type="file" hidden onChange={e => {
                  const f = e.target.files[0];
                  if (f && f.type.startsWith('image/')) handleCoverImg(f);
                }} />
              </label>
            </div>
          </div>
        </div>

        {/* Checkpoints */}
        <h3 className="edit-section-title">Checkpoints</h3>

        {draft.checkpoints.map((cp, idx) => (
          <div key={cp._id || idx} className="edit-cp-card">
            <div className="edit-cp-header">
              <span className="edit-cp-num">Checkpoint {idx + 1}</span>
              <button className="edit-cp-remove" onClick={() => removeCp(idx)}>✕ Remove</button>
            </div>

            {/* Image */}
            <div className="field-group">
              <label>Photo <span className="label-hint">(optional)</span></label>
              <div className="edit-img-row">
                {cp.image && <img src={cp.image} alt="" className="edit-cp-thumb" />}
                <label className="btn btn-outline btn-sm edit-file-label">
                  {uploadingCp[idx] ? 'Uploading…' : cp.image ? 'Change' : '+ Add Photo'}
                  <input type="file" hidden onChange={e => {
                    const f = e.target.files[0];
                    if (f && f.type.startsWith('image/')) handleCpImg(idx, f);
                  }} />
                </label>
              </div>
            </div>

            {/* Title */}
            <div className="field-group">
              <label>Title</label>
              <input type="text" className="modal-input" value={cp.title || ''} placeholder="Checkpoint title"
                onChange={e => updateCp(idx, 'title', e.target.value)} />
            </div>

            {/* Location */}
            <div className="field-group">
              <label>Location</label>
              <LocationSearch
                key={String(cp._id || idx)}
                value={cp.location}
                onChange={loc => updateCp(idx, 'location', loc)}
              />
            </div>

            {/* Date */}
            <div className="field-group">
              <label>Date</label>
              <input type="date" className="modal-input"
                value={cp.date ? new Date(cp.date).toISOString().slice(0, 10) : todayISO()}
                onChange={e => updateCp(idx, 'date', e.target.value)} />
            </div>

            {/* Description */}
            <div className="field-group">
              <label>Description *</label>
              <textarea
                className={`modal-input modal-textarea ${errors[`cp_${idx}_text`] ? 'input-error' : ''}`}
                rows={5}
                placeholder="Describe this moment of your adventure…"
                value={cp.text || ''}
                onChange={e => updateCp(idx, 'text', e.target.value)}
              />
              {errors[`cp_${idx}_text`] && <span className="field-error">{errors[`cp_${idx}_text`]}</span>}
            </div>

            {/* Video */}
            <div className="field-group">
              <label>Video <span className="label-hint">(YouTube or Vimeo link)</span></label>
              <input type="text" className={`modal-input ${errors[`cp_${idx}_videoLink`] ? 'input-error' : ''}`}
                placeholder="https://youtube.com/watch?v=..."
                value={cp.videoLink || ''}
                onChange={e => updateCp(idx, 'videoLink', e.target.value)} />
              {errors[`cp_${idx}_videoLink`] && <span className="field-error">{errors[`cp_${idx}_videoLink`]}</span>}
            </div>
          </div>
        ))}

        <button className="btn btn-outline edit-add-cp-btn" onClick={addCp}>
          + Add Checkpoint
        </button>
      </div>
    </div>
  );
}

// ── Main component ───────────────────────────────────────────
export default function AdventureDetailPage() {
  const { id } = useParams();
  const [adventure, setAdventure] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);

  const user = JSON.parse(localStorage.getItem('sdb_user') || 'null');

  useEffect(() => {
    const headers = user?._id ? { 'X-User-Id': user._id } : {};
    fetch(`/api/adventures/${id}`, { headers })
      .then(r => r.json())
      .then(data => {
        if (data.message && !data.title) { setError(data.message); }
        else { setAdventure(data); setSaved(!!data.isSaved); }
      })
      .catch(() => setError('Could not load adventure.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="adv-loading">Loading adventure…</div>;
  if (error)   return <div className="adv-loading">{error}</div>;

  const isOwner = user?._id && adventure.author?._id?.toString() === user._id;
  const sorted  = [...adventure.checkpoints].sort((a, b) => new Date(a.date) - new Date(b.date));

  async function handleToggleSave() {
    if (!user) return;
    setSaveLoading(true);
    try {
      const method = saved ? 'DELETE' : 'POST';
      await apiFetch(`/api/adventures/${id}/save`, { method });
      setSaved(s => !s);
    } catch { /* ignore */ }
    setSaveLoading(false);
  }

  async function handleSaveEdit(draft) {
    setSaving(true);
    try {
      const updated = await apiFetch(`/api/adventures/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: draft.title,
          featuredImage: draft.featuredImage,
          type: draft.type,
          checkpoints: draft.checkpoints.map(cp => ({
            ...(cp._id && !String(cp._id).startsWith('new_') ? { _id: cp._id } : {}),
            title: cp.title || '',
            text: cp.text || '',
            image: cp.image || '',
            videoLink: cp.videoLink || '',
            location: cp.location || { name: '' },
            date: cp.date ? new Date(cp.date) : new Date(),
          })),
        }),
      });
      setAdventure({ ...updated, isSaved: saved });
      setEditMode(false);
    } catch (err) {
      alert(err.message || 'Could not save changes.');
    }
    setSaving(false);
  }

  // ── Edit mode ──
  if (editMode) {
    return (
      <EditAdventureView
        adventure={adventure}
        onSave={handleSaveEdit}
        onCancel={() => setEditMode(false)}
        saving={saving}
      />
    );
  }

  // ── View mode ──
  return (
    <div className="adv-detail">

      {/* Hero */}
      <div className="adv-hero" style={adventure.featuredImage ? { backgroundImage: `url(${adventure.featuredImage})` } : {}}>
        <div className="adv-hero-overlay" />
        <div className="adv-hero-content">
          <Link to="/adventures" className="adv-back">← All Adventures</Link>
          <h1 className="adv-hero-title">{adventure.title}</h1>
          <div className="adv-hero-meta">
            {adventure.author?.avatar
              ? <img src={adventure.author.avatar} alt={adventure.author.name} className="adv-author-avatar" />
              : <div className="adv-author-avatar adv-author-initials">{adventure.author?.name?.[0] || '?'}</div>
            }
            <span className="adv-author-name">{adventure.author?.name}</span>
            <span className="adv-meta-sep">·</span>
            <span className="adv-meta-date">
              {new Date(adventure.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
            </span>
            <span className="adv-meta-sep">·</span>
            <span className="adv-meta-count">{sorted.length} checkpoint{sorted.length !== 1 ? 's' : ''}</span>
          </div>
        </div>
      </div>

      {/* Action bar */}
      <div className="adv-action-bar">
        <div className="adv-action-inner">
          <div className="adv-action-left">
            {!isOwner && user && (
              <button
                className={`save-btn${saved ? ' save-btn--saved' : ''}`}
                onClick={handleToggleSave}
                disabled={saveLoading}
              >
                {saved ? '🔖 Saved' : '🔖 Save Trip'}
              </button>
            )}
          </div>
          <div className="adv-action-right">
            {isOwner && (
              <button className="btn btn-outline btn-sm" onClick={() => setEditMode(true)}>
                ✏️ Edit
              </button>
            )}
            <ShareBtn />
          </div>
        </div>
      </div>

      {/* Blog body */}
      <div className="blog-body">
        {sorted.length === 0 ? (
          <div className="dash-empty" style={{ textAlign: 'center', padding: '60px 0' }}>
            <p>No checkpoints yet.</p>
          </div>
        ) : (
          sorted.map((cp, i) => (
            <CheckpointBlogPost key={cp._id || i} cp={cp} index={i} total={sorted.length} />
          ))
        )}
      </div>

    </div>
  );
}
