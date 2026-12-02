import { useRef, useState } from 'react';
import { ImagePlus, Trash2, UploadCloud } from 'lucide-react';
import styles from './PhotoUploader.module.css';

const MAX_PHOTOS = 5;

function readFileAsThumbnail(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 480;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = () => resolve(String(reader.result));
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Accessible drag-and-drop & file picker photo uploader (up to 5 photos).
 */
export default function PhotoUploader({ photos = [], onChange }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const processFiles = async (fileList) => {
    setUploadError('');
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    const remaining = MAX_PHOTOS - photos.length;
    if (remaining <= 0) {
      setUploadError(`You can upload up to ${MAX_PHOTOS} photos.`);
      return;
    }

    const validImages = files.filter((f) => f.type.startsWith('image/'));
    if (validImages.length === 0) {
      setUploadError('Please choose image files (JPG, PNG, or WebP).');
      return;
    }

    const slice = validImages.slice(0, remaining);
    if (validImages.length > remaining) {
      setUploadError(`Only ${remaining} more photo(s) can be added (max ${MAX_PHOTOS}).`);
    }

    try {
      const nextItems = await Promise.all(
        slice.map(async (file, idx) => ({
          id: `ph-${Date.now()}-${idx}`,
          name: file.name,
          dataUrl: await readFileAsThumbnail(file),
        }))
      );
      onChange([...photos, ...nextItems]);
    } catch {
      setUploadError('One of the photos could not be loaded.');
    }
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.headerRow}>
        <span className={styles.label}>
          Photos ({photos.length}/{MAX_PHOTOS} optional)
        </span>
        <span className={styles.hint}>Front cover, spine, and any wear</span>
      </div>

      <div
        className={`${styles.dropZone} ${dragging ? styles.dropZoneActive : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          processFiles(e.dataTransfer.files);
        }}
      >
        <input
          ref={inputRef}
          id="sell-photo-input"
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => {
            processFiles(e.target.files);
            e.target.value = '';
          }}
          className={styles.srInput}
        />
        <UploadCloud size={22} className={styles.icon} aria-hidden="true" />
        <p className={styles.dropText}>
          Drag &amp; drop book photos here, or{' '}
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className={styles.browseBtn}
          >
            browse files
          </button>
        </p>
        <p className={styles.dropSub}>JPG, PNG, WebP · up to {MAX_PHOTOS} images</p>
      </div>

      {uploadError && (
        <p className={styles.errorText} role="alert">
          {uploadError}
        </p>
      )}

      {photos.length > 0 && (
        <ul className={styles.previewGrid} aria-label="Uploaded photo previews">
          {photos.map((photo) => (
            <li key={photo.id} className={styles.previewItem}>
              <img
                src={photo.dataUrl}
                alt={photo.name || 'Uploaded book'}
                className={styles.thumb}
              />
              <button
                type="button"
                onClick={() =>
                  onChange(photos.filter((item) => item.id !== photo.id))
                }
                aria-label={`Remove ${photo.name}`}
                className={styles.removeBtn}
              >
                <Trash2 size={13} />
              </button>
            </li>
          ))}
          {photos.length < MAX_PHOTOS && (
            <li>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className={styles.addMoreTile}
              >
                <ImagePlus size={18} aria-hidden="true" />
                <span>Add</span>
              </button>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
