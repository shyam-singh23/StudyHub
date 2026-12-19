
import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';

gsap.registerPlugin(Flip);

/**
 * Animates a flexbox collection of `.flip-item` elements whenever `filterSignature` changes.
 * Each `.flip-item` carries `data-flip-match="true" | "false"` so GSAP Flip can capture
 * layout positions before toggling `display` between `inline-flex` and `none`.
 */
export function useFlipFilter(containerRef, filterSignature, itemCount) {
  const initializedRef = useRef(false);
  const flipTlRef = useRef(null);
  const prevCountRef = useRef(0);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container || itemCount === 0) return;

    const items = gsap.utils.toArray('.flip-item', container);
    if (items.length === 0) return;

    const applyDisplay = () => {
      items.forEach((item) => {
        const shouldShow = item.dataset.flipMatch === 'true';
        item.style.display = shouldShow ? 'inline-flex' : 'none';
      });
    };

    if (!initializedRef.current || prevCountRef.current !== itemCount) {
      applyDisplay();
      initializedRef.current = true;
      prevCountRef.current = itemCount;
      return;
    }

    if (flipTlRef.current) {
      flipTlRef.current.progress(1);
      flipTlRef.current = null;
    }

    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      applyDisplay();
      return;
    }

    const state = Flip.getState(items);
    applyDisplay();

    flipTlRef.current = Flip.from(state, {
      duration: 0.65,
      scale: true,
      ease: 'power1.inOut',
      stagger: 0.06,
      absolute: true,
      onEnter: (elements) =>
        gsap.fromTo(
          elements,
          { opacity: 0, scale: 0 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.65,
            ease: 'power2.out',
            clearProps: 'opacity,transform'
          }
        ),
      onLeave: (elements) =>
        gsap.to(elements, {
          opacity: 0,
          scale: 0,
          duration: 0.45,
          ease: 'power2.in'
        })
    });
  }, [containerRef, filterSignature, itemCount]);

  useLayoutEffect(() => {
    return () => {
      if (flipTlRef.current) {
        flipTlRef.current.kill();
        flipTlRef.current = null;
      }
    };
  }, []);
}

