'use client';

import React, { CSSProperties } from 'react';

export interface ProgressBarProps {
  /**
   * Progress value from 0 to 100
   */
  progress: number;
  /**
   * Color of the progress bar
   * Can be a Tailwind color name or a custom CSS color
   */
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'destructive' | 'accent';
  /**
   * Whether to show the percentage label
   */
  showLabel?: boolean;
  /**
   * Height of the progress bar (CSS value)
   */
  height?: string | number;
  /**
   * Border radius of the progress bar (CSS value)
   */
  borderRadius?: string | number;
  /**
   * Animation duration in milliseconds
   */
  transitionDuration?: number;
  /**
   * Additional CSS classes
   */
  className?: string;
  /**
   * Label text to display (overrides percentage if provided)
   */
  label?: string;
  /**
   * Label position: 'inside' (overlays the bar) or 'outside' (below the bar)
   */
  labelPosition?: 'inside' | 'outside';
  /**
   * Aria label for accessibility
   */
  ariaLabel?: string;
}

const colorMap: Record<string, string> = {
  primary: 'bg-primary',
  secondary: 'bg-secondary',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  destructive: 'bg-destructive',
  accent: 'bg-accent',
};

const colorBgMap: Record<string, string> = {
  primary: 'bg-primary/10',
  secondary: 'bg-secondary/10',
  success: 'bg-emerald-100 dark:bg-emerald-950',
  warning: 'bg-amber-100 dark:bg-amber-950',
  destructive: 'bg-destructive/10',
  accent: 'bg-accent/10',
};

/**
 * Smooth progress bar component with animation
 * Uses ease-in-out transition for smooth width changes
 */
export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  color = 'primary',
  showLabel = false,
  height = '0.5rem',
  borderRadius = '0.25rem',
  transitionDuration = 500,
  className = '',
  label,
  labelPosition = 'inside',
  ariaLabel = 'Progress indicator',
}) => {
  // Clamp progress between 0 and 100
  const clampedProgress = Math.max(0, Math.min(100, progress));
  const displayLabel = label !== undefined ? label : `${Math.round(clampedProgress)}%`;

  const containerStyle: CSSProperties = {
    borderRadius,
  };

  const fillStyle: CSSProperties = {
    width: `${clampedProgress}%`,
    height,
    borderRadius,
    transition: `width ${transitionDuration}ms cubic-bezier(0.4, 0, 0.2, 1)`,
  };

  const labelStyle: CSSProperties = {
    position: 'absolute',
    top: labelPosition === 'inside' ? '50%' : 'calc(100% + 0.5rem)',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    whiteSpace: 'nowrap',
    fontSize: '0.875rem',
    fontWeight: '500',
  };

  return (
    <div className={className}>
      <div
        className={`relative overflow-hidden ${colorBgMap[color]}`}
        style={containerStyle}
        role="progressbar"
        aria-valuenow={clampedProgress}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={ariaLabel}
      >
        <div className={colorMap[color]} style={fillStyle} />
        
        {showLabel && labelPosition === 'inside' && (
          <div
            style={labelStyle}
            className="pointer-events-none text-foreground/70 dark:text-foreground/60"
          >
            {displayLabel}
          </div>
        )}
      </div>

      {showLabel && labelPosition === 'outside' && (
        <div className="mt-2 text-sm font-medium text-foreground/70 dark:text-foreground/60 flex justify-between">
          <span>{ariaLabel}</span>
          <span>{displayLabel}</span>
        </div>
      )}
    </div>
  );
};

export interface ProgressBarWithSegmentsProps extends Omit<ProgressBarProps, 'progress'> {
  /**
   * Array of segment values (must sum to or be less than 100)
   */
  segments: Array<{
    value: number;
    color?: 'primary' | 'secondary' | 'success' | 'warning' | 'destructive' | 'accent';
    label?: string;
  }>;
}

/**
 * Segmented progress bar showing multiple progress states
 * Each segment can have its own color
 */
export const ProgressBarSegmented: React.FC<ProgressBarWithSegmentsProps> = ({
  segments,
  showLabel = false,
  height = '0.5rem',
  borderRadius = '0.25rem',
  transitionDuration = 500,
  className = '',
  labelPosition = 'outside',
  ariaLabel = 'Progress indicator',
}) => {
  const totalProgress = segments.reduce((sum, seg) => sum + seg.value, 0);
  const clampedTotal = Math.max(0, Math.min(100, totalProgress));

  const containerStyle: CSSProperties = {
    borderRadius,
  };

  const segmentStyle = (index: number): CSSProperties => ({
    flex: `${segments[index].value}`,
    height,
    borderRadius: index === 0 ? `${borderRadius} 0 0 ${borderRadius}` : 
                 index === segments.length - 1 ? `0 ${borderRadius} ${borderRadius} 0` : '0',
    transition: `flex ${transitionDuration}ms cubic-bezier(0.4, 0, 0.2, 1)`,
  });

  return (
    <div className={className}>
      <div
        className="flex overflow-hidden bg-muted/30"
        style={containerStyle}
        role="progressbar"
        aria-valuenow={clampedTotal}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={ariaLabel}
      >
        {segments.map((segment, index) => (
          <div
            key={index}
            className={colorMap[segment.color || 'primary']}
            style={segmentStyle(index)}
            title={segment.label || `${segment.value}%`}
          />
        ))}
      </div>

      {showLabel && labelPosition === 'outside' && (
        <div className="mt-2 text-sm font-medium text-foreground/70 dark:text-foreground/60 flex justify-between">
          <span>{ariaLabel}</span>
          <span>{`${Math.round(clampedTotal)}%`}</span>
        </div>
      )}
    </div>
  );
};
