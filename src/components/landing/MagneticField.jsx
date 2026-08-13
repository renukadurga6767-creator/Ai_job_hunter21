import React, { useEffect, useRef, useState } from 'react';

// Floating particle that repels from cursor (antigravity)
function AntiGravityParticle({ x, y, size, color, speed, mousePos }) {
  const [pos, setPos] = useState({ x, y });
  const originRef = useRef({ x, y });
  const posRef = useRef({ x, y });
  const animRef = useRef(null);

  useEffect(() => {
    const animate = () => {
      const origin = originRef.current;
      const current = posRef.current;
      const mouse = mousePos.current;

      const dx = current.x - mouse.x;
      const dy = current.y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const repelRadius = 140;
      const repelStrength = 120;

      let targetX = origin.x;
      let targetY = origin.y;

      // Float oscillation
      const time = Date.now() * 0.001 * speed;
      targetX += Math.sin(time + x) * 12;
      targetY += Math.cos(time * 0.8 + y) * 10;

      if (dist < repelRadius && dist > 0) {
        const force = ((repelRadius - dist) / repelRadius) * repelStrength;
        targetX += (dx / dist) * force;
        targetY += (dy / dist) * force;
      }

      // Smooth lerp
      posRef.current = {
        x: current.x + (targetX - current.x) * 0.08,
        y: current.y + (targetY - current.y) * 0.08,
      };

      setPos({ ...posRef.current });
      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, []);

  return (
    <div
      className="absolute rounded-full pointer-events-none"
      style={{
        left: pos.x,
        top: pos.y,
        width: size,
        height: size,
        background: color,
        transform: 'translate(-50%, -50%)',
        filter: 'blur(0.5px)',
        willChange: 'transform',
      }}
    />
  );
}

const PARTICLES = [
  { x: '8%', y: '18%', size: 6, color: 'rgba(124,108,248,0.7)', speed: 0.6 },
  { x: '20%', y: '55%', size: 4, color: 'rgba(62,207,142,0.6)', speed: 0.9 },
  { x: '35%', y: '12%', size: 8, color: 'rgba(92,164,255,0.5)', speed: 0.5 },
  { x: '50%', y: '70%', size: 5, color: 'rgba(245,200,66,0.6)', speed: 0.7 },
  { x: '62%', y: '25%', size: 7, color: 'rgba(192,132,252,0.6)', speed: 0.8 },
  { x: '75%', y: '60%', size: 4, color: 'rgba(124,108,248,0.5)', speed: 1.0 },
  { x: '85%', y: '15%', size: 6, color: 'rgba(62,207,142,0.5)', speed: 0.55 },
  { x: '90%', y: '45%', size: 5, color: 'rgba(255,91,91,0.4)', speed: 0.75 },
  { x: '15%', y: '82%', size: 9, color: 'rgba(92,164,255,0.35)', speed: 0.4 },
  { x: '45%', y: '42%', size: 3, color: 'rgba(245,200,66,0.7)', speed: 1.1 },
  { x: '70%', y: '85%', size: 7, color: 'rgba(192,132,252,0.45)', speed: 0.65 },
  { x: '55%', y: '88%', size: 4, color: 'rgba(124,108,248,0.6)', speed: 0.85 },
];

export default function MagneticField({ containerRef }) {
  const mousePos = useRef({ x: -9999, y: -9999 });
  const [bounds, setBounds] = useState({ w: 0, h: 0 });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = containerRef?.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      setBounds({ w: rect.width, h: rect.height });
      setReady(true);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  useEffect(() => {
    const el = containerRef?.current;
    if (!el) return;

    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      mousePos.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    const onLeave = () => { mousePos.current = { x: -9999, y: -9999 }; };

    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
    return () => {
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  if (!ready || bounds.w === 0) return null;

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {PARTICLES.map((p, i) => (
        <AntiGravityParticle
          key={i}
          x={parseFloat(p.x) * bounds.w / 100}
          y={parseFloat(p.y) * bounds.h / 100}
          size={p.size}
          color={p.color}
          speed={p.speed}
          mousePos={mousePos}
        />
      ))}
    </div>
  );
}