'use client';

import Lottie from 'lottie-react';

// AI Speaking animation - voice wave
const speakingAnimation = {
  v: "5.7.4",
  fr: 60,
  ip: 0,
  op: 60,
  w: 100,
  h: 100,
  nm: "Speaking",
  ddd: 0,
  assets: [],
  layers: [
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: "Bar 1",
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [20, 50, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { t: 0, s: [100, 40, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 15, s: [100, 100, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 30, s: [100, 60, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 45, s: [100, 80, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 60, s: [100, 40, 100] }
          ]
        }
      },
      ao: 0,
      shapes: [
        {
          ty: "rc",
          d: 1,
          s: { a: 0, k: [8, 40] },
          p: { a: 0, k: [0, 0] },
          r: { a: 0, k: 4 },
          nm: "Rectangle"
        },
        {
          ty: "fl",
          c: { a: 0, k: [0.235, 0.478, 0.945, 1] },
          o: { a: 0, k: 100 },
          nm: "Fill"
        }
      ],
      ip: 0,
      op: 60,
      st: 0
    },
    {
      ddd: 0,
      ind: 2,
      ty: 4,
      nm: "Bar 2",
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [35, 50, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { t: 0, s: [100, 80, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 15, s: [100, 50, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 30, s: [100, 100, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 45, s: [100, 40, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 60, s: [100, 80, 100] }
          ]
        }
      },
      ao: 0,
      shapes: [
        {
          ty: "rc",
          d: 1,
          s: { a: 0, k: [8, 40] },
          p: { a: 0, k: [0, 0] },
          r: { a: 0, k: 4 },
          nm: "Rectangle"
        },
        {
          ty: "fl",
          c: { a: 0, k: [0.314, 0.529, 0.957, 1] },
          o: { a: 0, k: 100 },
          nm: "Fill"
        }
      ],
      ip: 0,
      op: 60,
      st: 0
    },
    {
      ddd: 0,
      ind: 3,
      ty: 4,
      nm: "Bar 3",
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [50, 50, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { t: 0, s: [100, 60, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 15, s: [100, 100, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 30, s: [100, 40, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 45, s: [100, 90, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 60, s: [100, 60, 100] }
          ]
        }
      },
      ao: 0,
      shapes: [
        {
          ty: "rc",
          d: 1,
          s: { a: 0, k: [8, 40] },
          p: { a: 0, k: [0, 0] },
          r: { a: 0, k: 4 },
          nm: "Rectangle"
        },
        {
          ty: "fl",
          c: { a: 0, k: [0.392, 0.569, 0.965, 1] },
          o: { a: 0, k: 100 },
          nm: "Fill"
        }
      ],
      ip: 0,
      op: 60,
      st: 0
    },
    {
      ddd: 0,
      ind: 4,
      ty: 4,
      nm: "Bar 4",
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [65, 50, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { t: 0, s: [100, 100, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 15, s: [100, 60, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 30, s: [100, 80, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 45, s: [100, 50, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 60, s: [100, 100, 100] }
          ]
        }
      },
      ao: 0,
      shapes: [
        {
          ty: "rc",
          d: 1,
          s: { a: 0, k: [8, 40] },
          p: { a: 0, k: [0, 0] },
          r: { a: 0, k: 4 },
          nm: "Rectangle"
        },
        {
          ty: "fl",
          c: { a: 0, k: [0.471, 0.608, 0.969, 1] },
          o: { a: 0, k: 100 },
          nm: "Fill"
        }
      ],
      ip: 0,
      op: 60,
      st: 0
    },
    {
      ddd: 0,
      ind: 5,
      ty: 4,
      nm: "Bar 5",
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [80, 50, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { t: 0, s: [100, 50, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 15, s: [100, 80, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 30, s: [100, 100, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 45, s: [100, 60, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 60, s: [100, 50, 100] }
          ]
        }
      },
      ao: 0,
      shapes: [
        {
          ty: "rc",
          d: 1,
          s: { a: 0, k: [8, 40] },
          p: { a: 0, k: [0, 0] },
          r: { a: 0, k: 4 },
          nm: "Rectangle"
        },
        {
          ty: "fl",
          c: { a: 0, k: [0.549, 0.647, 0.973, 1] },
          o: { a: 0, k: 100 },
          nm: "Fill"
        }
      ],
      ip: 0,
      op: 60,
      st: 0
    }
  ]
};

interface AISpeakingAnimationProps {
  size?: number;
  className?: string;
}

export default function AISpeakingAnimation({ size = 60, className = '' }: AISpeakingAnimationProps) {
  return (
    <Lottie
      animationData={speakingAnimation}
      loop
      style={{ width: size, height: size }}
      className={className}
    />
  );
}
