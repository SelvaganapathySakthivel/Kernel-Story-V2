import { useEffect, useRef, useState } from 'react';
import { SCENES } from '../data/scenes';

const CONCURRENCY = 6;
const LOADER_TIMEOUT_MS = 4000;

function getFrameUrl(folder, index, isMobile) {
  const base = isMobile ? '/frames-sm' : '/frames';
  const padded = String(index + 1).padStart(4, '0');
  return `${base}/${folder}/f_${padded}.jpg`;
}

/**
 * Preloads S1 frames immediately (loader waits only for S1, with a 4s max timeout).
 * Logs a console.warn if any frame 404s, notifies onS1FirstReady as soon as S1's
 * first frame or poster loads, and streams S2..S7 frames in the background.
 */
export function useScenePreloader({
  onS1FirstReady,
  onS1Ready,
  onAllReady,
} = {}) {
  const framesRef = useRef({});
  const postersRef = useRef({});

  const [s1Progress, setS1Progress] = useState(0);
  const [s1Ready, setS1Ready] = useState(false);
  const [s1FirstLoaded, setS1FirstLoaded] = useState(false);
  const [allReady, setAllReady] = useState(false);

  const onS1FirstRef = useRef(onS1FirstReady);
  const onS1Ref = useRef(onS1Ready);
  const onAllRef = useRef(onAllReady);
  onS1FirstRef.current = onS1FirstReady;
  onS1Ref.current = onS1Ready;
  onAllRef.current = onAllReady;

  useEffect(() => {
    let cancelled = false;
    let s1Resolved = false;
    let firstNotified = false;
    const isMobile =
      typeof window !== 'undefined' ? window.innerWidth <= 767 : false;
    const activeImgs = [];

    SCENES.forEach((scene) => {
      if (!framesRef.current[scene.id]) {
        framesRef.current[scene.id] = new Array(scene.frameCount);
      }
    });

    const notifyFirstReady = () => {
      if (cancelled || firstNotified) return;
      firstNotified = true;
      setS1FirstLoaded(true);
      onS1FirstRef.current?.();
    };

    const finishS1 = () => {
      if (cancelled || s1Resolved) return;
      s1Resolved = true;
      setS1Progress(1);
      setS1Ready(true);
      onS1Ref.current?.();
    };

    const safetyTimer = window.setTimeout(() => {
      if (!cancelled && !s1Resolved) {
        console.warn('[KERNEL] S1 preload timed out after 4s; hiding loader.');
        finishS1();
      }
    }, LOADER_TIMEOUT_MS);

    const loadImage = (url, warnOnFail = false) =>
      new Promise((resolve) => {
        if (cancelled) {
          resolve(null);
          return;
        }
        const img = new Image();
        img.decoding = 'async';
        activeImgs.push(img);
        img.onload = () => resolve(img);
        img.onerror = () => {
          if (warnOnFail) {
            console.warn(`[KERNEL] Frame failed to load (404): ${url}`);
          }
          resolve(null);
        };
        img.src = url;
      });

    const loadSceneSequence = async (scene, onStepProgress, onFrameZero) => {
      const total = scene.frameCount;
      let done = 0;

      // Probe frame 0 first
      const firstUrl = getFrameUrl(scene.folder, 0, isMobile);
      const firstImg = await loadImage(firstUrl, true);
      if (cancelled) return;

      if (firstImg) {
        framesRef.current[scene.id][0] = firstImg;
        onFrameZero?.();
      }
      done += 1;
      onStepProgress?.(done / total);

      if (!firstImg) {
        onStepProgress?.(1);
        return;
      }

      let nextIdx = 1;
      const worker = async () => {
        while (!cancelled && nextIdx < total) {
          const current = nextIdx;
          nextIdx += 1;
          const url = getFrameUrl(scene.folder, current, isMobile);
          const img = await loadImage(url, true);
          if (cancelled) return;
          if (img) {
            framesRef.current[scene.id][current] = img;
          }
          done += 1;
          onStepProgress?.(done / total);
        }
      };

      const pool = Array.from({ length: CONCURRENCY }, () => worker());
      await Promise.all(pool);
    };

    const run = async () => {
      const [firstScene, ...remainingScenes] = SCENES;

      // Load S1 poster right away so S1 can paint immediately even if frames aren't ready
      const s1PosterPromise = loadImage(firstScene.poster, false).then((img) => {
        if (!cancelled && img) {
          postersRef.current[firstScene.id] = img;
          notifyFirstReady();
        }
      });

      await loadSceneSequence(
        firstScene,
        (pct) => {
          if (!cancelled && !s1Resolved) {
            setS1Progress(pct);
          }
        },
        () => {
          notifyFirstReady();
        }
      );

      await s1PosterPromise;
      if (cancelled) return;

      window.clearTimeout(safetyTimer);
      finishS1();

      // Load remaining posters and S2..S7 frames in background without blocking loader
      await Promise.all(
        remainingScenes.map(async (scene) => {
          const img = await loadImage(scene.poster, false);
          if (!cancelled && img) {
            postersRef.current[scene.id] = img;
          }
        })
      );

      for (const scene of remainingScenes) {
        if (cancelled) return;
        await loadSceneSequence(scene);
      }

      if (!cancelled) {
        setAllReady(true);
        onAllRef.current?.();
      }
    };

    run();

    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimer);
      for (const img of activeImgs) {
        img.onload = null;
        img.onerror = null;
      }
    };
  }, []);

  return {
    framesRef,
    postersRef,
    s1Progress,
    s1Ready,
    s1FirstLoaded,
    allReady,
  };
}
