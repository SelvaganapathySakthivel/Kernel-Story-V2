import { useLayoutEffect, useMemo, useRef } from 'react';
import SceneCanvas from './SceneCanvas';
import { computeScrambledLine } from '../lib/scrambleText';
import styles from './Scene.module.css';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function rangeProgress(value, start, end) {
  if (value <= start) return 0;
  if (value >= end) return 1;
  return (value - start) / (end - start);
}

function createConstellationNodes(count = 36) {
  const nodes = [];
  for (let i = 0; i < count; i += 1) {
    const x = ((i * 73 + 19) % 100) / 100;
    const y = ((i * 41 + 37) % 100) / 100;
    const depth = 0.35 + ((i * 29) % 10) / 10;
    const vx = ((i % 5) - 2) * 0.04;
    const vy = -0.12 - depth * 0.12;
    nodes.push({ x, y, depth, vx, vy, radius: 1.5 + (i % 3) * 0.65 });
  }
  return nodes;
}

export default function Scene({
  scene,
  framesRef,
  postersRef,
  prefersReduced,
  registerSceneApi,
}) {
  const layerRef = useRef(null);
  const canvasWrapRef = useRef(null);
  const canvasApiRef = useRef(null);
  const constellationRef = useRef(null);
  const contentWrapRef = useRef(null);
  const textGroupRef = useRef(null);
  const lineSpanRefs = useRef([]);
  const underlineRef = useRef(null);
  const bodyRef = useRef(null);
  const s2BadgeRef = useRef(null);
  const wipeLineRef = useRef(null);

  const constellationNodes = useMemo(
    () => (scene.hasConstellation ? createConstellationNodes(36) : []),
    [scene.hasConstellation]
  );

  useLayoutEffect(() => {
    const drawConstellation = (localProgress, visible) => {
      const canvas = constellationRef.current;
      if (!canvas || !visible) return;

      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vw = rect.width;
      const vh = rect.height;
      const tw = Math.round(vw * dpr);
      const th = Math.round(vh * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);

      const pts = constellationNodes.map((n) => {
        const px = ((n.x + n.vx * localProgress + 1) % 1) * vw;
        const py = ((n.y + n.vy * localProgress + 1) % 1) * vh;
        return { x: px, y: py, r: n.radius, depth: n.depth };
      });

      const maxDist = vw < 768 ? 85 : 120;
      ctx.lineWidth = 1;
      for (let i = 0; i < pts.length; i += 1) {
        for (let j = i + 1; j < pts.length; j += 1) {
          const dx = pts[i].x - pts[j].x;
          const dy = pts[i].y - pts[j].y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.42;
            ctx.strokeStyle = `rgba(124, 255, 58, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.stroke();
          }
        }
      }

      for (const p of pts) {
        ctx.fillStyle = `rgba(124, 255, 58, ${(0.45 + p.depth * 0.35).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const api = {
      getRefs: () => ({
        layer: layerRef.current,
        canvasWrap: canvasWrapRef.current,
        contentWrap: contentWrapRef.current,
        wipeLine: wipeLineRef.current,
      }),
      drawFrameNow(localProgress = 0, visible = true, force = true) {
        canvasApiRef.current?.drawAtProgress(localProgress, visible, force);
      },
      updateContent({
        localProgress = 0,
        visible = false,
        willChangeActive = false,
      }) {
        const layer = layerRef.current;
        if (layer) {
          layer.style.willChange = willChangeActive
            ? 'transform, opacity, clip-path'
            : 'auto';
        }

        if (!visible) {
          canvasApiRef.current?.drawAtProgress(localProgress, false);
          return;
        }

        canvasApiRef.current?.drawAtProgress(localProgress, true);

        if (scene.hasConstellation) {
          drawConstellation(localProgress, true);
        }

        // Text choreography inside localProgress
        const titleP = rangeProgress(localProgress, 0.15, 0.40);
        const exitP = rangeProgress(localProgress, 0.75, 0.95);

        if (scene.hasScramble) {
          const isScrambling = titleP < 1;
          scene.title.forEach((lineText, idx) => {
            const span = lineSpanRefs.current[idx];
            if (!span) return;
            const lineStart = idx * 0.25;
            const lineLocal = clamp01((titleP - lineStart) / (1 - lineStart));
            span.textContent = computeScrambledLine(lineText, lineLocal, idx);
            span.style.opacity = (1 - exitP).toFixed(3);
            span.style.filter =
              exitP > 0.01 ? `blur(${(exitP * 8).toFixed(2)}px)` : 'none';
            if (isScrambling) {
              span.style.setProperty('-webkit-text-stroke', '1px rgba(255, 255, 255, 0.8)');
              span.style.color = 'transparent';
            } else {
              span.style.setProperty('-webkit-text-stroke', '0px transparent');
              span.style.color = '#ffffff';
            }
          });

          if (underlineRef.current) {
            const ulP = rangeProgress(localProgress, 0.40, 0.65);
            underlineRef.current.style.transform = `scaleX(${ulP.toFixed(3)})`;
          }
        } else {
          scene.title.forEach((_, idx) => {
            const span = lineSpanRefs.current[idx];
            if (!span) return;
            const stagger = idx * 0.22;
            const lineT = clamp01((titleP - stagger) / (1 - stagger));
            const eased = 1 - Math.pow(1 - lineT, 3);
            const yPct = (1 - eased) * 110;
            span.style.transform = `translate3d(0, ${yPct.toFixed(1)}%, 0)`;
          });
        }

        if (bodyRef.current) {
          const bodyP = rangeProgress(localProgress, 0.30, 0.50);
          bodyRef.current.style.opacity = bodyP.toFixed(3);
          bodyRef.current.style.transform = `translate3d(0, ${(
            (1 - bodyP) *
            18
          ).toFixed(1)}px, 0)`;
        }

        if (textGroupRef.current) {
          if (scene.hasScramble) {
            const enterTextP = rangeProgress(localProgress, 0.02, 0.12);
            textGroupRef.current.style.opacity = (
              enterTextP *
              (1 - exitP * 0.85)
            ).toFixed(3);
            textGroupRef.current.style.transform = 'translate3d(0, 0, 0)';
          } else {
            textGroupRef.current.style.opacity = (1 - exitP).toFixed(3);
            textGroupRef.current.style.transform = `translate3d(0, ${(
              -30 * exitP
            ).toFixed(1)}px, 0)`;
          }
        }

        if (s2BadgeRef.current) {
          s2BadgeRef.current.style.transform = `rotate(${(
            localProgress * 360
          ).toFixed(1)}deg)`;
        }
      },
    };

    registerSceneApi(scene.id, api);
    return () => registerSceneApi(scene.id, null);
  }, [constellationNodes, registerSceneApi, scene]);

  const posClass =
    scene.align === 'center'
      ? styles.posCenter
      : scene.align === 'leftBottom'
        ? styles.posLeftBottom
        : styles.posLeftCenter;

  const sizeClass =
    scene.size === 'hero'
      ? styles.titleHero
      : scene.size === 'large'
        ? styles.titleLarge
        : styles.titleStandard;

  if (prefersReduced) {
    return (
      <article className={styles.reducedScene} aria-label={scene.title.join(' ')}>
        {scene.hasSunsetBg && <div className={styles.sunsetBg} aria-hidden="true" />}
        <img
          src={scene.poster}
          alt={scene.title.join(' ')}
          className={styles.reducedPoster}
          loading="lazy"
        />
        <div className={styles.vignette} aria-hidden="true" />
        <div className={`${styles.textGroup} ${styles.reducedText} ${posClass}`}>
          <h2 className={`display-heading ${styles.headline} ${sizeClass}`}>
            {scene.title.join(' ')}
          </h2>
          {scene.hasUnderline && (
            <div className={styles.underlineFillVisible} aria-hidden="true" />
          )}
          {scene.body && <p className={styles.bodyVisible}>{scene.body}</p>}
        </div>
      </article>
    );
  }

  const isFirstScene = scene.id === 's1';

  return (
    <article
      ref={layerRef}
      className={`${styles.sceneLayer} ${
        isFirstScene ? styles.s1DefaultVisible : ''
      }`}
      style={{ zIndex: scene.index }}
      aria-label={scene.title.join(' ')}
    >
      {scene.hasSunsetBg && <div className={styles.sunsetBg} aria-hidden="true" />}

      <div ref={canvasWrapRef} className={styles.canvasWrap}>
        <img
          src={scene.poster}
          alt=""
          className={styles.posterImg}
          aria-hidden="true"
        />
        <SceneCanvas
          ref={canvasApiRef}
          sceneId={scene.id}
          frameCount={scene.frameCount}
          framesRef={framesRef}
          postersRef={postersRef}
          initialVisible={isFirstScene}
        />
      </div>

      {scene.hasConstellation && (
        <canvas
          ref={constellationRef}
          className={styles.constellationCanvas}
          aria-hidden="true"
        />
      )}

      <div className={styles.vignette} aria-hidden="true" />

      {scene.enter === 'diagonal' && (
        <div ref={wipeLineRef} className={styles.wipeEdgeLine} aria-hidden="true" />
      )}

      <div ref={contentWrapRef} className={styles.contentWrap}>
        <div ref={textGroupRef} className={`${styles.textGroup} ${posClass}`}>
          <h2 className={`display-heading ${styles.headline} ${sizeClass}`}>
            {scene.title.map((line, idx) => (
              <span key={line} className={styles.lineMask}>
                <span
                  ref={(el) => {
                    lineSpanRefs.current[idx] = el;
                  }}
                  className={styles.lineInner}
                >
                  {line}
                </span>
              </span>
            ))}
          </h2>

          {scene.hasUnderline && (
            <div className={styles.underlineTrack} aria-hidden="true">
              <div ref={underlineRef} className={styles.underlineFill} />
            </div>
          )}

          {scene.body && (
            <p ref={bodyRef} className={styles.body}>
              {scene.body}
            </p>
          )}
        </div>

        {scene.hasRightBadge && (
          <div className={styles.s2Badge} aria-hidden="true">
            <div ref={s2BadgeRef} className={styles.s2BadgeRing}>
              <span className={styles.s2BadgeDot} />
            </div>
            <span className={styles.s2BadgeText}>DNA</span>
          </div>
        )}

        {scene.hasBottomLeftBadge && (
          <div className={styles.s5Badge} aria-hidden="true">
            <span className={styles.s5BadgeDot} />
            <span>PLOT-04</span>
          </div>
        )}
      </div>
    </article>
  );
}
