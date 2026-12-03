import styles from './LookGrid.module.css';

const LOOK_CARDS = [
  {
    id: 'code',
    title: 'THE CODE',
    image: '/images/kernel-02-dna-helix.jpeg',
    alt: 'Illuminated botanical DNA double helix model',
    copy: 'Sequence-indexed trait selection isolates heat-shock stability and nutrient uptake before cross-pollination.',
  },
  {
    id: 'field',
    title: 'THE FIELD',
    image: '/images/kernel-05-field-plant.jpeg',
    alt: 'Healthy maize plant standing across sunlit field rows',
    copy: 'Multi-region agronomy trials validate stalk standability, canopy density, and sustained kernel fill under drought.',
  },
  {
    id: 'kernel',
    title: 'THE KERNEL',
    image: '/images/kernel-07-glowing-kernel.jpeg',
    alt: 'Luminous single corn kernel under macro studio optics',
    copy: 'Uniform seed vigor delivers rapid emergence, even stand establishment, and measurable yield gain per acre.',
  },
];

export default function LookGrid() {
  return (
    <section
      id="look"
      className={styles.section}
      aria-label="KERNEL Platform Summary"
    >
      <div className={styles.header}>
        <span className={styles.eyebrow}>THREE DISCIPLINES</span>
        <h2 className={`display-heading ${styles.heading}`}>
          ENGINEERED AT EVERY SCALE.
        </h2>
      </div>

      <div className={styles.grid}>
        {LOOK_CARDS.map((card) => (
          <article key={card.id} className={styles.card}>
            <div className={styles.mediaWrap}>
              <img
                src={card.image}
                alt={card.alt}
                className={styles.cardImage}
                loading="lazy"
              />
            </div>
            <div className={styles.cardBody}>
              <h3 className={`display-heading ${styles.cardTitle}`}>
                {card.title}
              </h3>
              <p className={styles.cardCopy}>{card.copy}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
