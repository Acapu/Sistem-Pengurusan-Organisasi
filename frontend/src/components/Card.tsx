import { HTMLAttributes, forwardRef } from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  variant?: 'default' | 'glass' | 'gradient';
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ interactive = false, variant = 'default', className, children, ...props }, ref) => {
    const baseStyles = 'rounded-2xl p-6 transition-all duration-300';

    const variants = {
      default: 'bg-white shadow-soft hover:shadow-medium',
      glass: 'glass border border-white/20 shadow-soft',
      gradient: 'gradient-primary text-white shadow-md',
    };

    const interactiveStyles = interactive
      ? 'cursor-pointer hover:-translate-y-1 active:translate-y-0'
      : '';

    const Component = interactive ? motion.div : 'div';
    const motionProps = interactive
      ? {
          whileHover: { y: -4 },
          whileTap: { y: 0 },
        }
      : {};

    return (
      <Component
        ref={ref}
        className={clsx(baseStyles, variants[variant], interactiveStyles, className)}
        {...motionProps}
        {...props}
      >
        {children}
      </Component>
    );
  }
);

Card.displayName = 'Card';
