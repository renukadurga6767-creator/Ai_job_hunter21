import React from 'react';
import { motion } from 'framer-motion';

// Animated SVG radial gauge. score: 0-100
export default function RadialGauge({ score = 0, label = 'ATS SCORE' }) {
  const size = 220;
  const stroke = 14;
  const r = (size - stroke) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;
  // Use 270deg arc (3/4 circle) for a "speedometer" feel
  const arcFraction = 0.75;
  const dash = circumference * arcFraction;
  const offset = dash * (1 - score / 100);

  const color =
    score >= 70 ? '#3ecf8e' :
    score >= 50 ? '#f5c842' :
    score >= 30 ? '#ff7b4f' :
    '#ff5c5c';

  const grade =
    score >= 80 ? 'EXCELLENT' :
    score >= 70 ? 'GOOD MATCH' :
    score >= 50 ? 'AVERAGE' :
    score >= 30 ? 'WEAK' :
    'POOR';

  // Rotate the arc group so the gap is at the bottom
  const rotate = 135; // start angle

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="overflow-visible">
        <defs>
          <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={color} stopOpacity="0.4" />
            <stop offset="100%" stopColor={color} stopOpacity="1" />
          </linearGradient>
          <filter id="gaugeGlow">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Track */}
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={stroke}
          strokeDasharray={`${dash} ${circumference - dash}`}
          strokeDashoffset={0}
          strokeLinecap="round"
          transform={`rotate(${rotate} ${cx} ${cy})`}
        />

        {/* Progress */}
        <motion.circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke="url(#gaugeGrad)"
          strokeWidth={stroke}
          strokeDasharray={`${dash} ${circumference - dash}`}
          strokeLinecap="round"
          filter="url(#gaugeGlow)"
          transform={`rotate(${rotate} ${cx} ${cy})`}
          initial={{ strokeDashoffset: dash }}
          animate={{ strokeDashoffset: offset }}
          transition={{ type: 'spring', stiffness: 80, damping: 18 }}
        />

        {/* Tick marks */}
        {Array.from({ length: 11 }).map((_, i) => {
          const t = i / 10;
          const angle = (rotate + 270 * t) * (Math.PI / 180);
          const inner = r - stroke / 2 - 4;
          const outer = r + stroke / 2 + 2;
          const x1 = cx + Math.cos(angle) * inner;
          const y1 = cy + Math.sin(angle) * inner;
          const x2 = cx + Math.cos(angle) * outer;
          const y2 = cy + Math.sin(angle) * outer;
          return (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
              stroke="rgba(255,255,255,0.15)" strokeWidth={1.5} />
          );
        })}
      </svg>

      {/* Center readout */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          key={score}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          className="font-heading text-5xl font-bold leading-none"
          style={{ color }}
        >
          {score}
        </motion.span>
        <span className="text-[9px] font-mono tracking-[0.2em] text-muted-foreground mt-1">/ 100</span>
        <span className="text-[10px] font-bold tracking-[0.15em] mt-2" style={{ color }}>
          {grade}
        </span>
        <span className="text-[8px] font-mono tracking-[0.25em] text-muted-foreground/60 mt-0.5">{label}</span>
      </div>
    </div>
  );
}