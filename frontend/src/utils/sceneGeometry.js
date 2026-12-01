export const IMAGE_WIDTH = 1037;
export const IMAGE_HEIGHT = 1517;

export const LAMP_POS = { x: 246, y: 790 };
export const CORD_ANCHOR_X = 301;
export const CORD_ANCHOR_Y = 893;
export const CORD_REST_Y = 986;
export const BEAD_RADIUS = 9.5;

export const PULL_THRESHOLD = 55;
export const MAX_PULL = 150;

/**
 * Computes the scaled dimensions and offset of the library scene so the
 * antique lamp and pull cord remain visible and uncovered across viewports.
 */
export function computeSceneRect(viewportWidth, viewportHeight) {
  const isPortraitMobile =
    viewportWidth < 768 && viewportHeight >= viewportWidth;
  const scale =
    Math.max(viewportWidth / IMAGE_WIDTH, viewportHeight / IMAGE_HEIGHT) *
    (isPortraitMobile ? 1.25 : 1);

  const w = IMAGE_WIDTH * scale;
  const h = IMAGE_HEIGHT * scale;

  const targetX = isPortraitMobile ? 0.36 : 0.24;
  const targetY = isPortraitMobile ? 0.77 : viewportHeight < 500 ? 0.26 : 0.39;

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const left = clamp(
    viewportWidth * targetX - (LAMP_POS.x / IMAGE_WIDTH) * w,
    viewportWidth - w,
    0
  );
  const top = clamp(
    viewportHeight * targetY - (LAMP_POS.y / IMAGE_HEIGHT) * h,
    viewportHeight - h,
    0
  );

  return { w, h, left, top, scale };
}

/**
 * Synthesizes a subtle double-click brass pull-chain sound via Web Audio API.
 */
export function playLampClick(turningOn) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    [0, 0.045].forEach((offset, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'square';
      osc.frequency.value = (turningOn ? 2200 : 1700) - index * 500;

      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.075, now + offset + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.04);

      osc.connect(gain).connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.05);
    });

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 300);
  } catch {
    // Audio playback is optional and may be blocked prior to user gesture.
  }
}
