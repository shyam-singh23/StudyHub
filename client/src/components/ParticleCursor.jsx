import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Physics2DPlugin } from 'gsap/Physics2DPlugin';

gsap.registerPlugin(Physics2DPlugin);

const POOL_SIZE = 4;
const EMITTER_SIZE = 36;
const DOT_QUANTITY = 22;
const DOT_SIZE_MIN = 5;
const DOT_SIZE_MAX = 12;
const SPEED = 2.1;
const GRAVITY = 2.6;

/**
 * Global GSAP Physics2D cursor follower and click particle explosion layer.
 * Uses pre-built pooled timelines for smooth bursts on every click anywhere on the site.
 */
export default function ParticleCursor() {
  const overlayRef = useRef(null);
  const emitterRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !overlayRef.current) return;

    const overlay = overlayRef.current;
    const emitterEl = emitterRef.current;
    const isFinePointer = window.matchMedia?.('(pointer: fine)').matches;

    const pools = [];
    let poolIndex = 0;

    const buildExplosionTimeline = (container) => {
      const tl = gsap.timeline({
        paused: true,
        onComplete: () => {
          gsap.set(container, { autoAlpha: 0 });
        }
      });

      for (let i = 0; i < DOT_QUANTITY; i++) {
        const dot = document.createElement('div');
        dot.className = 'gsap-cursor-dot';
        const size = gsap.utils.random(DOT_SIZE_MIN, DOT_SIZE_MAX, 1);
        container.appendChild(dot);

        const angle = Math.random() * Math.PI * 2;
        const length = Math.random() * (EMITTER_SIZE / 2 - size / 2);
        const startX = Math.cos(angle) * length;
        const startY = Math.sin(angle) * length;

        gsap.set(dot, {
          x: startX,
          y: startY,
          width: size,
          height: size,
          xPercent: -50,
          yPercent: -50,
          opacity: 0,
          force3D: true
        });

        tl.set(dot, { x: startX, y: startY, scale: 1, opacity: 1 }, 0)
          .to(
            dot,
            {
              physics2D: {
                angle: (angle * 180) / Math.PI,
                velocity: (85 + Math.random() * 210) * SPEED,
                gravity: 460 * GRAVITY
              },
              duration: 0.85 + Math.random() * 0.75
            },
            0
          )
          .to(
            dot,
            {
              opacity: 0,
              scale: 0.35,
              duration: 0.25,
              ease: 'power2.inOut'
            },
            0.55
          );
      }

      return tl;
    };

    for (let p = 0; p < POOL_SIZE; p++) {
      const container = document.createElement('div');
      container.className = 'gsap-particle-burst';
      gsap.set(container, { autoAlpha: 0 });
      overlay.appendChild(container);
      pools.push({ container, tl: buildExplosionTimeline(container) });
    }

    const explodeAt = (clientX, clientY) => {
      const pool = pools[poolIndex];
      poolIndex = (poolIndex + 1) % POOL_SIZE;
      gsap.set(pool.container, { x: clientX, y: clientY, autoAlpha: 1 });
      pool.tl.play(0);
    };

    let moveX = null;
    let moveY = null;
    let cursorVisible = false;

    const ctx = gsap.context(() => {
      if (isFinePointer && emitterEl) {
        gsap.set(emitterEl, { xPercent: -50, yPercent: -50, opacity: 0, scale: 0.85 });
        moveX = gsap.quickTo(emitterEl, 'x', { duration: 0.18, ease: 'power3.out' });
        moveY = gsap.quickTo(emitterEl, 'y', { duration: 0.18, ease: 'power3.out' });

        gsap.to(emitterEl, {
          rotation: 360,
          duration: 10,
          repeat: -1,
          ease: 'none'
        });
      }
    }, overlayRef);

    const isInteractiveTarget = (target) => {
      if (!(target instanceof Element)) return false;
      return Boolean(target.closest('a, button, input, select, textarea, [role="button"]'));
    };

    const onPointerMove = (e) => {
      if (!isFinePointer || !emitterEl || e.pointerType === 'touch') return;
      if (!cursorVisible) {
        cursorVisible = true;
        gsap.to(emitterEl, { opacity: 1, scale: 1, duration: 0.25, ease: 'power2.out' });
      }
      moveX?.(e.clientX);
      moveY?.(e.clientY);

      const interactive = isInteractiveTarget(e.target);
      gsap.to(emitterEl, {
        scale: interactive ? 1.35 : 1,
        borderColor: interactive ? 'rgba(251, 191, 36, 0.95)' : 'rgba(56, 168, 248, 0.7)',
        duration: 0.2,
        overwrite: 'auto'
      });
    };

    const onPointerDown = (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      explodeAt(e.clientX, e.clientY);

      if (isFinePointer && emitterEl && e.pointerType !== 'touch') {
        gsap.fromTo(
          emitterEl,
          { scale: 0.72 },
          { scale: isInteractiveTarget(e.target) ? 1.35 : 1, duration: 0.35, ease: 'back.out(2)' }
        );
      }
    };

    const onPointerLeave = () => {
      if (!emitterEl) return;
      cursorVisible = false;
      gsap.to(emitterEl, { opacity: 0, duration: 0.2 });
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('mouseleave', onPointerLeave);
      ctx.revert();
      pools.forEach(({ container, tl }) => {
        tl.kill();
        container.remove();
      });
    };
  }, []);

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-[9990]"
    >
      <div ref={emitterRef} id="emitter" className="gsap-cursor-emitter hidden md:block" />
    </div>
  );
}
