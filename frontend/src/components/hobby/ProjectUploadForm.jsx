import { useEffect, useState } from 'react';
import { ImagePlus, Send, X } from 'lucide-react';
import { HOBBY_CATEGORIES } from '../../data/hobbyData';
import styles from './ProjectUploadForm.module.css';

/**
 * Modal form allowing signed-in members to submit a project to the Showcase.
 */
export default function ProjectUploadForm({ open, onClose, onSubmit }) {
  const [title, setTitle] = useState('');
  const [hobbyTag, setHobbyTag] = useState(HOBBY_CATEGORIES[0].id);
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError('Please choose an image smaller than 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
        setError('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setError('Please add both a project title and short description.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        hobbyTag,
        description: description.trim(),
        imageUrl,
      });
      setTitle('');
      setDescription('');
      setImageUrl('');
      onClose();
    } catch (err) {
      setError(err.message || 'Could not upload project.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-label="Submit a showcase project"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={styles.modal}>
        <div className={styles.header}>
          <div>
            <p className={styles.eyebrow}>Member Showcase</p>
            <h2 className={styles.title}>Share What You Made</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close submission form"
            className={styles.closeBtn}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <label className={styles.field}>
            <span>Project Title *</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Pressed Fern Watercolor Bookmark"
              required
            />
          </label>

          <label className={styles.field}>
            <span>Hobby Tag *</span>
            <select
              value={hobbyTag}
              onChange={(e) => setHobbyTag(e.target.value)}
            >
              {HOBBY_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>

          <label className={styles.field}>
            <span>Story &amp; Materials *</span>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Share the yarn, paper, or studio moment behind this piece..."
              required
            />
          </label>

          <div className={styles.uploadBox}>
            <label className={styles.uploadLabel}>
              <ImagePlus size={18} aria-hidden="true" />
              <span>
                {imageUrl ? 'Replace project photo' : 'Upload a project photo (optional)'}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className={styles.fileInput}
              />
            </label>
            {imageUrl && (
              <img
                src={imageUrl}
                alt="Project preview"
                className={styles.previewImg}
              />
            )}
          </div>

          <p className={styles.modNote}>
            New submissions enter a brief <strong>Pending review</strong> state
            so our studio curators can verify tags.
          </p>

          {error && (
            <p className={styles.errorText} role="alert">
              {error}
            </p>
          )}

          <div className={styles.actions}>
            <button type="button" onClick={onClose} className={styles.secondaryBtn}>
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={styles.primaryBtn}
            >
              <Send size={15} aria-hidden="true" />
              <span>{submitting ? 'Submitting…' : 'Submit Project'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
