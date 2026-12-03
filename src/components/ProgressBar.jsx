import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import styles from './ProgressBar.module.css';

export default function ProgressBar({ prefersReduced }) {
  const containerRef = useRef(null);
  const barRef = useRef(null);

  useGSAP(
    () => {
      if (!barRef.current) return;
      if (prefersReduced) {
        gsap.set(barRef.current, { scaleY: 1 });
        return;
      }

      gsap.fromTo(
        barRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
          },
        }
      );
    },
    { scope: containerRef, dependencies: [prefersReduced] }
  );

  return (
    <div ref={containerRef} className={styles.track} aria-hidden="true">
      <div ref={barRef} className={styles.fill} />
    </div>
  );
}
