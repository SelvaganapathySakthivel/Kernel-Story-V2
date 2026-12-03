import { useCallback, useEffect, useRef } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initSmoothScroll } from './lib/smoothScroll';
import { useScenePreloader } from './hooks/useScenePreloader';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';
import Nav from './components/Nav';
import ProgressBar from './components/ProgressBar';
import Loader from './components/Loader';
import SceneStack from './components/SceneStack';
import DiagonalTransition from './components/DiagonalTransition';
import StickyExplainer from './components/StickyExplainer';
import ResearchRail from './components/ResearchRail';
import BigStat from './components/BigStat';
import ReverseColumns from './components/ReverseColumns';
import LookGrid from './components/LookGrid';
import Contact from './components/Contact';
import Footer from './components/Footer';

export default function App() {
  const prefersReduced = usePrefersReducedMotion();
  const lenisRef = useRef(null);
  const navRef = useRef(null);

  const handleRefresh = useCallback(() => {
    ScrollTrigger.refresh();
  }, []);

  const {
    framesRef,
    postersRef,
    s1Progress,
    s1Ready,
    s1FirstLoaded,
    allReady,
  } = useScenePreloader({
    onS1Ready: handleRefresh,
    onAllReady: handleRefresh,
  });

  useEffect(() => {
    if (prefersReduced) {
      lenisRef.current = null;
      return undefined;
    }

    const { lenis, destroy } = initSmoothScroll();
    lenisRef.current = lenis;

    return () => {
      lenisRef.current = null;
      destroy();
    };
  }, [prefersReduced]);

  useEffect(() => {
    if (!s1Ready) return;
    ScrollTrigger.refresh();
  }, [s1Ready, allReady]);

  useEffect(() => {
    let active = true;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (active) {
          ScrollTrigger.refresh();
        }
      });
    }
    return () => {
      active = false;
    };
  }, []);

  const handleNavigate = useCallback((href) => {
    const target = document.querySelector(href);
    if (!target) return;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(target);
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  return (
    <>
      <Loader visible={!s1Ready} progress={s1Progress} />
      <Nav ref={navRef} onNavigate={handleNavigate} />
      <ProgressBar prefersReduced={prefersReduced} />

      <main>
        <SceneStack
          framesRef={framesRef}
          postersRef={postersRef}
          s1FirstLoaded={s1FirstLoaded}
          prefersReduced={prefersReduced}
          navRef={navRef}
        />
        <DiagonalTransition prefersReduced={prefersReduced} />
        <StickyExplainer />
        <ResearchRail prefersReduced={prefersReduced} />
        <BigStat prefersReduced={prefersReduced} />
        <ReverseColumns prefersReduced={prefersReduced} />
        <LookGrid />
        <Contact />
      </main>

      <Footer />
    </>
  );
}
