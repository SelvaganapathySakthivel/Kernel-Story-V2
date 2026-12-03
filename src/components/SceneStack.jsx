import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { SCENES } from '../data/scenes';
import Scene from './Scene';
import Hud from './Hud';
import styles from './SceneStack.module.css';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function rangeProgress(v, start, end) {
  if (v <= start) return 0;
  if (v >= end) return 1;
  return (v - start) / (end - start);
}

function getDiagonalClip(p, isMobile) {
  const startLeft = isMobile ? 135 : 120;
  const travel = isMobile ? 155 : 140;
  const leftY = startLeft - p * travel;
  const rightY = 100 - p * travel;
  return `polygon(0% ${leftY.toFixed(2)}%, 100% ${rightY.toFixed(2)}%, 100% 100%, 0% 100%)`;
}

export default function SceneStack({
  framesRef,
  postersRef,
  s1FirstLoaded,
  prefersReduced,
  navRef,
}) {
  const stackRef = useRef(null);
  const stageRef = useRef(null);
  const introRef = useRef(null);
  const hudRingRef = useRef(null);
  const scrollHintRef = useRef(null);

  const sceneApisRef = useRef({});
  const lastActiveSceneRef = useRef(1);
  const [activeScene, setActiveScene] = useState(1);

  const registerSceneApi = useCallback((id, api) => {
    if (api) {
      sceneApisRef.current[id] = api;
    } else {
      delete sceneApisRef.current[id];
    }
  }, []);

  // Draw S1's first frame (or poster) onto its canvas immediately when loaded, before scrolling.
  useEffect(() => {
    if (!s1FirstLoaded || prefersReduced) return;
    sceneApisRef.current.s1?.drawFrameNow(0, true, true);
  }, [s1FirstLoaded, prefersReduced]);

  const updatePerSceneContent = useCallback((masterProgress) => {
    let currentIdx = 1;

    SCENES.forEach((scene, idx) => {
      const api = sceneApisRef.current[scene.id];
      if (!api) return;

      const [segStart, segEnd] = scene.segment;
      const nextScene = SCENES[idx + 1];
      const nextStart = nextScene ? nextScene.segment[0] : 1.05;
      const nextFullyCoversAt = nextScene ? nextStart + 0.055 : 1.05;

      const localProgress = rangeProgress(masterProgress, segStart, segEnd);
      const isBeforeStart =
        scene.id === 's1' ? false : masterProgress < segStart - 0.002;
      const isCoveredByNext =
        nextScene && masterProgress > nextFullyCoversAt + 0.005;
      const visible = !isBeforeStart && !isCoveredByNext;
      const willChangeActive =
        masterProgress >= segStart - 0.02 &&
        masterProgress <= nextFullyCoversAt + 0.02;

      if (masterProgress >= segStart) {
        currentIdx = scene.index;
      }

      api.updateContent({
        localProgress,
        visible,
        willChangeActive,
      });
    });

    if (currentIdx !== lastActiveSceneRef.current) {
      lastActiveSceneRef.current = currentIdx;
      setActiveScene(currentIdx);
    }
  }, []);

  useGSAP(
    () => {
      if (prefersReduced) {
        if (navRef?.current) {
          navRef.current.style.opacity = '1';
        }
        return undefined;
      }

      const mm = gsap.matchMedia();

      const buildMasterTimeline = (endValue, isMobile) => {
        const s1Refs = sceneApisRef.current.s1?.getRefs();
        const s2Refs = sceneApisRef.current.s2?.getRefs();
        const s3Refs = sceneApisRef.current.s3?.getRefs();
        const s4Refs = sceneApisRef.current.s4?.getRefs();
        const s5Refs = sceneApisRef.current.s5?.getRefs();
        const s6Refs = sceneApisRef.current.s6?.getRefs();
        const s7Refs = sceneApisRef.current.s7?.getRefs();

        // Explicit starting states via gsap.set() (never gsap.from())
        if (introRef.current) {
          gsap.set(introRef.current, { autoAlpha: 1, scale: 1 });
        }
        if (navRef?.current) {
          gsap.set(navRef.current, { opacity: 0 });
        }
        if (scrollHintRef.current) {
          gsap.set(scrollHintRef.current, { opacity: 1 });
        }
        if (hudRingRef.current) {
          gsap.set(hudRingRef.current, { rotation: 0 });
        }

        if (s1Refs?.layer) {
          gsap.set(s1Refs.layer, {
            autoAlpha: 1,
            yPercent: 0,
            clipPath: 'none',
            filter: 'brightness(1)',
          });
        }
        if (s1Refs?.canvasWrap) {
          gsap.set(s1Refs.canvasWrap, { scale: 1 });
        }

        if (s2Refs?.layer) {
          gsap.set(s2Refs.layer, { autoAlpha: 0, yPercent: 0, clipPath: 'none' });
        }
        if (s3Refs?.layer) {
          gsap.set(s3Refs.layer, { autoAlpha: 0, yPercent: 0, clipPath: 'none' });
        }
        if (s4Refs?.layer) {
          gsap.set(s4Refs.layer, {
            autoAlpha: 0,
            yPercent: 6,
            clipPath: 'none',
            filter: 'brightness(1)',
          });
        }

        [s5Refs, s6Refs, s7Refs].forEach((refs) => {
          if (refs?.layer) {
            gsap.set(refs.layer, {
              autoAlpha: 0,
              yPercent: 0,
              clipPath: getDiagonalClip(0, isMobile),
              filter: 'brightness(1)',
            });
          }
          if (refs?.contentWrap) {
            gsap.set(refs.contentWrap, { yPercent: 15 });
          }
          if (refs?.wipeLine) {
            gsap.set(refs.wipeLine, { opacity: 0 });
          }
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: stackRef.current,
            start: 'top top',
            end: endValue,
            pin: stageRef.current,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
          onUpdate: () => {
            updatePerSceneContent(tl.progress());
          },
        });

        // Total normalized timeline duration = 1.0
        tl.addLabel('s0', 0);
        SCENES.forEach((s) => {
          tl.addLabel(s.id, s.segment[0]);
        });
        tl.to({}, { duration: 1 }, 0);

        // S0 intro fades out while Nav fades in
        if (introRef.current) {
          tl.fromTo(
            introRef.current,
            { autoAlpha: 1, scale: 1 },
            { autoAlpha: 0, scale: 0.9, ease: 'none', duration: 0.045 },
            0
          );
        }
        if (navRef?.current) {
          tl.fromTo(
            navRef.current,
            { opacity: 0 },
            { opacity: 1, ease: 'none', duration: 0.03 },
            0.025
          );
        }

        // HUD scroll hint & ring
        if (scrollHintRef.current) {
          tl.fromTo(
            scrollHintRef.current,
            { opacity: 1 },
            { opacity: 0, ease: 'none', duration: 0.03 },
            0.01
          );
        }
        if (hudRingRef.current) {
          tl.fromTo(
            hudRingRef.current,
            { rotation: 0 },
            { rotation: 720, ease: 'none', duration: 1 },
            0
          );
        }

        // S1 -> S2: S1 canvas zooms slightly while S2 crossfades on top
        if (s1Refs?.canvasWrap) {
          tl.fromTo(
            s1Refs.canvasWrap,
            { scale: 1 },
            { scale: 1.15, ease: 'none', duration: 0.05 },
            0.16
          );
        }
        if (s2Refs?.layer) {
          tl.fromTo(
            s2Refs.layer,
            { autoAlpha: 0 },
            { autoAlpha: 1, ease: 'none', duration: 0.05 },
            0.16
          );
        }

        // S3 crossfades over S2
        if (s3Refs?.layer) {
          tl.fromTo(
            s3Refs.layer,
            { autoAlpha: 0 },
            { autoAlpha: 1, ease: 'none', duration: 0.05 },
            0.30
          );
        }

        // S4 crossfades with upward drift over S3
        if (s4Refs?.layer) {
          tl.fromTo(
            s4Refs.layer,
            { autoAlpha: 0, yPercent: 6 },
            { autoAlpha: 1, yPercent: 0, ease: 'none', duration: 0.05 },
            0.43
          );
        }

        const addDiagonalWipe = (incomingRefs, outgoingRefs, startAt) => {
          const duration = 0.055;
          if (outgoingRefs?.layer) {
            tl.fromTo(
              outgoingRefs.layer,
              { yPercent: 0, filter: 'brightness(1)' },
              {
                yPercent: -25,
                filter: 'brightness(0.6)',
                ease: 'none',
                duration,
              },
              startAt
            );
          }

          if (incomingRefs?.contentWrap) {
            tl.fromTo(
              incomingRefs.contentWrap,
              { yPercent: 15 },
              { yPercent: 0, ease: 'none', duration },
              startAt
            );
          }

          if (incomingRefs?.layer) {
            const wipeProxy = { p: 0 };
            tl.fromTo(
              wipeProxy,
              { p: 0 },
              {
                p: 1,
                ease: 'none',
                duration,
                onUpdate: () => {
                  const p = clamp01(wipeProxy.p);
                  incomingRefs.layer.style.visibility = p > 0 ? 'visible' : 'hidden';
                  incomingRefs.layer.style.opacity = p > 0 ? '1' : '0';
                  incomingRefs.layer.style.clipPath =
                    p >= 0.999 ? 'none' : getDiagonalClip(p, isMobile);

                  if (incomingRefs.wipeLine) {
                    if (p > 0.005 && p < 0.995) {
                      const startLeft = isMobile ? 135 : 120;
                      const travel = isMobile ? 155 : 140;
                      const leftPct = startLeft - p * travel;
                      const rightPct = 100 - p * travel;
                      const vh = window.innerHeight || 900;
                      const vw = window.innerWidth || 1440;
                      const dy = ((rightPct - leftPct) / 100) * vh;
                      const angleDeg = (Math.atan2(dy, vw) * 180) / Math.PI;
                      incomingRefs.wipeLine.style.opacity = '1';
                      incomingRefs.wipeLine.style.top = `${leftPct.toFixed(2)}%`;
                      incomingRefs.wipeLine.style.transform = `rotate(${angleDeg.toFixed(3)}deg)`;
                    } else {
                      incomingRefs.wipeLine.style.opacity = '0';
                    }
                  }
                },
              },
              startAt
            );
          }
        };

        // S5, S6, S7 diagonal wipes
        addDiagonalWipe(s5Refs, s4Refs, 0.57);
        addDiagonalWipe(s6Refs, s5Refs, 0.71);
        addDiagonalWipe(s7Refs, s6Refs, 0.84);

        // Render initial progress 0 state immediately
        updatePerSceneContent(0);
      };

      mm.add('(min-width: 768px)', () => {
        buildMasterTimeline('+=800%', false);
      });

      mm.add('(max-width: 767px)', () => {
        buildMasterTimeline('+=500%', true);
      });

      return () => mm.revert();
    },
    { scope: stackRef, dependencies: [prefersReduced, updatePerSceneContent] }
  );

  if (prefersReduced) {
    return (
      <section
        id="hero"
        className={styles.reducedStack}
        aria-label="KERNEL Brand Story"
      >
        {SCENES.map((scene) => (
          <Scene
            key={scene.id}
            scene={scene}
            framesRef={framesRef}
            postersRef={postersRef}
            prefersReduced
            registerSceneApi={registerSceneApi}
          />
        ))}
      </section>
    );
  }

  return (
    <section
      id="hero"
      ref={stackRef}
      className={styles.stackSection}
      aria-label="KERNEL Layered Scene Journey"
    >
      <div ref={stageRef} className={styles.stage}>
        {/* S0 INTRO LOGO OVERLAY (visible at progress 0 over S1) */}
        <div ref={introRef} className={styles.s0Intro} aria-hidden="true">
          <svg
            className={styles.logoMark}
            viewBox="0 0 48 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M24 4C15 12 10 22 10 31C10 38.732 16.268 44 24 44C31.732 44 38 38.732 38 31C38 22 33 12 24 4Z"
              stroke="#ffffff"
              strokeWidth="1.5"
            />
            <circle cx="24" cy="29" r="4" fill="#ffffff" />
          </svg>
          <span className={styles.logoWordmark}>KERNEL</span>
        </div>

        {/* S1 - S7 LAYERS */}
        {SCENES.map((scene) => (
          <Scene
            key={scene.id}
            scene={scene}
            framesRef={framesRef}
            postersRef={postersRef}
            prefersReduced={false}
            registerSceneApi={registerSceneApi}
          />
        ))}

        {/* PERSISTENT HUD */}
        <Hud
          activeScene={activeScene}
          ringRef={hudRingRef}
          scrollHintRef={scrollHintRef}
        />
      </div>
    </section>
  );
}
