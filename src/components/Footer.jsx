import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.brand}>KERNEL</div>
      <p className={styles.meta}>
        PRECISION SEED SCIENCE // DES MOINES &amp; ZURICH
      </p>
      <p className={styles.copy}>
        &copy; {new Date().getFullYear()} KERNEL SEED SCIENCE. ALL RIGHTS RESERVED.
      </p>
    </footer>
  );
}
