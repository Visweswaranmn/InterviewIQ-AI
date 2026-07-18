import { motion, useReducedMotion, type Variants } from 'motion/react';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** Stagger delay in seconds, useful when revealing a list of siblings. */
  delay?: number;
  /** Translate distance before settling; set 0 for a pure fade. */
  y?: number;
  as?: 'div' | 'section' | 'li' | 'span';
}

/**
 * Fades and lifts its children into view the first time they scroll onscreen.
 * Honors `prefers-reduced-motion` by rendering the content statically.
 */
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
