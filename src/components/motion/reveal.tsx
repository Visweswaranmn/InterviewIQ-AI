import { motion, useReducedMotion, type Variants } from 'motion/react';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number; // seconds; handy for staggering a row of siblings
  y?: number; // travel distance before it settles; 0 = pure fade
  as?: 'div' | 'section' | 'li' | 'span';
}

// Fades + lifts its children in the first time they scroll into view. Under
// prefers-reduced-motion it just renders them, no animation.
export function Reveal({
  children,
  className,
  delay = 0,
  y = 16,
  as = 'div',
}: RevealProps) {
  const reduceMotion = useReducedMotion();
  const MotionTag = motion[as];

  const variants: Variants = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : y },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] },
    },
  };

  return (
    <MotionTag
      className={className}
      variants={variants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-80px' }}
    >
      {children}
    </MotionTag>
  );
}
