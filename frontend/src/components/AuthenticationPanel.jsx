import SignInForm from './SignInForm';
import SignUpForm from './SignUpForm';
import styles from './AuthenticationPanel.module.css';

/**
 * Floating AREA vellum authentication card positioned so the antique lamp
 * and interactive pull cord remain unobstructed on desktop and mobile.
 */
export default function AuthenticationPanel({ lit, mode, onSwitchMode }) {
  const isSignUp = mode === 'signup';

  const subtitle = isSignUp
    ? lit
      ? 'Your next chapter begins here.'
      : 'Request your card while the room rests.'
    : lit
      ? 'The lamp is lit. Welcome back.'
      : 'The lamp is unlit. Pull the cord for light.';

  return (
    <div className={styles.panelWrapper}>
      <section
        aria-label={isSignUp ? 'Reader registration' : 'Reader sign in'}
        aria-hidden={!lit}
        inert={!lit}
        className={`${styles.card} ${lit ? styles.cardLit : styles.cardHidden}`}
      >
        <fieldset disabled={!lit} className={styles.cardFieldset}>
          <header>
            <div className={styles.eyebrowRow}>
              <p className={styles.eyebrow}>AREA · Est. MDCCCXII</p>
              <span
                className={`${styles.lampBadge} ${lit ? styles.lampBadgeLit : ''}`}
                aria-live="polite"
              >
                <span className={`${styles.lampDot} ${lit ? styles.lampDotLit : ''}`} />
                {lit ? 'Lamp On' : 'Lamp Off'}
              </span>
            </div>

            <h1 className={styles.title}>The Reading Room</h1>
            <p className={styles.subtitle}>{subtitle}</p>
          </header>

          <div className={styles.ornament} aria-hidden="true" />

          <div key={mode} className={styles.formStage}>
            {isSignUp ? (
              <SignUpForm onSwitchToSignIn={() => onSwitchMode('signin')} />
            ) : (
              <SignInForm onSwitchToSignUp={() => onSwitchMode('signup')} />
            )}
          </div>
        </fieldset>
      </section>
    </div>
  );
}
