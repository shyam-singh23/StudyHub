import React, { useEffect, useState, useRef } from 'react';
import gsap from 'gsap';

export default function WebsiteLoader({ onFinish }) {
  const [percent, setPercent] = useState(0);
  const [visible, setVisible] = useState(true);

  const loaderRef = useRef(null);
  const stage3dRef = useRef(null);
  const coinCardRef = useRef(null);
  const ringXRef = useRef(null);
  const ringYRef = useRef(null);
  const shadow3dRef = useRef(null);
  const textRef = useRef(null);
  const barRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Initial 3D Flip-In Entrance
      gsap.fromTo(
        coinCardRef.current,
        {
          rotationY: -160,
          rotationX: 30,
          z: -220,
          scale: 0.55,
          opacity: 0
        },
        {
          rotationY: 0,
          rotationX: 0,
          z: 0,
          scale: 1,
          opacity: 1,
          duration: 1.4,
          ease: 'power3.out'
        }
      );

      // Text fade & lift
      gsap.fromTo(
        textRef.current,
        { opacity: 0, y: 25 },
        { opacity: 1, y: 0, duration: 0.9, delay: 0.35, ease: 'power2.out' }
      );

      // 2. Ongoing 3D Floating Gyroscope Wobble on the CAS Emblem
      gsap.to(coinCardRef.current, {
        rotationY: 16,
        rotationX: -10,
        y: -10,
        z: 25,
        duration: 2.2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      });

      // 3D Dynamic Floor Shadow reacting to hover height
      gsap.to(shadow3dRef.current, {
        scale: 0.82,
        opacity: 0.35,
        duration: 2.2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      });

      // 3. Continuous 3D Gyroscopic Ring Rotations
      if (ringXRef.current) {
        gsap.to(ringXRef.current, {
          rotationZ: 360,
          repeat: -1,
          duration: 7,
          ease: 'none'
        });
      }

      if (ringYRef.current) {
        gsap.to(ringYRef.current, {
          rotationZ: -360,
          repeat: -1,
          duration: 9,
          ease: 'none'
        });
      }

      // 4. Loading Progress Sequence (0% -> 100%)
      const progressObj = { value: 0 };
      gsap.to(progressObj, {
        value: 100,
        duration: 2.4,
        ease: 'power1.inOut',
        onUpdate: () => {
          const current = Math.min(100, Math.round(progressObj.value));
          setPercent(current);
          if (barRef.current) {
            barRef.current.style.width = `${current}%`;
          }
        },
        onComplete: () => {
          setPercent(100);
          if (barRef.current) {
            barRef.current.style.width = '100%';
          }

          // Short pause at 100% so user sees full completion
          gsap.delayedCall(0.35, () => {
            // 5. Cinematic 3D Exit: emblem spins and zooms forward into screen
            const tl = gsap.timeline({
              onComplete: () => {
                setVisible(false);
                if (onFinish) onFinish();
              }
            });

            tl.to(coinCardRef.current, {
              rotationY: 180,
              scale: 1.25,
              z: 180,
              opacity: 0,
              duration: 0.65,
              ease: 'power2.in'
            })
            .to(textRef.current, {
              opacity: 0,
              y: -20,
              duration: 0.45,
              ease: 'power2.in'
            }, '-=0.4')
            .to(loaderRef.current, {
              yPercent: -100,
              duration: 0.8,
              ease: 'power3.inOut'
            }, '-=0.2');
          });
        }
      });
    }, loaderRef);

    return () => ctx.revert();
  }, []);

  if (!visible) return null;

  return (
    <div
      ref={loaderRef}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-slate-950 via-[#061527] to-slate-950 text-white select-none overflow-hidden"
      style={{ perspective: '1200px' }}
    >
      {/* 3D Ambient Lighting Spheres */}
      <div className="absolute w-[500px] h-[500px] bg-amber-500/10 rounded-full blur-[100px] pointer-events-none transform -translate-y-12"></div>
      <div className="absolute w-[450px] h-[450px] bg-sky-500/10 rounded-full blur-[90px] pointer-events-none transform translate-y-16"></div>

      {/* Main 3D Stage */}
      <div
        ref={stage3dRef}
        className="relative z-10 flex flex-col items-center text-center space-y-7 px-4 max-w-md"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* 3D Floating Gyroscope Cluster */}
        <div className="relative w-44 h-44 sm:w-48 sm:h-48 flex items-center justify-center" style={{ transformStyle: 'preserve-3d' }}>
          
          {/* 3D Gyro Ring 1: Pitch Axis with glowing orbit particle */}
          <div
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
            style={{
              transform: 'rotateX(68deg) rotateY(15deg)',
              transformStyle: 'preserve-3d'
            }}
          >
            <div
              ref={ringXRef}
              className="w-40 h-40 sm:w-44 sm:h-44 rounded-full border-2 border-dashed border-amber-400/60 relative shadow-sm shadow-amber-400/40"
            >
              {/* Luminous orbital bead */}
              <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-amber-300 shadow-md shadow-amber-300"></div>
            </div>
          </div>

          {/* 3D Gyro Ring 2: Yaw Axis with counter-rotation */}
          <div
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
            style={{
              transform: 'rotateY(65deg) rotateX(-20deg)',
              transformStyle: 'preserve-3d'
            }}
          >
            <div
              ref={ringYRef}
              className="w-36 h-36 sm:w-40 sm:h-40 rounded-full border border-sky-400/50 relative shadow-sm shadow-sky-400/30"
            >
              {/* Luminous cyan bead */}
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-sky-300 shadow-md shadow-sky-300"></div>
            </div>
          </div>

          {/* 3D Emblem Coin / Badge with Dynamic Depth & Bevel */}
          <div
            ref={coinCardRef}
            className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full p-1.5 bg-gradient-to-b from-white via-slate-100 to-slate-200 shadow-2xl shadow-sky-500/30 border-2 border-white/90 flex items-center justify-center cursor-default"
            style={{
              transformStyle: 'preserve-3d',
              boxShadow: '0 20px 40px -10px rgba(0, 0, 0, 0.7), 0 0 35px rgba(245, 158, 11, 0.25)'
            }}
          >
            {/* Front Image Seal */}
            <img
              src="/cas-logo.png"
              alt="Centre for Advanced Studies CAS Logo"
              className="w-full h-full object-contain rounded-full select-none pointer-events-none drop-shadow-sm"
            />

            {/* 3D Glare highlight overlay */}
            <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-transparent via-white/25 to-transparent pointer-events-none"></div>
          </div>

          {/* 3D Floor Shadow */}
          <div
            ref={shadow3dRef}
            className="absolute bottom-2 w-28 h-6 rounded-full bg-black/50 blur-md pointer-events-none"
            style={{ transform: 'rotateX(75deg) translateZ(-40px)' }}
          ></div>
        </div>

        {/* Text Details */}
        <div ref={textRef} className="space-y-2">
          <div className="flex items-center justify-center gap-2">
            <span className="text-2xl sm:text-3xl font-black tracking-tight font-heading text-white">
              Study<span className="text-amber-400">Hub</span>
            </span>
            <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 tracking-wider shadow-xs shadow-amber-400/40">
              CAS
            </span>
          </div>

          <p className="text-xs sm:text-sm font-semibold text-slate-300 tracking-wide">
            Centre for Advanced Studies, AKTU Lucknow
          </p>
          <p className="text-[11px] font-medium text-amber-200/80 italic">
            यशप्राप्तिः अस्ति नियतिः • Academic Resource Repository
          </p>

          {/* Progress Bar & Percentage */}
          <div className="pt-4 w-64 sm:w-80 mx-auto space-y-2.5">
            {/* Filled Progress Track */}
            <div className="w-full h-3 bg-slate-900/90 rounded-full overflow-hidden p-0.5 border border-amber-400/40 shadow-inner shadow-black/60">
              <div
                ref={barRef}
                className="h-full rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-300 shadow-sm shadow-amber-400/60 relative"
                style={{ width: `${percent}%`, minWidth: percent > 0 ? '6px' : '0%' }}
              >
                {/* Glowing head / leading tip */}
                <div className="absolute right-0 top-0 bottom-0 w-2 rounded-full bg-white/90 shadow-md shadow-white"></div>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-300 font-mono font-medium">
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                <span className="text-[11px] text-slate-300">Loading Academic Repository...</span>
              </span>
              <span className="font-extrabold text-amber-300 text-sm tracking-wide">{percent}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle Bottom Watermark */}
      <div className="absolute bottom-6 text-center text-[10px] text-slate-500 font-medium tracking-wider uppercase">
        Dr. A.P.J. Abdul Kalam Technical University, Uttar Pradesh
      </div>
    </div>
  );
}
