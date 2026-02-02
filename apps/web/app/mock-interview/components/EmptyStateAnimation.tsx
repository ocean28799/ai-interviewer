'use client';

import Lottie from 'lottie-react';

// Empty state animation - floating document/file
const emptyAnimation = {
  v: "5.7.4",
  fr: 30,
  ip: 0,
  op: 90,
  w: 200,
  h: 200,
  nm: "Empty",
  ddd: 0,
  assets: [],
  layers: [
    // Floating document
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: "Document",
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: {
          a: 1,
          k: [
            { t: 0, s: [-3], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 45, s: [3], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 90, s: [-3] }
          ]
        },
        p: {
          a: 1,
          k: [
            { t: 0, s: [100, 110, 0], i: { x: 0.5, y: 1 }, o: { x: 0.5, y: 0 } },
            { t: 45, s: [100, 90, 0], i: { x: 0.5, y: 1 }, o: { x: 0.5, y: 0 } },
            { t: 90, s: [100, 110, 0] }
          ]
        },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] }
      },
      ao: 0,
      shapes: [
        // Paper
        {
          ty: "rc",
          d: 1,
          s: { a: 0, k: [60, 80] },
          p: { a: 0, k: [0, 0] },
          r: { a: 0, k: 8 },
          nm: "Paper"
        },
        {
          ty: "fl",
          c: { a: 0, k: [0.95, 0.95, 0.97, 1] },
          o: { a: 0, k: 100 },
          nm: "Fill"
        },
        {
          ty: "st",
          c: { a: 0, k: [0.85, 0.85, 0.88, 1] },
          o: { a: 0, k: 100 },
          w: { a: 0, k: 2 },
          nm: "Stroke"
        }
      ],
      ip: 0,
      op: 90,
      st: 0
    },
    // Lines on paper
    {
      ddd: 0,
      ind: 2,
      ty: 4,
      nm: "Lines",
      sr: 1,
      parent: 1,
      ks: {
        o: { a: 0, k: 50 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [0, 0, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] }
      },
      ao: 0,
      shapes: [
        {
          ty: "rc",
          d: 1,
          s: { a: 0, k: [40, 4] },
          p: { a: 0, k: [0, -20] },
          r: { a: 0, k: 2 },
          nm: "Line1"
        },
        {
          ty: "rc",
          d: 1,
          s: { a: 0, k: [35, 4] },
          p: { a: 0, k: [-2, -8] },
          r: { a: 0, k: 2 },
          nm: "Line2"
        },
        {
          ty: "rc",
          d: 1,
          s: { a: 0, k: [42, 4] },
          p: { a: 0, k: [1, 4] },
          r: { a: 0, k: 2 },
          nm: "Line3"
        },
        {
          ty: "rc",
          d: 1,
          s: { a: 0, k: [30, 4] },
          p: { a: 0, k: [-5, 16] },
          r: { a: 0, k: 2 },
          nm: "Line4"
        },
        {
          ty: "fl",
          c: { a: 0, k: [0.75, 0.78, 0.82, 1] },
          o: { a: 0, k: 100 },
          nm: "Fill"
        }
      ],
      ip: 0,
      op: 90,
      st: 0
    },
    // Shadow
    {
      ddd: 0,
      ind: 3,
      ty: 4,
      nm: "Shadow",
      sr: 1,
      ks: {
        o: {
          a: 1,
          k: [
            { t: 0, s: [20], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 45, s: [30], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 90, s: [20] }
          ]
        },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [100, 165, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { t: 0, s: [100, 100, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 45, s: [80, 80, 100], i: { x: [0.5], y: [1] }, o: { x: [0.5], y: [0] } },
            { t: 90, s: [100, 100, 100] }
          ]
        }
      },
      ao: 0,
      shapes: [
        {
          ty: "el",
          s: { a: 0, k: [70, 15] },
          p: { a: 0, k: [0, 0] },
          nm: "Ellipse"
        },
        {
          ty: "fl",
          c: { a: 0, k: [0.85, 0.85, 0.88, 1] },
          o: { a: 0, k: 100 },
          nm: "Fill"
        }
      ],
      ip: 0,
      op: 90,
      st: 0
    }
  ]
};

interface EmptyStateAnimationProps {
  size?: number;
  className?: string;
  message?: string;
  actionText?: string;
  onAction?: () => void;
}

export default function EmptyStateAnimation({ 
  size = 150, 
  className = '',
  message = 'Nothing here yet',
  actionText,
  onAction
}: EmptyStateAnimationProps) {
  return (
    <div className={`flex flex-col items-center justify-center p-8 ${className}`}>
      <Lottie
        animationData={emptyAnimation}
        loop
        style={{ width: size, height: size }}
      />
      <p className="mt-4 text-slate-500 text-center">{message}</p>
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          {actionText}
        </button>
      )}
    </div>
  );
}
