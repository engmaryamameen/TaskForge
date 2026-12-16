'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

interface DashboardRevealProps {
  children: ReactNode;
  className?: string;
  direction?: 'left' | 'right' | 'up';
  delay?: number;
}

export function DashboardReveal({ children, className = '', direction = 'up', delay = 0 }: DashboardRevealProps) {
  const element = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' },
    );
    if (element.current) observer.observe(element.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={element}
      className={`dashboard-reveal dashboard-reveal--${direction} ${visible ? 'dashboard-reveal--visible' : ''} ${className}`}
      style={{ transitionDelay: visible ? `${delay}ms` : '0ms' }}
    >
      {children}
    </div>
  );
}
