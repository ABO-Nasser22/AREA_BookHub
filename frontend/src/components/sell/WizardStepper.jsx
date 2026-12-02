import { Check } from 'lucide-react';
import styles from './WizardStepper.module.css';

/**
 * Accessible progress stepper for the multi-step Sell Wizard.
 */
export default function WizardStepper({ steps, currentStep, onStepSelect }) {
  const progressPercent = ((currentStep + 1) / steps.length) * 100;

  return (
    <div className={styles.wrapper}>
      <div className={styles.mobileBar}>
        <span className={styles.mobileCounter}>
          Step {currentStep + 1} of {steps.length}
        </span>
        <span className={styles.mobileLabel}>{steps[currentStep]?.label}</span>
      </div>

      <div
        className={styles.track}
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={steps.length}
        aria-valuenow={currentStep + 1}
        aria-label={`Step ${currentStep + 1} of ${steps.length}: ${steps[currentStep]?.label}`}
      >
        <div
          className={styles.fill}
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <ol className={styles.list}>
        {steps.map((step, idx) => {
          const isCompleted = idx < currentStep;
          const isCurrent = idx === currentStep;
          const clickable = idx <= currentStep;

          return (
            <li key={step.id} className={styles.item}>
              <button
                type="button"
                disabled={!clickable}
                onClick={() => clickable && onStepSelect?.(idx)}
                aria-current={isCurrent ? 'step' : undefined}
                className={`${styles.stepBtn} ${
                  isCurrent ? styles.stepCurrent : ''
                } ${isCompleted ? styles.stepDone : ''}`}
              >
                <span className={styles.circle} aria-hidden="true">
                  {isCompleted ? <Check size={14} /> : idx + 1}
                </span>
                <span className={styles.label}>{step.label}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
