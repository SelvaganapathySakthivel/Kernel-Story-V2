import { useState } from 'react';
import styles from './Contact.module.css';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Contact() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submittedEmail, setSubmittedEmail] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = email.trim();

    if (!trimmed) {
      setError('Please enter your work or research email.');
      return;
    }

    if (!EMAIL_REGEX.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    setSubmittedEmail(trimmed);
    setEmail('');
  };

  return (
    <section
      id="contact"
      className={styles.section}
      aria-label="Request Field Trial Access"
    >
      <img
        src="/images/kernel-01-hero-cob.jpeg"
        alt="Precision-bred corn cob silhouette"
        className={styles.bgImage}
        loading="lazy"
      />
      <div className={styles.greenOverlay} aria-hidden="true" />

      <div className={styles.inner}>
        <span className={styles.eyebrow}>2027 FIELD COHORT</span>
        <h2 className={`display-heading ${styles.title}`}>
          PLANT THE NEXT GENERATION.
        </h2>
        <p className={styles.subtitle}>
          Request seasonal trial briefs, agronomic telemetry, and regional
          cultivar availability from KERNEL Seed Science.
        </p>

        {submittedEmail ? (
          <div className={styles.successBox} role="status">
            <span className={styles.successDot} aria-hidden="true" />
            <span>
              Request confirmed for <strong>{submittedEmail}</strong>. Our
              agronomy team will send the next trial dossier shortly.
            </span>
          </div>
        ) : (
          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <label htmlFor="kernel-email" className={styles.srOnly}>
              Email address
            </label>
            <input
              id="kernel-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
              placeholder="research@grower-domain.com"
              className={styles.input}
              autoComplete="email"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'kernel-email-error' : undefined}
            />
            <button type="submit" className={styles.submitBtn}>
              REQUEST ACCESS
            </button>
          </form>
        )}

        {error && (
          <p id="kernel-email-error" className={styles.errorText} role="alert">
            {error}
          </p>
        )}
      </div>
    </section>
  );
}
