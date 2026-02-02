'use client';

import Lottie from 'lottie-react';

// Trophy/achievement animation
const trophyAnimation = {
  v: "5.7.4",
  fr: 30,
  ip: 0,
  op: 120,
  w: 150,
  h: 150,
  nm: "Trophy",
  ddd: 0,
  assets: [],
  layers: [
    // Trophy cup
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: "Trophy",
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: {
          a: 1,
          k: [
            { t: 0, s: [0], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 20, s: [-8], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 40, s: [8], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 60, s: [0] }
          ]
        },
        p: {
          a: 1,
          k: [
            { t: 0, s: [75, 150, 0], i: { x: 0.5, y: 1 }, o: { x: 0.5, y: 0 } },
            { t: 30, s: [75, 80, 0] }
          ]
        },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { t: 0, s: [0, 0, 100], i: { x: [0.2], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 30, s: [100, 100, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 40, s: [110, 95, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 50, s: [100, 100, 100] }
          ]
        }
      },
      ao: 0,
      shapes: [
        // Cup body
        {
          ty: "sh",
          ks: {
            a: 0,
            k: {
              c: true,
              v: [[-25, -20], [-20, 15], [0, 25], [20, 15], [25, -20]],
              i: [[0, 0], [-5, 10], [-10, 0], [0, 0], [5, 10]],
              o: [[0, 0], [0, 0], [10, 0], [5, 10], [0, 0]]
            }
          },
          nm: "Cup"
        },
        {
          ty: "fl",
          c: { a: 0, k: [1, 0.82, 0.2, 1] },
          o: { a: 0, k: 100 },
          nm: "Fill"
        },
        // Cup rim
        {
          ty: "rc",
          d: 1,
          s: { a: 0, k: [56, 8] },
          p: { a: 0, k: [0, -23] },
          r: { a: 0, k: 4 },
          nm: "Rim"
        },
        {
          ty: "fl",
          c: { a: 0, k: [1, 0.75, 0.1, 1] },
          o: { a: 0, k: 100 },
          nm: "RimFill"
        }
      ],
      ip: 0,
      op: 120,
      st: 0
    },
    // Trophy base
    {
      ddd: 0,
      ind: 2,
      ty: 4,
      nm: "Base",
      parent: 1,
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [0, 35, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] }
      },
      ao: 0,
      shapes: [
        // Stem
        {
          ty: "rc",
          d: 1,
          s: { a: 0, k: [10, 20] },
          p: { a: 0, k: [0, 0] },
          r: { a: 0, k: 2 },
          nm: "Stem"
        },
        {
          ty: "fl",
          c: { a: 0, k: [0.9, 0.72, 0.15, 1] },
          o: { a: 0, k: 100 },
          nm: "StemFill"
        },
        // Base plate
        {
          ty: "rc",
          d: 1,
          s: { a: 0, k: [40, 10] },
          p: { a: 0, k: [0, 15] },
          r: { a: 0, k: 3 },
          nm: "Plate"
        },
        {
          ty: "fl",
          c: { a: 0, k: [0.85, 0.65, 0.1, 1] },
          o: { a: 0, k: 100 },
          nm: "PlateFill"
        }
      ],
      ip: 0,
      op: 120,
      st: 0
    },
    // Star on trophy
    {
      ddd: 0,
      ind: 3,
      ty: 4,
      nm: "Star",
      parent: 1,
      sr: 1,
      ks: {
        o: {
          a: 1,
          k: [
            { t: 40, s: [0], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 55, s: [100] }
          ]
        },
        r: {
          a: 1,
          k: [
            { t: 40, s: [0], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 55, s: [360] }
          ]
        },
        p: { a: 0, k: [0, 0, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { t: 40, s: [0, 0, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 55, s: [100, 100, 100] }
          ]
        }
      },
      ao: 0,
      shapes: [
        {
          ty: "sr",
          sy: 1,
          d: 1,
          pt: { a: 0, k: 5 },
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
          c: { a: 0, k: [1, 1, 1, 1] },
          o: { a: 0, k: 100 },
          nm: "Fill"
        }
      ],
      ip: 0,
      op: 120,
      st: 0
    },
    // Sparkles around trophy
    ...[
      { x: 40, y: 50, delay: 50 },
      { x: 110, y: 60, delay: 55 },
      { x: 55, y: 35, delay: 60 },
      { x: 95, y: 40, delay: 65 },
      { x: 35, y: 75, delay: 70 },
      { x: 115, y: 85, delay: 75 },
    ].map((sparkle, i) => ({
      ddd: 0,
      ind: 10 + i,
      ty: 4,
      nm: `Sparkle${i}`,
      sr: 1,
      ks: {
        o: {
          a: 1,
          k: [
            { t: sparkle.delay, s: [0], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: sparkle.delay + 10, s: [100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: sparkle.delay + 25, s: [0] }
          ]
        },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [sparkle.x, sparkle.y, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { t: sparkle.delay, s: [0, 0, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: sparkle.delay + 10, s: [100, 100, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: sparkle.delay + 25, s: [0, 0, 100] }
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
          ir: { a: 0, k: 3 },
          is: { a: 0, k: 0 },
          or: { a: 0, k: 8 },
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

interface TrophyAnimationProps {
  size?: number;
  className?: string;
}

export default function TrophyAnimation({ 
  size = 120, 
  className = ''
}: TrophyAnimationProps) {
  return (
    <div className={className}>
      <Lottie
        animationData={trophyAnimation}
        loop={false}
        style={{ width: size, height: size }}
      />
    </div>
  );
}
