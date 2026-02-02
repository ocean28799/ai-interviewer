'use client';

import Lottie from 'lottie-react';

// Celebration confetti animation
const confettiAnimation = {
  v: "5.7.4",
  fr: 60,
  ip: 0,
  op: 120,
  w: 300,
  h: 300,
  nm: "Confetti",
  ddd: 0,
  assets: [],
  layers: [
    // Confetti pieces - multiple layers with different colors and positions
    ...[
      { x: 50, delay: 0, color: [1, 0.4, 0.4, 1] },
      { x: 100, delay: 5, color: [0.4, 0.8, 1, 1] },
      { x: 150, delay: 2, color: [1, 0.8, 0.2, 1] },
      { x: 200, delay: 8, color: [0.6, 1, 0.4, 1] },
      { x: 250, delay: 4, color: [0.8, 0.4, 1, 1] },
      { x: 75, delay: 6, color: [1, 0.6, 0.8, 1] },
      { x: 175, delay: 3, color: [0.4, 1, 0.8, 1] },
      { x: 225, delay: 7, color: [1, 0.5, 0.3, 1] },
    ].map((conf, i) => ({
      ddd: 0,
      ind: i + 1,
      ty: 4,
      nm: `Confetti${i}`,
      sr: 1,
      ks: {
        o: {
          a: 1,
          k: [
            { t: conf.delay, s: [0], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: conf.delay + 10, s: [100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 100, s: [100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 120, s: [0] }
          ]
        },
        r: {
          a: 1,
          k: [
            { t: conf.delay, s: [0], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 120, s: [360 + (i % 2 === 0 ? 180 : -180)] }
          ]
        },
        p: {
          a: 1,
          k: [
            { t: conf.delay, s: [conf.x, -20, 0], i: { x: 0.2, y: 1 }, o: { x: 0.5, y: 0 } },
            { t: 120, s: [conf.x + (i % 2 === 0 ? 30 : -30), 320, 0] }
          ]
        },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] }
      },
      ao: 0,
      shapes: [
        {
          ty: "rc",
          d: 1,
          s: { a: 0, k: [8, 12] },
          p: { a: 0, k: [0, 0] },
          r: { a: 0, k: 2 },
          nm: "Rect"
        },
        {
          ty: "fl",
          c: { a: 0, k: conf.color },
          o: { a: 0, k: 100 },
          nm: "Fill"
        }
      ],
      ip: 0,
      op: 120,
      st: 0
    })),
    // Sparkle stars
    ...[
      { x: 80, y: 100, delay: 15, scale: 80 },
      { x: 220, y: 80, delay: 20, scale: 60 },
      { x: 150, y: 150, delay: 10, scale: 100 },
    ].map((star, i) => ({
      ddd: 0,
      ind: 10 + i,
      ty: 4,
      nm: `Star${i}`,
      sr: 1,
      ks: {
        o: {
          a: 1,
          k: [
            { t: star.delay, s: [0], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: star.delay + 15, s: [100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: star.delay + 40, s: [0] }
          ]
        },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [star.x, star.y, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { t: star.delay, s: [0, 0, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: star.delay + 15, s: [star.scale, star.scale, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: star.delay + 40, s: [0, 0, 100] }
          ]
        }
      },
      ao: 0,
      shapes: [
        {
          ty: "sr",
          sy: 1,
          d: 1,
          pt: { a: 0, k: 4 },
          p: { a: 0, k: [0, 0] },
          r: { a: 0, k: 0 },
          ir: { a: 0, k: 5 },
          is: { a: 0, k: 0 },
          or: { a: 0, k: 12 },
          os: { a: 0, k: 0 },
          nm: "Star"
        },
        {
          ty: "fl",
          c: { a: 0, k: [1, 0.85, 0.2, 1] },
          o: { a: 0, k: 100 },
          nm: "Fill"
        }
      ],
      ip: 0,
      op: 120,
      st: 0
    }))
  ]
};

interface ConfettiAnimationProps {
  size?: number;
  className?: string;
  loop?: boolean;
}

export default function ConfettiAnimation({ 
  size = 200, 
  className = '',
  loop = false
}: ConfettiAnimationProps) {
  return (
    <div className={`pointer-events-none ${className}`}>
      <Lottie
        animationData={confettiAnimation}
        loop={loop}
        style={{ width: size, height: size }}
      />
    </div>
  );
}
