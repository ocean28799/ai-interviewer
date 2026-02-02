'use client';

import Lottie from 'lottie-react';

// Loading animation data (inline to avoid additional network requests)
const loadingAnimation = {
  v: "5.7.4",
  fr: 60,
  ip: 0,
  op: 120,
  w: 200,
  h: 200,
  nm: "Loading",
  ddd: 0,
  assets: [],
  layers: [
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: "Circle 1",
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: {
          a: 1,
          k: [
            { t: 0, s: [100, 130, 0], i: { x: 0.5, y: 1 }, o: { x: 0.5, y: 0 } },
            { t: 30, s: [100, 70, 0], i: { x: 0.5, y: 1 }, o: { x: 0.5, y: 0 } },
            { t: 60, s: [100, 130, 0], i: { x: 0.5, y: 1 }, o: { x: 0.5, y: 0 } },
            { t: 90, s: [100, 70, 0], i: { x: 0.5, y: 1 }, o: { x: 0.5, y: 0 } },
            { t: 120, s: [100, 130, 0] }
          ]
        },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] }
      },
      ao: 0,
      shapes: [
        {
          ty: "el",
          s: { a: 0, k: [20, 20] },
          p: { a: 0, k: [0, 0] },
          nm: "Ellipse"
        },
        {
          ty: "fl",
          c: { a: 0, k: [0.235, 0.478, 0.945, 1] },
          o: { a: 0, k: 100 },
          nm: "Fill"
        }
      ],
      ip: 0,
      op: 120,
      st: 0
    },
    {
      ddd: 0,
      ind: 2,
      ty: 4,
      nm: "Circle 2",
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: {
          a: 1,
          k: [
            { t: 10, s: [65, 130, 0], i: { x: 0.5, y: 1 }, o: { x: 0.5, y: 0 } },
            { t: 40, s: [65, 70, 0], i: { x: 0.5, y: 1 }, o: { x: 0.5, y: 0 } },
            { t: 70, s: [65, 130, 0], i: { x: 0.5, y: 1 }, o: { x: 0.5, y: 0 } },
            { t: 100, s: [65, 70, 0], i: { x: 0.5, y: 1 }, o: { x: 0.5, y: 0 } },
            { t: 120, s: [65, 100, 0] }
          ]
        },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] }
      },
      ao: 0,
      shapes: [
        {
          ty: "el",
          s: { a: 0, k: [20, 20] },
          p: { a: 0, k: [0, 0] },
          nm: "Ellipse"
        },
        {
          ty: "fl",
          c: { a: 0, k: [0.392, 0.545, 0.969, 1] },
          o: { a: 0, k: 100 },
          nm: "Fill"
        }
      ],
      ip: 0,
      op: 120,
      st: 0
    },
    {
      ddd: 0,
      ind: 3,
      ty: 4,
      nm: "Circle 3",
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: {
          a: 1,
          k: [
            { t: 20, s: [135, 130, 0], i: { x: 0.5, y: 1 }, o: { x: 0.5, y: 0 } },
            { t: 50, s: [135, 70, 0], i: { x: 0.5, y: 1 }, o: { x: 0.5, y: 0 } },
            { t: 80, s: [135, 130, 0], i: { x: 0.5, y: 1 }, o: { x: 0.5, y: 0 } },
            { t: 110, s: [135, 70, 0], i: { x: 0.5, y: 1 }, o: { x: 0.5, y: 0 } },
            { t: 120, s: [135, 100, 0] }
          ]
        },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] }
      },
      ao: 0,
      shapes: [
        {
          ty: "el",
          s: { a: 0, k: [20, 20] },
          p: { a: 0, k: [0, 0] },
          nm: "Ellipse"
        },
        {
          ty: "fl",
          c: { a: 0, k: [0.549, 0.647, 0.976, 1] },
          o: { a: 0, k: 100 },
          nm: "Fill"
        }
      ],
      ip: 0,
      op: 120,
      st: 0
    }
  ]
};

interface LottieLoaderProps {
  size?: number;
  message?: string;
  className?: string;
}

export default function LottieLoader({ size = 120, message, className = '' }: LottieLoaderProps) {
  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <Lottie
        animationData={loadingAnimation}
        loop
        style={{ width: size, height: size }}
      />
      {message && (
        <p className="mt-2 text-sm text-gray-500 animate-pulse">{message}</p>
      )}
    </div>
  );
}
