import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import styles from './ReverseColumns.module.css';

const COLUMN_ITEMS = [
  {
    id: 'col-1',
    direction: 'up',
    image: '/images/kernel-04-roots-cutaway.jpeg',
    alt: 'Cross-section cutaway of root network extending through dark soil layers',
    label: 'SUB-SURFACE',
    title: 'DEEP ROOT ARCHITECTURE',
  },
  {
    id: 'col-2',
    direction: 'down',
    image: '/images/kernel-05-field-plant.jpeg',
    alt: 'Standing maize plant thriving under golden hour field conditions',
    label: 'STRESS RESPONSE',
    title: 'FIELD RESILIENCE',
  },
  {
    id: 'col-3',
    direction: 'up',
    image: '/images/kernel-06-plot-grid.jpeg',
    alt: 'Aerial grid of precision agricultural test plots',
    label: 'TRIAL TELEMETRY',
    title: 'MULTI-ZONE VALIDATION',
  },
];

export default function ReverseColumns({ prefersReduced }) {
  const sectionRef = useRef(null);

  useGSAP(
    () => {
      if (prefersReduced || !sectionRef.current) return undefined;

      const mm = gsap.matchMedia();

      mm.add('(min-width: 768px)', () => {
        gsap.to('.col-up', {
          yPercent: -20,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        });

        gsap.to('.col-down', {
          yPercent: 20,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [prefersReduced] }
  );

  return (
    <section
      id="columns"
      ref={sectionRef}
      className={styles.section}
      aria-label="Field Architecture Columns"
    >
      <div className={styles.headerRow}>
        <span className={styles.eyebrow}>SYSTEMS IN BALANCE</span>
        <h2 className={`display-heading ${styles.heading}`}>
          FROM ROOT ZONE TO PLOT GRID.
        </h2>
      </div>

      <div className={styles.grid}>
        {COLUMN_ITEMS.map((col) => (
          <figure
            key={col.id}
            className={`${styles.column} ${
              col.direction === 'up' ? 'col-up' : 'col-down'
            }`}
          >
            <div className={styles.imageFrame}>
              <img
                src={col.image}
                alt={col.alt}
                className={styles.image}
                loading="lazy"
              />
            </div>
            <figcaption className={styles.caption}>
              <span className={styles.colLabel}>{col.label}</span>
              <h3 className={`display-heading ${styles.colTitle}`}>
                {col.title}
              </h3>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
