'use client';

import Lottie from 'lottie-react';

// Rocket launch animation for start/submit actions
const rocketAnimation = {
  v: "5.7.4",
  fr: 30,
  ip: 0,
  op: 90,
  w: 100,
  h: 100,
  nm: "Rocket",
  ddd: 0,
  assets: [],
  layers: [
    // Rocket body
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: "Rocket",
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: -45 },
        p: {
          a: 1,
          k: [
            { t: 0, s: [50, 60, 0], i: { x: 0.5, y: 1 }, o: { x: 0.5, y: 0 } },
            { t: 15, s: [50, 65, 0], i: { x: 0.2, y: 1 }, o: { x: 0.5, y: 0 } },
            { t: 90, s: [50, -30, 0] }
          ]
        },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { t: 0, s: [100, 100, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 15, s: [95, 105, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 30, s: [100, 100, 100] }
          ]
        }
      },
      ao: 0,
      shapes: [
        // Rocket body
        {
          ty: "rc",
          d: 1,
          s: { a: 0, k: [14, 30] },
          p: { a: 0, k: [0, 0] },
          r: { a: 0, k: 7 },
          nm: "Body"
        },
        {
          ty: "fl",
          c: { a: 0, k: [0.95, 0.95, 0.98, 1] },
          o: { a: 0, k: 100 },
          nm: "Fill"
        },
        // Window
        {
          ty: "el",
          s: { a: 0, k: [6, 6] },
          p: { a: 0, k: [0, -5] },
          nm: "Window"
        },
        {
          ty: "fl",
          c: { a: 0, k: [0.4, 0.7, 1, 1] },
          o: { a: 0, k: 100 },
          nm: "WindowFill"
        }
      ],
      ip: 0,
      op: 90,
      st: 0
    },
    // Rocket nose
    {
      ddd: 0,
      ind: 2,
      ty: 4,
      nm: "Nose",
      parent: 1,
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [0, -18, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] }
      },
      ao: 0,
      shapes: [
        {
          ty: "sh",
          ks: {
            a: 0,
            k: {
              c: true,
              v: [[-7, 0], [0, -10], [7, 0]],
              i: [[0, 0], [0, 0], [0, 0]],
              o: [[0, 0], [0, 0], [0, 0]]
            }
          },
          nm: "Path"
        },
        {
          ty: "fl",
          c: { a: 0, k: [1, 0.4, 0.4, 1] },
          o: { a: 0, k: 100 },
          nm: "Fill"
        }
      ],
      ip: 0,
      op: 90,
      st: 0
    },
    // Flame particles
    ...[0, 1, 2, 3, 4].map((i) => ({
      ddd: 0,
      ind: 3 + i,
      ty: 4,
      nm: `Flame${i}`,
      sr: 1,
      ks: {
        o: {
          a: 1,
          k: [
            { t: 15 + i * 3, s: [0], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 20 + i * 3, s: [80], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 40 + i * 3, s: [0] }
          ]
        },
        r: { a: 0, k: -45 },
        p: {
          a: 1,
          k: [
            { t: 15 + i * 3, s: [50, 70, 0], i: { x: 0.5, y: 1 }, o: { x: 0.5, y: 0 } },
            { t: 40 + i * 3, s: [50 + (i - 2) * 8, 100 + i * 5, 0] }
          ]
        },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { t: 15 + i * 3, s: [100, 100, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 40 + i * 3, s: [30, 30, 100] }
          ]
        }
      },
      ao: 0,
      shapes: [
        {
          ty: "el",
          s: { a: 0, k: [8, 8] },
          p: { a: 0, k: [0, 0] },
          nm: "Ellipse"
        },
        {
          ty: "fl",
          c: { a: 0, k: i < 2 ? [1, 0.6, 0.2, 1] : [1, 0.4, 0.3, 1] },
          o: { a: 0, k: 100 },
          nm: "Fill"
        }
      ],
      ip: 0,
      op: 90,
      st: 0
    })),
    // Stars
    ...[
      { x: 20, y: 30, delay: 30, size: 4 },
      { x: 80, y: 50, delay: 40, size: 3 },
      { x: 30, y: 70, delay: 50, size: 5 },
      { x: 70, y: 20, delay: 35, size: 3 },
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
            { t: star.delay + 10, s: [100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: star.delay + 30, s: [0] }
          ]
        },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [star.x, star.y, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] }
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
          ir: { a: 0, k: star.size / 2 },
          is: { a: 0, k: 0 },
          or: { a: 0, k: star.size },
          os: { a: 0, k: 0 },
          nm: "Star"
        },
        {
          ty: "fl",
          c: { a: 0, k: [1, 1, 1, 1] },
          o: { a: 0, k: 80 },
          nm: "Fill"
        }
      ],
      ip: 0,
      op: 90,
      st: 0
    }))
  ]
};

interface RocketAnimationProps {
  size?: number;
  className?: string;
}

export default function RocketAnimation({ 
  size = 60, 
  className = ''
}: RocketAnimationProps) {
  return (
    <div className={className}>
      <Lottie
        animationData={rocketAnimation}
        loop={false}
        style={{ width: size, height: size }}
      />
    </div>
  );
}
