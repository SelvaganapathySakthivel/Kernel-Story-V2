import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import styles from './DiagonalTransition.module.css';

export default function DiagonalTransition({ prefersReduced }) {
  const containerRef = useRef(null);
  const wedgeRef = useRef(null);

  useGSAP(
    () => {
      if (prefersReduced || !wedgeRef.current) return undefined;

      const mm = gsap.matchMedia();

      const setupWipe = (startLeft) => {
        const proxy = { p: 0 };
        gsap.to(proxy, {
          p: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
          onUpdate: () => {
            if (!wedgeRef.current) return;
            const p = proxy.p;
            const travel = startLeft + 20;
            const leftY = startLeft - p * travel;
            const rightY = 100 - p * travel;
            wedgeRef.current.style.clipPath = `polygon(0% ${leftY.toFixed(
              2
            )}%, 100% ${rightY.toFixed(2)}%, 100% 100%, 0% 100%)`;
          },
        });
      };

      mm.add('(min-width: 768px)', () => setupWipe(120));
      mm.add('(max-width: 767px)', () => setupWipe(135));

      return () => mm.revert();
    },
    { scope: containerRef, dependencies: [prefersReduced] }
  );

  return (
    <div
      ref={containerRef}
      className={styles.transitionWrap}
      aria-hidden="true"
    >
      <div ref={wedgeRef} className={styles.diagonalWedge} />
    </div>
  );
}
