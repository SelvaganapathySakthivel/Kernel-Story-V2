import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import styles from './BigStat.module.css';

export default function BigStat({ prefersReduced }) {
  const sectionRef = useRef(null);
  const bgRef = useRef(null);
  const counterRef = useRef(null);

  useGSAP(
    () => {
      if (!sectionRef.current) return;

      if (prefersReduced) {
        if (counterRef.current) {
          counterRef.current.textContent = '0.01%';
        }
        return;
      }

      if (bgRef.current) {
        gsap.fromTo(
          bgRef.current,
          { yPercent: -8 },
          {
            yPercent: 15,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }

      if (counterRef.current) {
        const counterObj = { value: 0 };
        gsap.to(counterObj, {
          value: 0.01,
          duration: 1.6,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 65%',
            once: true,
          },
          onUpdate: () => {
            if (counterRef.current) {
              counterRef.current.textContent = `${counterObj.value.toFixed(2)}%`;
            }
          },
        });
      }
    },
    { scope: sectionRef, dependencies: [prefersReduced] }
  );

  return (
    <section
      id="stat"
      ref={sectionRef}
      className={styles.section}
      aria-label="Seed Selection Rate"
    >
      <img
        ref={bgRef}
        src="/images/kernel-07-glowing-kernel.jpeg"
        alt="Single glowing corn kernel suspended in dark focus"
        className={styles.bgImage}
        loading="lazy"
      />
      <div className={styles.sunsetOverlay} aria-hidden="true" />
      <div className={styles.darkScrim} aria-hidden="true" />

      <div className={styles.centerContent}>
        <span className={styles.eyebrow}>SELECTION RATIO</span>
        <div
          ref={counterRef}
          className={`display-heading ${styles.statNumber}`}
        >
          0.00%
        </div>
        <p className={styles.statCaption}>
          of candidate seeds earn a place in the field.
        </p>
      </div>
    </section>
  );
}
