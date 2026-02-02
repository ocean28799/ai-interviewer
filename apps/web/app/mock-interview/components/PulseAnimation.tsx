'use client';

import Lottie from 'lottie-react';

// Pulsing notification bell animation
const pulseAnimation = {
  v: "5.7.4",
  fr: 30,
  ip: 0,
  op: 60,
  w: 100,
  h: 100,
  nm: "Pulse",
  ddd: 0,
  assets: [],
  layers: [
    // Outer pulse ring 1
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: "Ring1",
      sr: 1,
      ks: {
        o: {
          a: 1,
          k: [
            { t: 0, s: [60], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 60, s: [0] }
          ]
        },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [50, 50, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { t: 0, s: [50, 50, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 60, s: [150, 150, 100] }
          ]
        }
      },
      ao: 0,
      shapes: [
        {
          ty: "el",
          s: { a: 0, k: [40, 40] },
          p: { a: 0, k: [0, 0] },
          nm: "Ellipse"
        },
        {
          ty: "st",
          c: { a: 0, k: [0.4, 0.6, 1, 1] },
          o: { a: 0, k: 100 },
          w: { a: 0, k: 3 },
          nm: "Stroke"
        }
      ],
      ip: 0,
      op: 60,
      st: 0
    },
    // Outer pulse ring 2
    {
      ddd: 0,
      ind: 2,
      ty: 4,
      nm: "Ring2",
      sr: 1,
      ks: {
        o: {
          a: 1,
          k: [
            { t: 15, s: [60], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 60, s: [0] }
          ]
        },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [50, 50, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { t: 15, s: [50, 50, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 60, s: [130, 130, 100] }
          ]
        }
      },
      ao: 0,
      shapes: [
        {
          ty: "el",
          s: { a: 0, k: [40, 40] },
          p: { a: 0, k: [0, 0] },
          nm: "Ellipse"
        },
        {
          ty: "st",
          c: { a: 0, k: [0.6, 0.4, 1, 1] },
          o: { a: 0, k: 100 },
          w: { a: 0, k: 2 },
          nm: "Stroke"
        }
      ],
      ip: 0,
      op: 60,
      st: 0
    },
    // Center dot
    {
      ddd: 0,
      ind: 3,
      ty: 4,
      nm: "Center",
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [50, 50, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { t: 0, s: [100, 100, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 15, s: [120, 120, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 30, s: [100, 100, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 45, s: [110, 110, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 60, s: [100, 100, 100] }
          ]
        }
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
          c: { a: 0, k: [0.4, 0.6, 1, 1] },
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

interface PulseAnimationProps {
  size?: number;
  className?: string;
  color?: 'blue' | 'green' | 'purple' | 'red';
}

export default function PulseAnimation({ 
  size = 40, 
  className = '',
  color = 'blue'
}: PulseAnimationProps) {
  return (
    <div className={`${className}`}>
      <Lottie
        animationData={pulseAnimation}
        loop
        style={{ width: size, height: size }}
      />
    </div>
  );
}
