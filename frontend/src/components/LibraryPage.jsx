import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import libraryStudyImg from '../assets/library_study.png';
import { computeSceneRect } from '../utils/sceneGeometry';
import AuthenticationPanel from './AuthenticationPanel';
import LampPullCord from './LampPullCord';
import LightingOverlay from './LightingOverlay';
import styles from './LibraryPage.module.css';

/**
 * Main interactive Reading Room page combining the exact original library
 * photograph, localized lamplight layers, physical pull cord, and AREA
 * authentication panel.
 */
export default function LibraryPage({
  initialMode = 'signin',
  initialLit = false,
  onBack,
}) {
  const [lit, setLit] = useState(initialLit);
  const [mode, setMode] = useState(initialMode);

  useEffect(() => {
    setMode(initialMode);
    if (initialLit) {
      setLit(true);
    }
  }, [initialMode, initialLit]);
  const [sceneRect, setSceneRect] = useState(() =>
    typeof window !== 'undefined'
      ? computeSceneRect(window.innerWidth, window.innerHeight)
      : null
  );

  useEffect(() => {
    const handleResize = () => {
      setSceneRect(computeSceneRect(window.innerWidth, window.innerHeight));
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  return (
    <main className={styles.page}>
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className={styles.backToAreaBtn}
        >
          <ArrowLeft size={15} />
          <span>Back to AREA</span>
        </button>
      )}
      <div className={styles.sceneBackdrop}>
        {sceneRect && (
          <div
            className={styles.sceneContainer}
            style={{
              width: sceneRect.w,
              height: sceneRect.h,
              left: sceneRect.left,
              top: sceneRect.top,
            }}
          >
            <img
              src={libraryStudyImg}
              alt="Antique library study with a brass table lamp"
              className={styles.backgroundImage}
              draggable={false}
            />

            <LightingOverlay lit={lit} />

            <LampPullCord
              lit={lit}
              scale={sceneRect.scale}
              onToggle={() => setLit((prev) => !prev)}
            />
          </div>
        )}
      </div>

      <AuthenticationPanel
        lit={lit}
        mode={mode}
        onSwitchMode={setMode}
      />
    </main>
  );
}
