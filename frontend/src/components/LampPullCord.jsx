import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BEAD_RADIUS,
  CORD_ANCHOR_X,
  CORD_ANCHOR_Y,
  CORD_REST_Y,
  IMAGE_HEIGHT,
  IMAGE_WIDTH,
  MAX_PULL,
  PULL_THRESHOLD,
  playLampClick,
} from '../utils/sceneGeometry';
import styles from './LampPullCord.module.css';

/**
 * Interactive lamp pull cord aligned directly over the brass lamp's cord in the
 * background photograph. Uses an HTML pointer-capture hit handle with window-level
 * pointer tracking and non-passive touchmove scroll prevention so dragging works
 * reliably across desktop mice, Android, and iOS touchscreens.
 */
export default function LampPullCord({ lit, scale, onToggle, pullThreshold = PULL_THRESHOLD }) {
  const [pull, setPull] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  const physicsRef = useRef({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    startX: 0,
    startY: 0,
    downClientX: 0,
    downClientY: 0,
    maxMoved: 0,
    pointerId: null,
    dragging: false,
    armed: false,
  });
  const rafRef = useRef(null);
  const cleanupListenersRef = useRef(null);
  const litRef = useRef(lit);
  const scaleRef = useRef(scale);
  const onToggleRef = useRef(onToggle);
  const thresholdRef = useRef(pullThreshold);

  litRef.current = lit;
  scaleRef.current = scale;
  onToggleRef.current = onToggle;
  thresholdRef.current = pullThreshold;

  const startSpringReturn = useCallback(() => {
    const p = physicsRef.current;

    const step = () => {
      if (p.dragging) return;

      const stiffness = 0.16;
      const damping = 0.82;

      p.vx = (p.vx - p.x * stiffness) * damping;
      p.vy = (p.vy - p.y * stiffness) * damping;
      p.x += p.vx;
      p.y += p.vy;

      setPull({ x: p.x, y: p.y });

      const remainingEnergy =
        Math.abs(p.x) + Math.abs(p.y) + Math.abs(p.vx) + Math.abs(p.vy);

      if (remainingEnergy > 0.05) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        p.x = 0;
        p.y = 0;
        p.vx = 0;
        p.vy = 0;
        setPull({ x: 0, y: 0 });
      }
    };

    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
    }
    rafRef.current = requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
      if (cleanupListenersRef.current) {
        cleanupListenersRef.current();
      }
    };
  }, []);

  const attachWindowDragListeners = useCallback(
    (activePointerId) => {
      if (cleanupListenersRef.current) {
        cleanupListenersRef.current();
      }

      const handleWinMove = (e) => {
        const p = physicsRef.current;
        if (!p.dragging) return;
        if (p.pointerId !== null && e.pointerId !== p.pointerId) return;

        const currentScale = scaleRef.current || 1;
        const pointerDist = Math.hypot(
          e.clientX - p.downClientX,
          e.clientY - p.downClientY
        );
        if (pointerDist > p.maxMoved) {
          p.maxMoved = pointerDist;
        }

        const rawDown = Math.max(0, (e.clientY - p.startY) / currentScale);
        const rawSide = (e.clientX - p.startX) / currentScale;

        const nextY = MAX_PULL * (1 - Math.exp(-rawDown / MAX_PULL));
        const nextX = 40 * Math.tanh(rawSide / 80);

        p.vx = nextX - p.x;
        p.vy = nextY - p.y;
        p.x = nextX;
        p.y = nextY;

        if (!p.armed && nextY > thresholdRef.current) {
          p.armed = true;
          navigator.vibrate?.(8);
        }

        setPull({ x: nextX, y: nextY });
      };

      const finishDrag = (e, cancelled) => {
        const p = physicsRef.current;
        if (!p.dragging) return;
        if (p.pointerId !== null && e.pointerId !== undefined && e.pointerId !== p.pointerId) {
          return;
        }

        p.dragging = false;
        p.pointerId = null;
        setDragging(false);

        if (cleanupListenersRef.current) {
          cleanupListenersRef.current();
          cleanupListenersRef.current = null;
        }

        if (!cancelled) {
          const isClick = p.maxMoved < 8;
          if (isClick) {
            p.vy = 14;
            playLampClick(!litRef.current);
            onToggleRef.current();
          } else if (p.y > thresholdRef.current) {
            playLampClick(!litRef.current);
            onToggleRef.current();
          }
        }

        startSpringReturn();
      };

      const handleWinUp = (e) => finishDrag(e, false);
      const handleWinCancel = (e) => finishDrag(e, true);
      const handleTouchMovePrevent = (e) => {
        if (physicsRef.current.dragging) {
          e.preventDefault();
        }
      };

      window.addEventListener('pointermove', handleWinMove);
      window.addEventListener('pointerup', handleWinUp);
      window.addEventListener('pointercancel', handleWinCancel);
      window.addEventListener('touchmove', handleTouchMovePrevent, { passive: false });

      cleanupListenersRef.current = () => {
        window.removeEventListener('pointermove', handleWinMove);
        window.removeEventListener('pointerup', handleWinUp);
        window.removeEventListener('pointercancel', handleWinCancel);
        window.removeEventListener('touchmove', handleTouchMovePrevent);
      };

      physicsRef.current.pointerId = activePointerId;
    },
    [startSpringReturn]
  );

  const handlePointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') {
      return;
    }

    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {
      // Fallback window listeners remain active if pointer capture is unsupported.
    }

    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
    }

    const p = physicsRef.current;
    p.dragging = true;
    p.armed = false;
    p.downClientX = e.clientX;
    p.downClientY = e.clientY;
    p.maxMoved = 0;
    p.startX = e.clientX - p.x * scale;
    p.startY = e.clientY - p.y * scale;

    setDragging(true);
    attachWindowDragListeners(e.pointerId);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      physicsRef.current.vy = 14;
      startSpringReturn();
      playLampClick(!lit);
      onToggle();
    }
  };

  const beadX = CORD_ANCHOR_X + pull.x;
  const beadY = CORD_REST_Y + pull.y;
  const ctrlX = CORD_ANCHOR_X + pull.x * 0.35;
  const ctrlY = (CORD_ANCHOR_Y + beadY) / 2;
  const stretchRatio = pull.y / MAX_PULL;
  const isArmed = pull.y > pullThreshold;

  const handleWidth = Math.max(76, 84 * scale);
  const handleTop = Math.max(
    0,
    Math.min(CORD_ANCHOR_Y * scale - 12, beadY * scale - 44)
  );
  const handleBottom = beadY * scale + Math.max(40, 38 * scale);
  const handleHeight = Math.max(116, handleBottom - handleTop);
  const handleCenterX = (CORD_ANCHOR_X + pull.x * 0.75) * scale;

  return (
    <>
      <svg
        viewBox={`0 0 ${IMAGE_WIDTH} ${IMAGE_HEIGHT}`}
        className={styles.svgOverlay}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="areaBrassBead" cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#F6D1A2" />
            <stop offset="42%" stopColor="#D5851F" />
            <stop offset="100%" stopColor="#5A3E2B" />
          </radialGradient>

          <filter id="cordMaskBlur" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" />
          </filter>

          <filter id="cordDropShadow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="2.5" />
          </filter>
        </defs>

        {/* Soft patches blending over the static cord in the photograph */}
        <rect
          x={292}
          y={897}
          width={18}
          height={101}
          fill={lit ? '#4A2E1A' : '#100805'}
          style={{ transition: 'fill 1200ms ease' }}
          filter="url(#cordMaskBlur)"
        />
        <rect
          x={289}
          y={984}
          width={24}
          height={16}
          fill={lit ? '#422917' : '#0E0704'}
          style={{ transition: 'fill 1200ms ease' }}
          filter="url(#cordMaskBlur)"
        />

        {/* Soft shadow behind dynamic cord and bead */}
        <path
          d={`M 306 895 Q ${ctrlX + 6} ${ctrlY} ${beadX + 7} ${beadY - BEAD_RADIUS + 3}`}
          stroke="rgba(20, 11, 6, 0.55)"
          strokeWidth={2.6}
          fill="none"
          filter="url(#cordDropShadow)"
        />
        <circle
          cx={beadX + 6}
          cy={beadY + 5}
          r={BEAD_RADIUS}
          fill="rgba(20, 11, 6, 0.5)"
          filter="url(#cordDropShadow)"
        />

        {/* Braided brass cord & specular highlight */}
        <path
          d={`M ${CORD_ANCHOR_X} ${CORD_ANCHOR_Y} Q ${ctrlX} ${ctrlY} ${beadX} ${beadY - BEAD_RADIUS + 1}`}
          stroke="#C88432"
          strokeWidth={2.2 - stretchRatio * 0.7}
          strokeDasharray="2.6 1.4"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d={`M ${CORD_ANCHOR_X} ${CORD_ANCHOR_Y} Q ${ctrlX} ${ctrlY} ${beadX} ${beadY - BEAD_RADIUS + 1}`}
          stroke="rgba(246, 209, 162, 0.55)"
          strokeWidth={0.7}
          fill="none"
        />

        {/* Brass pull bead & highlight dot */}
        <circle cx={beadX} cy={beadY} r={BEAD_RADIUS} fill="url(#areaBrassBead)" />
        <circle
          cx={beadX - 3}
          cy={beadY - 3.5}
          r={2.4}
          fill="rgba(252, 249, 244, 0.85)"
        />

        {/* Subtle resting halo when OFF so the handle is easy to spot on touchscreens */}
        {!lit && !dragging && (
          <circle
            cx={beadX}
            cy={beadY}
            r={15}
            fill="none"
            stroke="rgba(233, 161, 75, 0.28)"
            strokeWidth={1.1}
          />
        )}

        {/* Threshold armed halo when pulled past toggle point */}
        {isArmed && dragging && (
          <circle
            cx={beadX}
            cy={beadY}
            r={16.5}
            fill="none"
            stroke="rgba(246, 209, 162, 0.88)"
            strokeWidth={1.5}
          />
        )}
      </svg>

      {/* Touch-friendly HTML hit handle layered over the cord and brass bead */}
      <div
        role="button"
        tabIndex={0}
        aria-pressed={lit}
        aria-label={
          lit ? 'Pull the cord to turn the lamp off' : 'Pull the cord to turn the lamp on'
        }
        className={styles.touchHandle}
        style={{
          left: handleCenterX - handleWidth / 2,
          top: handleTop,
          width: handleWidth,
          height: handleHeight,
          cursor: dragging ? 'grabbing' : 'grab',
        }}
        onPointerDown={handlePointerDown}
        onKeyDown={handleKeyDown}
      />

      {/* Subtle floating pull cue */}
      <div
        aria-hidden="true"
        className={`${styles.pullHint} ${!lit ? styles.pullHintUnlit : ''}`}
        style={{
          left: 327 * scale,
          top: 978 * scale,
          fontSize: Math.max(13, 15 * scale * 1.4),
          opacity: pull.y > 2 ? 0 : 1,
        }}
      >
        <span className={styles.hintBob}>
          {lit ? '← pull' : '← pull to light'}
        </span>
      </div>
    </>
  );
}
