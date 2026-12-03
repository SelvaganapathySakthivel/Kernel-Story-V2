import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * Initializes Lenis smooth scrolling synced with GSAP's ticker and ScrollTrigger.
 * Returns a cleanup handler and the Lenis instance.
 */
export function initSmoothScroll() {
  const lenis = new Lenis({
    lerp: 0.1,
    autoRaf: false,
  });

  const onScroll = () => {
    ScrollTrigger.update();
  };

  const onTick = (time) => {
    lenis.raf(time * 1000);
  };

  lenis.on('scroll', onScroll);
  gsap.ticker.add(onTick);
  gsap.ticker.lagSmoothing(0);

  const destroy = () => {
    gsap.ticker.remove(onTick);
    lenis.off('scroll', onScroll);
    lenis.destroy();
  };

  return { lenis, destroy };
}
