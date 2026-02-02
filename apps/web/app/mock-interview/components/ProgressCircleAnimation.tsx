'use client';

import Lottie from 'lottie-react';

// Animated progress circle with number
const progressAnimation = {
  v: "5.7.4",
  fr: 30,
  ip: 0,
  op: 90,
  w: 120,
  h: 120,
  nm: "Progress",
  ddd: 0,
  assets: [],
  layers: [
    // Background circle
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: "BgCircle",
      sr: 1,
      ks: {
        o: { a: 0, k: 30 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [60, 60, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] }
      },
      ao: 0,
      shapes: [
        {
          ty: "el",
          s: { a: 0, k: [90, 90] },
          p: { a: 0, k: [0, 0] },
          nm: "Ellipse"
        },
        {
          ty: "st",
          c: { a: 0, k: [0.85, 0.85, 0.9, 1] },
          o: { a: 0, k: 100 },
          w: { a: 0, k: 8 },
          lc: 2,
          nm: "Stroke"
        }
      ],
      ip: 0,
      op: 90,
      st: 0
    },
    // Progress arc - animated
    {
      ddd: 0,
      ind: 2,
      ty: 4,
      nm: "ProgressArc",
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: -90 },
        p: { a: 0, k: [60, 60, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] }
      },
      ao: 0,
      shapes: [
        {
          ty: "el",
          s: { a: 0, k: [90, 90] },
          p: { a: 0, k: [0, 0] },
          nm: "Ellipse"
        },
        {
          ty: "st",
          c: { a: 0, k: [0.3, 0.6, 1, 1] },
          o: { a: 0, k: 100 },
          w: { a: 0, k: 8 },
          lc: 2,
          nm: "Stroke"
        },
        {
          ty: "tm",
          s: { a: 0, k: 0 },
          e: {
            a: 1,
            k: [
              { t: 0, s: [0], i: { x: [0.25], y: [1] }, o: { x: [0.5], y: [0] } },
              { t: 60, s: [75] }
            ]
          },
          o: { a: 0, k: 0 },
          m: 1,
          nm: "Trim"
        }
      ],
      ip: 0,
      op: 90,
      st: 0
    },
    // Glow effect
    {
      ddd: 0,
      ind: 3,
      ty: 4,
      nm: "Glow",
      sr: 1,
      ks: {
        o: {
          a: 1,
          k: [
            { t: 0, s: [0], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 60, s: [40], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 75, s: [60], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 90, s: [40] }
          ]
        },
        r: { a: 0, k: -90 },
        p: { a: 0, k: [60, 60, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] }
      },
      ao: 0,
      shapes: [
        {
          ty: "el",
          s: { a: 0, k: [90, 90] },
          p: { a: 0, k: [0, 0] },
          nm: "Ellipse"
        },
        {
          ty: "st",
          c: { a: 0, k: [0.3, 0.6, 1, 1] },
          o: { a: 0, k: 100 },
          w: { a: 0, k: 16 },
          lc: 2,
          nm: "Stroke"
        },
        {
          ty: "tm",
          s: { a: 0, k: 0 },
          e: {
            a: 1,
            k: [
              { t: 0, s: [0], i: { x: [0.25], y: [1] }, o: { x: [0.5], y: [0] } },
              { t: 60, s: [75] }
            ]
          },
          o: { a: 0, k: 0 },
          m: 1,
          nm: "Trim"
        }
      ],
      ip: 0,
      op: 90,
      st: 0
    }
  ]
};

interface ProgressCircleAnimationProps {
  size?: number;
  value?: number;
  className?: string;
  showValue?: boolean;
  label?: string;
}

export default function ProgressCircleAnimation({ 
  size = 100, 
  value = 75,
  className = '',
  showValue = true,
  label
}: ProgressCircleAnimationProps) {
  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      <Lottie
        animationData={progressAnimation}
        loop={false}
        style={{ width: size, height: size }}
      />
      {showValue && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-slate-800">{value}%</span>
          {label && <span className="text-xs text-slate-500">{label}</span>}
        </div>
      )}
    </div>
  );
}
