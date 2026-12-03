import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';
import styles from './SceneCanvas.module.css';

function clamp01(val) {
  return Math.max(0, Math.min(1, val));
}

const SceneCanvas = forwardRef(function SceneCanvas(
  { sceneId, frameCount, framesRef, postersRef, initialVisible = false },
  ref
) {
  const canvasRef = useRef(null);
  const sizeRef = useRef({ width: 0, height: 0 });
  const lastKeyRef = useRef(null);
  const lastProgressRef = useRef(0);
  const lastVisibleRef = useRef(initialVisible);
  const rafRef = useRef(0);

  const pickImage = useCallback(
    (frameIndex) => {
      const seq = framesRef.current?.[sceneId];
      if (seq) {
        const direct = seq[frameIndex];
        if (direct?.complete && direct.naturalWidth > 0) {
          return { img: direct, key: `f_${frameIndex}` };
        }
        for (let offset = 1; offset < frameCount; offset += 1) {
          const prev = frameIndex - offset;
          if (prev >= 0 && seq[prev]?.complete && seq[prev].naturalWidth > 0) {
            return { img: seq[prev], key: `f_${prev}` };
          }
          const next = frameIndex + offset;
          if (
            next < frameCount &&
            seq[next]?.complete &&
            seq[next].naturalWidth > 0
          ) {
            return { img: seq[next], key: `f_${next}` };
          }
        }
      }

      const poster = postersRef.current?.[sceneId];
      if (poster?.complete && poster.naturalWidth > 0) {
        return { img: poster, key: 'poster' };
      }
      return null;
    },
    [frameCount, framesRef, postersRef, sceneId]
  );

  const paintNow = useCallback(
    (localProgress, force = false) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const { width: vw, height: vh } = sizeRef.current;
      if (vw <= 0 || vh <= 0) return;

      const frameIndex = Math.min(
        frameCount - 1,
        Math.max(0, Math.round(clamp01(localProgress) * (frameCount - 1)))
      );

      const picked = pickImage(frameIndex);
      if (!picked) return;
      if (!force && picked.key === lastKeyRef.current) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(vw * dpr);
      const targetH = Math.round(vh * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const { img } = picked;
      const scale = Math.max(vw / img.naturalWidth, vh / img.naturalHeight);
      const drawW = img.naturalWidth * scale;
      const drawH = img.naturalHeight * scale;
      const offsetX = (vw - drawW) * 0.5;
      const offsetY = (vh - drawH) * 0.5;

      ctx.clearRect(0, 0, vw, vh);
      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
      lastKeyRef.current = picked.key;
    },
    [frameCount, pickImage]
  );

  useImperativeHandle(
    ref,
    () => ({
      drawAtProgress(localProgress, isVisible, force = false) {
        lastProgressRef.current = localProgress;
        lastVisibleRef.current = isVisible;
        if (!isVisible) return;

        if (force) {
          lastKeyRef.current = null;
        }

        if (rafRef.current) return;
        rafRef.current = window.requestAnimationFrame(() => {
          rafRef.current = 0;
          if (!lastVisibleRef.current) return;
          paintNow(lastProgressRef.current, force);
        });
      },
    }),
    [paintNow]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof ResizeObserver === 'undefined') return undefined;

    const observer = new ResizeObserver(() => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        sizeRef.current = { width: 0, height: 0 };
        return;
      }

      sizeRef.current = { width: rect.width, height: rect.height };
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      lastKeyRef.current = null;
      if (lastVisibleRef.current) {
        paintNow(lastProgressRef.current, true);
      }
    });

    observer.observe(canvas);

    return () => {
      observer.disconnect();
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [paintNow]);

  return <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />;
});

export default SceneCanvas;
