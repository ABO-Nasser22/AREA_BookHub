import { IMAGE_HEIGHT, IMAGE_WIDTH, LAMP_POS } from '../utils/sceneGeometry';
import styles from './LightingOverlay.module.css';

const LAMP_X_PCT = ((LAMP_POS.x / IMAGE_WIDTH) * 100).toFixed(2);
const LAMP_Y_PCT = ((LAMP_POS.y / IMAGE_HEIGHT) * 100).toFixed(2);
const SHADE_GLOW_Y_PCT = (((LAMP_POS.y + 40) / IMAGE_HEIGHT) * 100).toFixed(2);

/**
 * Multi-layered atmospheric lighting overlays aligned to the lamp coordinates
 * in the original library study image.
 */
export default function LightingOverlay({
  lit,
  lampXPct = LAMP_X_PCT,
  lampYPct = LAMP_Y_PCT,
}) {
  const shadeGlowYPct = (Number(lampYPct) + 3.5).toFixed(2);

  return (
    <>
      {/* Full-room darkness layer when the lamp is OFF, letting the lampshade stay softly visible */}
      <div
        aria-hidden="true"
        className={`${styles.layer} ${styles.unlitDarkness}`}
        style={{
          opacity: lit ? 0 : 1,
          background: `radial-gradient(circle at ${lampXPct}% ${lampYPct}%, rgba(22, 13, 6, 0.48) 0%, rgba(12, 7, 4, 0.79) 28%, rgba(5, 3, 2, 0.92) 74%)`,
        }}
      />

      {/* Localized warm golden lamp bulb & shade glow (faint warm ember when OFF, full glow when ON) */}
      <div
        aria-hidden="true"
        className={`${styles.layer} ${styles.lampGlow}`}
        style={{
          opacity: lit ? 1 : 0.24,
          background: `radial-gradient(ellipse 42% 30% at ${lampXPct}% ${shadeGlowYPct}%, rgba(246, 209, 162, 0.40) 0%, rgba(233, 161, 75, 0.24) 28%, rgba(213, 133, 31, 0.11) 52%, transparent 76%)`,
        }}
      />

      {/* Subtle warm golden wash onto nearby bookshelves and desk when ON */}
      <div
        aria-hidden="true"
        className={`${styles.layer} ${styles.deskSpill}`}
        style={{
          opacity: lit ? 1 : 0,
          background: `
            radial-gradient(ellipse 34% 28% at 17% 40%, rgba(233, 161, 75, 0.22) 0%, rgba(213, 133, 31, 0.10) 48%, transparent 78%),
            radial-gradient(ellipse 48% 34% at ${lampXPct}% 62%, rgba(246, 209, 162, 0.28) 0%, rgba(233, 161, 75, 0.15) 42%, rgba(213, 133, 31, 0.05) 68%, transparent 82%)
          `,
        }}
      />

      {/* Cozy peripheral vignette preserving vintage library depth when ON */}
      <div
        aria-hidden="true"
        className={`${styles.layer} ${styles.litVignette}`}
        style={{
          opacity: lit ? 1 : 0,
          background: `radial-gradient(circle at ${lampXPct}% ${lampYPct}%, transparent 32%, rgba(16, 9, 5, 0.36) 95%)`,
        }}
      />
    </>
  );
}
