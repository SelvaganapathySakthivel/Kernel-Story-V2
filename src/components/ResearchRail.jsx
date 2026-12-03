import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import styles from './ResearchRail.module.css';

const RAIL_PANELS = [
  {
    id: '01',
    label: 'GENOMIC ENCODING',
    video: '/videos/kernel-v02-helix-to-seed.mp4',
    line: 'CRISPR-guided haplotype mapping compresses ten seasons of cross-breeding into a single computational cycle.',
  },
  {
    id: '02',
    label: 'ROOT MORPHOLOGY',
    video: '/videos/kernel-v03-sprout-to-roots.mp4',
    line: 'Sub-surface lidar and acoustic tomography trace deep taproot branching across compacted moisture horizons.',
  },
  {
    id: '03',
    label: 'CANOPY PHYSIOLOGY',
    video: '/videos/kernel-v04-roots-to-field.mp4',
    line: 'Leaf-angle architecture is tuned to maximize photosynthetic capture while minimizing midday stomatal water loss.',
  },
  {
    id: '04',
    label: 'MULTI-ACRE VALIDATION',
    video: '/videos/kernel-v05-field-to-grid.mp4',
    line: 'Drone multispectral sweeps evaluate thousands of replicated micro-plots across forty distinct soil biomes.',
  },
];

export default function ResearchRail({ prefersReduced }) {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const videoRefs = useRef([]);

  useEffect(() => {
    const videos = videoRefs.current.filter(Boolean);
    if (videos.length === 0) return undefined;

    if (prefersReduced) {
      videos.forEach((vid) => vid.pause());
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target;
          if (entry.isIntersecting) {
            const playPromise = video.play();
            if (playPromise && typeof playPromise.catch === 'function') {
              playPromise.catch(() => {});
            }
          } else {
            video.pause();
          }
        });
      },
      { threshold: 0.15 }
    );

    videos.forEach((vid) => observer.observe(vid));

    return () => {
      observer.disconnect();
    };
  }, [prefersReduced]);

  useGSAP(
    () => {
      if (prefersReduced || !sectionRef.current || !trackRef.current) return undefined;

      const mm = gsap.matchMedia();

      mm.add('(min-width: 768px)', () => {
        const track = trackRef.current;
        const getScrollDistance = () =>
          Math.max(0, track.scrollWidth - window.innerWidth);

        gsap.to(track, {
          x: () => -getScrollDistance(),
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: () => `+=${getScrollDistance()}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [prefersReduced] }
  );

  return (
    <section
      id="research"
      ref={sectionRef}
      className={styles.section}
      aria-label="Research Pipeline Horizontal Rail"
    >
      <div className={styles.headerTag}>
        <span>RESEARCH PIPELINE // HORIZONTAL TELEMETRY</span>
      </div>

      <div
        ref={trackRef}
        className={`${styles.track} ${prefersReduced ? styles.trackReduced : ''}`}
      >
        {RAIL_PANELS.map((panel, idx) => (
          <article key={panel.id} className={styles.panel}>
            <video
              ref={(el) => {
                videoRefs.current[idx] = el;
              }}
              className={styles.videoBg}
              src={panel.video}
              autoPlay={!prefersReduced}
              muted
              loop
              playsInline
              preload="metadata"
            />
            <div className={styles.scrim} aria-hidden="true" />
            <div className={styles.content}>
              <span className={styles.panelIndex}>
                {panel.id} / {panel.label}
              </span>
              <h2 className={`display-heading ${styles.panelTitle}`}>
                {panel.label}
              </h2>
              <p className={styles.panelLine}>{panel.line}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
