import { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Modal from '../components/Modal';
import LocationSearch from '../components/LocationSearch';
import { uploadImage } from '../utils/cloudinary';
import { isValidVideoUrl, getEmbedUrl } from '../utils/video';
import { apiFetch } from '../utils/api';
import { ADVENTURE_TYPES } from '../utils/adventureTypes';

const todayISO = () => new Date().toISOString().slice(0, 10);

function ImagePickerBtn({ label, onFile, preview }) {
  const ref = useRef();
  return (
    <div className="img-picker" onClick={() => ref.current.click()}>
      {preview
        ? <img src={preview} alt="preview" className="img-picker-preview" />
        : (
          <div className="img-picker-empty">
            <span className="img-picker-icon">＋</span>
            <span className="img-picker-hint">{label}</span>
            <span className="img-picker-skip">Skip for now — you can add one later</span>
          </div>
        )}
      <input ref={ref} type="file" hidden onChange={e => {
        const f = e.target.files[0];
        if (f && f.type.startsWith('image/')) onFile(f);
      }} />
    </div>
  );
}

// ── Step 1: basic adventure details ─────────────────────────
function SetupStep({ onCreated }) {
  const [title, setTitle] = useState('');
  const [type, setType] = useState('');
  const [imgFile, setImgFile] = useState(null);
  const [imgPreview, setImgPreview] = useState('');
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const canSubmit = title.trim() && type;

  async function handleStart() {
    const errs = {};
    if (!title.trim()) errs.title = 'Please enter a title.';
    if (!type) errs.type = 'Please choose an adventure type.';
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSaving(true);
    try {
      let featuredImage = '';
      if (imgFile) {
        try { featuredImage = await uploadImage(imgFile); } catch { /* Cloudinary not configured — skip */ }
      }
      const adventure = await apiFetch('/api/adventures', {
        method: 'POST',
        body: JSON.stringify({ title, type, featuredImage }),
      });
      onCreated(adventure);
    } catch (err) {
      setErrors({ title: err.message || 'Could not create adventure.' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="create-step">
      <div className="create-step-header">
        <span className="section-tag">Step 1 of 2</span>
        <h1 className="create-title">Start Your Adventure</h1>
        <p className="create-sub">Name your adventure, pick a type, and add an optional cover photo.</p>
      </div>

      <div className="create-form">
        <div className="field-group">
          <label>Adventure Title</label>
          <input
            type="text"
            className={`modal-input ${errors.title ? 'input-error' : ''}`}
            placeholder="e.g. Crossing Patagonia Solo"
            value={title}
            onChange={e => { setTitle(e.target.value); setErrors(e => ({ ...e, title: '' })); }}
          />
          {errors.title && <span className="field-error">{errors.title}</span>}
        </div>

        <div className="field-group">
          <label>Adventure Type</label>
          <div className="type-picker">
            {ADVENTURE_TYPES.map(t => (
              <button
                key={t.value}
                type="button"
                className={`type-pill ${type === t.value ? 'type-pill--active' : ''}`}
                onClick={() => { setType(t.value); setErrors(e => ({ ...e, type: '' })); }}
              >
                <span className="type-pill-icon">{t.icon}</span>
                <span>{t.label}</span>
              </button>
            ))}
          </div>
          {errors.type && <span className="field-error">{errors.type}</span>}
        </div>

        <div className="field-group">
          <label>Featured Image <span className="label-hint">(optional)</span></label>
          <ImagePickerBtn label="Choose cover image" onFile={f => { setImgFile(f); setImgPreview(URL.createObjectURL(f)); }} preview={imgPreview} />
        </div>

        <button
          className={`btn btn-primary btn-full ${!canSubmit ? 'btn-disabled' : ''}`}
          onClick={handleStart}
          disabled={saving}
        >
          {saving ? 'Creating…' : 'Start Adventure →'}
        </button>
      </div>
    </div>
  );
}

const CHAR_LIMIT = 220;

// ── Checkpoint modal form ────────────────────────────────────
const BLANK_CP = { title: '', text: '', imgFile: null, imgPreview: '', videoLink: '', location: null, date: todayISO() };

function CheckpointModal({ adventureId, onSaved, onClose }) {
  const [form, setForm] = useState(BLANK_CP);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  function setField(key, val) {
    setForm(f => ({ ...f, [key]: val }));
    setErrors(e => ({ ...e, [key]: '' }));
  }

  function validate() {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Please give this checkpoint a title.';
    if (!form.text.trim()) errs.text = 'Write something about this checkpoint.';
    if (!form.location?.name) errs.location = 'Please select a location.';
    if (form.videoLink && !isValidVideoUrl(form.videoLink)) errs.videoLink = 'Must be a YouTube or Vimeo URL.';
    return errs;
  }

  async function handleSave() {
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSaving(true);
    try {
      let image = '';
      if (form.imgFile) {
        try { image = await uploadImage(form.imgFile); } catch { /* Cloudinary not configured — skip */ }
      }
      const updated = await apiFetch(`/api/adventures/${adventureId}/checkpoints`, {
        method: 'POST',
        body: JSON.stringify({ title: form.title, text: form.text, image, videoLink: form.videoLink, location: form.location, date: form.date }),
      });
      onSaved(updated.checkpoints);
    } catch (err) {
      setErrors({ text: err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title="Add Checkpoint" onClose={onClose}>
      <div className="field-group">
        <label>Title *</label>
        <input
          type="text"
          className={`modal-input ${errors.title ? 'input-error' : ''}`}
          placeholder="e.g. Reached base camp"
          value={form.title}
          onChange={e => setField('title', e.target.value)}
          autoFocus
        />
        {errors.title && <span className="field-error">{errors.title}</span>}
      </div>

      <div className="field-group">
        <label>Description *</label>
        <textarea
          className={`modal-input modal-textarea ${errors.text ? 'input-error' : ''}`}
          rows={5}
          placeholder="Describe this moment of your adventure…"
          value={form.text}
          onChange={e => setField('text', e.target.value)}
        />
        {errors.text && <span className="field-error">{errors.text}</span>}
      </div>

      <div className="field-group">
        <label>Location *</label>
        <LocationSearch
          value={form.location}
          onChange={loc => setField('location', loc)}
          error={errors.location}
        />
        {errors.location && <span className="field-error">{errors.location}</span>}
      </div>

      <div className="field-group">
        <label>Date</label>
        <input type="date" className="modal-input" value={form.date} onChange={e => setField('date', e.target.value)} />
      </div>

      <div className="field-group">
        <label>Image <span className="label-hint">(optional)</span></label>
        <ImagePickerBtn label="Add a photo" onFile={f => setForm(p => ({ ...p, imgFile: f, imgPreview: URL.createObjectURL(f) }))} preview={form.imgPreview} />
      </div>

      <div className="field-group">
        <label>Video <span className="label-hint">(YouTube or Vimeo link only)</span></label>
        <input
          type="text"
          className={`modal-input ${errors.videoLink ? 'input-error' : ''}`}
          placeholder="https://youtube.com/watch?v=..."
          value={form.videoLink}
          onChange={e => setField('videoLink', e.target.value)}
        />
        {errors.videoLink && <span className="field-error">{errors.videoLink}</span>}
      </div>

      <div className="modal-actions">
        <button className="btn btn-outline btn-sm" onClick={onClose}>Cancel</button>
        <button
          className={`btn btn-primary btn-sm ${!form.title.trim() || !form.text.trim() ? 'btn-disabled' : ''}`}
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? 'Saving…' : 'Save Checkpoint'}
        </button>
      </div>
    </Modal>
  );
}

// ── Single checkpoint post ───────────────────────────────────
function CheckpointPost({ cp, index }) {
  const [expanded, setExpanded] = useState(false);
  const embedUrl = cp.videoLink ? getEmbedUrl(cp.videoLink) : null;
  const long = cp.text.length > CHAR_LIMIT;

  return (
    <article className="cp-post">
      {cp.image
        ? <img src={cp.image} alt={cp.title} className="cp-post-img" />
        : <div className="cp-post-img-placeholder"><span>◈</span></div>
      }
      <div className="cp-post-body">
        <div className="cp-post-meta">
          <span className="cp-post-num">Checkpoint {index + 1}</span>
          {cp.location?.name && <span className="cp-preview-loc">📍 {cp.location.name}</span>}
          <span className="cp-preview-date">
            {new Date(cp.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
          </span>
        </div>
        {cp.title && <h3 className="cp-post-title">{cp.title}</h3>}
        <p className="cp-post-text">
          {long && !expanded ? cp.text.slice(0, CHAR_LIMIT) + '…' : cp.text}
        </p>
        {long && (
          <button className="cp-read-more" onClick={() => setExpanded(v => !v)}>
            {expanded ? 'Show less' : 'Read more'}
          </button>
        )}
        {cp.videoLink && embedUrl && (
          <div className="cp-video-wrap" style={{ marginTop: 16 }}>
            <iframe src={embedUrl} title={cp.title} frameBorder="0" allowFullScreen className="cp-video" />
          </div>
        )}
      </div>
    </article>
  );
}

// ── Step 2: checkpoint feed ──────────────────────────────────
function CheckpointsStep({ adventure, onEnd }) {
  const [checkpoints, setCheckpoints] = useState(adventure.checkpoints || []);
  const [modalOpen, setModalOpen] = useState(false);
  const [ending, setEnding] = useState(false);

  const sorted = [...checkpoints].sort((a, b) => new Date(a.date) - new Date(b.date));
  const canEnd = checkpoints.length >= 2;

  async function handleEnd() {
    setEnding(true);
    try {
      await apiFetch(`/api/adventures/${adventure._id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: 'completed' }),
      });
      onEnd(adventure._id);
    } catch {
      setEnding(false);
    }
  }

  return (
    <div className="cp-feed-page">
      {/* Adventure header */}
      <div className="cp-feed-header">
        <span className="section-tag">{checkpoints.length} checkpoint{checkpoints.length !== 1 ? 's' : ''}</span>
        <h1 className="create-title">{adventure.title}</h1>
      </div>

      {/* Empty state */}
      {sorted.length === 0 && (
        <div className="cp-empty" onClick={() => setModalOpen(true)}>
          <span className="cp-empty-icon">+</span>
          <p>Click to add your first checkpoint</p>
        </div>
      )}

      {/* Feed */}
      {sorted.map((cp, i) => (
        <CheckpointPost key={cp._id || i} cp={cp} index={i} />
      ))}

      {/* Inline continuation prompt */}
      <div className="cp-continue-block">
        <div className="cp-continue-line" />
        <button className="cp-continue-btn" onClick={() => setModalOpen(true)}>
          <span className="cp-continue-icon">+</span>
          <span>Continue the story</span>
        </button>
        <div className="cp-continue-line" />
      </div>

      {/* End adventure */}
      <div className="cp-end-block">
        <button
          className={`btn btn-primary cp-feed-end-btn ${!canEnd ? 'btn-disabled' : ''}`}
          onClick={handleEnd}
          disabled={!canEnd || ending}
        >
          {ending ? 'Finishing…' : '🏁 End Adventure'}
        </button>
        {!canEnd && (
          <p className="cp-feed-end-hint">
            Add {2 - checkpoints.length} more checkpoint{2 - checkpoints.length !== 1 ? 's' : ''} to end the adventure
          </p>
        )}
      </div>

      {modalOpen && (
        <CheckpointModal
          adventureId={adventure._id}
          onSaved={cps => { setCheckpoints(cps); setModalOpen(false); }}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  );
}

// ── Root component ───────────────────────────────────────────
export default function CreateAdventurePage() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('sdb_user') || 'null');
  const [step, setStep] = useState('setup');
  const [adventure, setAdventure] = useState(null);

  if (!user) {
    return (
      <div className="placeholder-page">
        <h1>Sign in to create an adventure</h1>
        <Link to="/login" className="btn btn-primary" style={{ marginTop: 16 }}>Sign In</Link>
      </div>
    );
  }

  return (
    <div className="create-page">
      <div className="create-container">
        {step === 'setup' && (
          <SetupStep onCreated={adv => { setAdventure(adv); setStep('checkpoints'); }} />
        )}
        {step === 'checkpoints' && adventure && (
          <CheckpointsStep adventure={adventure} onEnd={id => navigate(`/adventures/${id}`)} />
        )}
      </div>
    </div>
  );
}
