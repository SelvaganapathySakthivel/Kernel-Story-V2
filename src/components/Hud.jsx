import styles from './Hud.module.css';

const DIGITS = ['1', '2', '3', '4', '5', '6', '7'];

export default function Hud({ activeScene, ringRef, scrollHintRef }) {
  const clampedScene = Math.max(1, Math.min(7, activeScene));

  return (
    <div className={styles.hudLayer} aria-hidden="true">
      {/* Right-side circular rotating badge */}
      <div className={styles.badge}>
        <div ref={ringRef} className={styles.badgeRing}>
          <span className={styles.badgeDot} />
        </div>
        <span className={styles.badgeCore} />
      </div>

      {/* Bottom-left SCROLL hint */}
      <div ref={scrollHintRef} className={styles.scrollHint}>
        <span className={styles.scrollLine} />
        <span>SCROLL</span>
      </div>

      {/* Bottom-right rolling section counter (01/07 to 07/07) */}
      <div className={styles.counter}>
        <span>0</span>
        <span className={styles.digitMask}>
          <span
            className={styles.digitTrack}
            style={{
              transform: `translate3d(0, -${(clampedScene - 1) * 100}%, 0)`,
            }}
          >
            {DIGITS.map((d) => (
              <span key={d} className={styles.digitCell}>
                {d}
              </span>
            ))}
          </span>
        </span>
        <span>/07</span>
      </div>
    </div>
  );
}
