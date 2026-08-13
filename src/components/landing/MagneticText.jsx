import React, { useRef, useEffect, useState } from 'react';

/**
 * MagneticText — wraps children in a div that subtly repels away from cursor
 */
export default function MagneticText({ children, className = '', strength = 18 }) {
  const ref = useRef(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const targetRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });
  const animRef = useRef(null);
  const hovering = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const radius = Math.max(rect.width, rect.height) * 1.2;

      if (dist < radius) {
        hovering.current = true;
        const force = (1 - dist / radius) * strength;
        targetRef.current = {
          x: -(dx / dist) * force,
          y: -(dy / dist) * force,
        };
      } else {
        hovering.current = false;
        targetRef.current = { x: 0, y: 0 };
      }
    };

    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, [strength]);

  useEffect(() => {
    const loop = () => {
      currentRef.current = {
        x: currentRef.current.x + (targetRef.current.x - currentRef.current.x) * 0.1,
        y: currentRef.current.y + (targetRef.current.y - currentRef.current.y) * 0.1,
      };
      setOffset({ ...currentRef.current });
      animRef.current = requestAnimationFrame(loop);
    };
    animRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animRef.current);
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        transform: `translate(${offset.x}px, ${offset.y}px)`,
        transition: 'filter 0.2s',
        willChange: 'transform',
      }}
    >
      {children}
    </div>
  );
}