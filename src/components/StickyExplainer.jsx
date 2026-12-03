import { useEffect, useRef, useState } from 'react';
import styles from './StickyExplainer.module.css';

const EXPLAINER_STEPS = [
  {
    number: '01',
    title: '01 THE CODE',
    image: '/images/kernel-01-hero-cob.jpeg',
    alt: 'High-resolution corn cob specimen under precision laboratory lighting',
    copy:
      'Every breakthrough begins in the haplotype map. Our genomic models score millions of allele combinations before breeding begins, predicting drought tolerance and nitrogen efficiency from day zero. Only lines with verified structural stability enter the pipeline.',
  },
  {
    number: '02',
    title: '02 THE SEEDLING',
    image: '/images/kernel-03-seed-sprouting.jpeg',
    alt: 'Germinating seed emerging with early primary root structure',
    copy:
      'Inside controlled growth chambers, emerging seedlings undergo continuous hyperspectral and root-architecture imaging. We measure vigor at the cellular scale—tracking coleoptile strength, enzyme kinetics, and thermal resilience hour by hour.',
  },
  {
    number: '03',
    title: '03 THE FIELD',
    image: '/images/kernel-05-field-plant.jpeg',
    alt: 'Mature corn plant standing in sunlit research field',
    copy:
      'Laboratory promise means nothing until it survives real weather. Each candidate advances to multi-latitude research plots where wind, heat, and variable soil moisture test every stalk and root crown across full growing seasons.',
  },
  {
    number: '04',
    title: '04 THE HARVEST',
    image: '/images/kernel-07-glowing-kernel.jpeg',
    alt: 'Single luminous golden corn kernel isolated in dark laboratory studio',
    copy:
      'After harvest telemetry confirms consistent yield under stress, a single cultivar earns commercial release. What arrives in the planter box is the distilled survivor of thousands of trials—engineered to feed more acres with fewer inputs.',
  },
];

export default function StickyExplainer() {
  const [activeIndex, setActiveIndex] = useState(0);
  const panelRefs = useRef([]);

  useEffect(() => {
    const panels = panelRefs.current.filter(Boolean);
    if (panels.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-step-index'));
            if (!Number.isNaN(idx)) {
              setActiveIndex(idx);
            }
          }
        });
      },
      {
        threshold: 0.55,
      }
    );

    panels.forEach((panel) => observer.observe(panel));

    return () => {
      observer.disconnect();
    };
  }, []);

  const panelImages = EXPLAINER_STEPS.map((step) => ({
    src: step.image,
    alt: step.alt,
    title: step.title,
  }));

  const scrollToStep = (index) => {
    panelRefs.current[index]?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="explainer"
      className={styles.section}
      aria-label="Seed to Harvest Explainer"
    >
      <div className={styles.leftColumn}>
        <div className={styles.stickyFrame}>
          {panelImages.map((imgItem, idx) => (
            <img
              key={imgItem.src + imgItem.title}
              src={imgItem.src}
              alt={imgItem.alt}
              className={`${styles.panelImage} ${
                activeIndex === idx ? styles.panelImageActive : ''
              }`}
              loading="lazy"
            />
          ))}
          <div className={styles.imageScrim} aria-hidden="true" />
          <span className={styles.stageTag}>
            SEED TO HARVEST // {String(activeIndex + 1).padStart(2, '0')}
          </span>
        </div>
      </div>

      <div className={styles.rightColumn}>
        <div className={styles.progressRail} aria-hidden="true">
          <div className={styles.progressTrack} />
          <div className={styles.dotsColumn}>
            {EXPLAINER_STEPS.map((step, idx) => (
              <button
                key={step.number}
                type="button"
                className={`${styles.dot} ${
                  activeIndex === idx ? styles.dotActive : ''
                }`}
                onClick={() => scrollToStep(idx)}
                aria-label={`Jump to ${step.title}`}
              />
            ))}
          </div>
        </div>

        <div className={styles.panelsList}>
          {EXPLAINER_STEPS.map((step, idx) => (
            <article
              key={step.number}
              ref={(el) => {
                panelRefs.current[idx] = el;
              }}
              data-step-index={idx}
              className={styles.panel}
            >
              <div className={styles.mobileImageWrap}>
                <img
                  src={step.image}
                  alt={step.alt}
                  className={styles.mobileImage}
                  loading="lazy"
                />
              </div>

              <span className={styles.stepEyebrow}>
                STAGE {step.number} / 04
              </span>
              <h2 className={`display-heading ${styles.title}`}>{step.title}</h2>
              <p className={styles.copy}>{step.copy}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
