import styles from './Loader.module.css';

export default function Loader({ visible, progress }) {
  const clamped = Math.max(0, Math.min(1, progress));

  return (
    <div
      className={`${styles.loader} ${visible ? styles.visible : styles.hidden}`}
      aria-hidden={!visible}
    >
      <div className={styles.barTrack}>
        <div
          className={styles.barFill}
          style={{ transform: `scaleX(${clamped})` }}
        />
      </div>
      <div className={styles.meta}>
        <span>KERNEL // CALIBRATING SEQUENCE</span>
        <span>{Math.round(clamped * 100)}%</span>
      </div>
    </div>
  );
}
