import { forwardRef, useEffect, useState } from 'react';
import styles from './Nav.module.css';

const NAV_LINKS = [
  { label: '01 / SCENE STACK', href: '#hero' },
  { label: '02 / SEED TO HARVEST', href: '#explainer' },
  { label: '03 / RESEARCH RAIL', href: '#research' },
  { label: '04 / SELECTION RATE', href: '#stat' },
  { label: '05 / FIELD ARCHITECTURE', href: '#columns' },
  { label: '06 / THE PLATFORM', href: '#look' },
  { label: '07 / ACCESS', href: '#contact' },
];

const Nav = forwardRef(function Nav({ onNavigate }, ref) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const handleLinkClick = (event, href) => {
    event.preventDefault();
    setMenuOpen(false);
    if (onNavigate) {
      onNavigate(href);
    } else {
      const target = document.querySelector(href);
      target?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <header ref={ref} className={styles.navBar}>
        <a
          href="#hero"
          className={styles.brand}
          onClick={(e) => handleLinkClick(e, '#hero')}
        >
          KERNEL
        </a>

        <button
          type="button"
          className={styles.menuBtn}
          aria-expanded={menuOpen}
          aria-controls="kernel-nav-drawer"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? 'CLOSE' : 'MENU'}
        </button>
      </header>

      {menuOpen && (
        <nav
          id="kernel-nav-drawer"
          className={styles.drawer}
          aria-label="Primary navigation"
        >
          <ul className={styles.linkList}>
            {NAV_LINKS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className={styles.drawerLink}
                  onClick={(e) => handleLinkClick(e, item.href)}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </>
  );
});

export default Nav;
