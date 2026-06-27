import { motion } from 'framer-motion';
import clsx from 'clsx';

interface ProgressBarProps {
  value: number;
  max: number;
  showPercentage?: boolean;
  showLabel?: boolean;
  label?: string;
  variant?: 'default' | 'gradient';
  className?: string;
}

export const ProgressBar = ({
  value,
  max,
  showPercentage = true,
  showLabel = false,
  label,
  variant = 'default',
  className,
}: ProgressBarProps) => {
  const percentage = Math.min((value / max) * 100, 100);

  const variants = {
    default: 'bg-primary-500',
    gradient: 'gradient-primary',
  };

  return (
    <div className={clsx('w-full', className)}>
      {(showLabel || label) && (
        <div className="flex justify-between items-center mb-2">
          {label && <span className="text-sm font-medium text-neutral-700">{label}</span>}
          {showPercentage && (
            <span className="text-sm font-semibold text-primary-600">
              {percentage.toFixed(0)}%
            </span>
          )}
        </div>
      )}
      <div
        className="h-3 bg-neutral-200 rounded-full overflow-hidden"
        role="progressbar"
        aria-valuenow={Math.round(percentage)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? `${Math.round(percentage)}%`}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className={clsx('h-full rounded-full', variants[variant])}
        />
      </div>
    </div>
  );
};
