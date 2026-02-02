'use client';

import Lottie from 'lottie-react';

// Animated chart/analytics visualization
const chartAnimation = {
  v: "5.7.4",
  fr: 30,
  ip: 0,
  op: 120,
  w: 200,
  h: 200,
  nm: "Chart",
  ddd: 0,
  assets: [],
  layers: [
    // Bar 1
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: "Bar1",
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [50, 140, 0] },
        a: { a: 0, k: [0, 50, 0] },
        s: {
          a: 1,
          k: [
            { t: 0, s: [100, 0, 100], i: { x: [0.25], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 30, s: [100, 100, 100] }
          ]
        }
      },
      ao: 0,
      shapes: [
        {
          ty: "rc",
          d: 1,
          s: { a: 0, k: [25, 60] },
          p: { a: 0, k: [0, 20] },
          r: { a: 0, k: 6 },
          nm: "Rectangle"
        },
        {
          ty: "fl",
          c: { a: 0, k: [0.4, 0.6, 1, 1] },
          o: { a: 0, k: 100 },
          nm: "Fill"
        }
      ],
      ip: 0,
      op: 120,
      st: 0
    },
    // Bar 2
    {
      ddd: 0,
      ind: 2,
      ty: 4,
      nm: "Bar2",
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [85, 140, 0] },
        a: { a: 0, k: [0, 50, 0] },
        s: {
          a: 1,
          k: [
            { t: 10, s: [100, 0, 100], i: { x: [0.25], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 40, s: [100, 100, 100] }
          ]
        }
      },
      ao: 0,
      shapes: [
        {
          ty: "rc",
          d: 1,
          s: { a: 0, k: [25, 90] },
          p: { a: 0, k: [0, 5] },
          r: { a: 0, k: 6 },
          nm: "Rectangle"
        },
        {
          ty: "fl",
          c: { a: 0, k: [0.3, 0.85, 0.6, 1] },
          o: { a: 0, k: 100 },
          nm: "Fill"
        }
      ],
      ip: 0,
      op: 120,
      st: 0
    },
    // Bar 3
    {
      ddd: 0,
      ind: 3,
      ty: 4,
      nm: "Bar3",
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [120, 140, 0] },
        a: { a: 0, k: [0, 50, 0] },
        s: {
          a: 1,
          k: [
            { t: 20, s: [100, 0, 100], i: { x: [0.25], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 50, s: [100, 100, 100] }
          ]
        }
      },
      ao: 0,
      shapes: [
        {
          ty: "rc",
          d: 1,
          s: { a: 0, k: [25, 50] },
          p: { a: 0, k: [0, 25] },
          r: { a: 0, k: 6 },
          nm: "Rectangle"
        },
        {
          ty: "fl",
          c: { a: 0, k: [0.95, 0.6, 0.3, 1] },
          o: { a: 0, k: 100 },
          nm: "Fill"
        }
      ],
      ip: 0,
      op: 120,
      st: 0
    },
    // Bar 4
    {
      ddd: 0,
      ind: 4,
      ty: 4,
      nm: "Bar4",
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [155, 140, 0] },
        a: { a: 0, k: [0, 50, 0] },
        s: {
          a: 1,
          k: [
            { t: 30, s: [100, 0, 100], i: { x: [0.25], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 60, s: [100, 100, 100] }
          ]
        }
      },
      ao: 0,
      shapes: [
        {
          ty: "rc",
          d: 1,
          s: { a: 0, k: [25, 75] },
          p: { a: 0, k: [0, 12] },
          r: { a: 0, k: 6 },
          nm: "Rectangle"
        },
        {
          ty: "fl",
          c: { a: 0, k: [0.85, 0.4, 0.85, 1] },
          o: { a: 0, k: 100 },
          nm: "Fill"
        }
      ],
      ip: 0,
      op: 120,
      st: 0
    },
    // Trend line
    {
      ddd: 0,
      ind: 5,
      ty: 4,
      nm: "TrendLine",
      sr: 1,
      ks: {
        o: {
          a: 1,
          k: [
            { t: 60, s: [0], i: { x: [0.25], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 90, s: [100] }
          ]
        },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [0, 0, 0] },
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
              c: false,
              v: [[35, 115], [55, 105], [90, 65], [125, 100], [160, 75]],
              i: [[0, 0], [-5, 0], [-10, 10], [-10, -10], [-10, 5]],
              o: [[5, -5], [10, -15], [10, -10], [10, 5], [0, 0]]
            }
          },
          nm: "Path"
        },
        {
          ty: "st",
          c: { a: 0, k: [0.2, 0.4, 0.9, 1] },
          o: { a: 0, k: 100 },
          w: { a: 0, k: 3 },
          lc: 2,
          lj: 2,
          nm: "Stroke"
        }
      ],
      ip: 0,
      op: 120,
      st: 0
    }
  ]
};

interface ChartAnimationProps {
  size?: number;
  className?: string;
}

export default function ChartAnimation({ size = 150, className = '' }: ChartAnimationProps) {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <Lottie
        animationData={chartAnimation}
        loop
        style={{ width: size, height: size }}
      />
    </div>
  );
}
