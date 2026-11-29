'use client';

import React, { CSSProperties } from 'react';

type SkeletonShape = 'line' | 'circle' | 'rect';

export interface SkeletonScreenProps {
  /**
   * Shape of the skeleton: 'line', 'circle', or 'rect'
   */
  shape?: SkeletonShape;
  /**
   * Width of the skeleton (CSS value)
   */
  width?: string | number;
  /**
   * Height of the skeleton (CSS value)
   */
  height?: string | number;
  /**
   * Border radius for rounded corners (CSS value)
   */
  borderRadius?: string | number;
  /**
   * Additional CSS classes
   */
  className?: string;
  /**
   * Aria label for accessibility
   */
  ariaLabel?: string;
}

/**
 * Individual skeleton screen component with shimmer animation
 * Smooth 2-second animation cycle
 */
export const SkeletonScreen: React.FC<SkeletonScreenProps> = ({
  shape = 'rect',
  width = '100%',
  height = '1rem',
  borderRadius = '0.375rem',
  className = '',
  ariaLabel = 'Loading content',
}) => {
  // Determine shape-specific styles
  let shapeStyles: CSSProperties = {};

  switch (shape) {
    case 'circle':
      shapeStyles = {
        borderRadius: '50%',
        width: width || height,
        height: height || width,
        aspectRatio: '1',
      };
      break;
    case 'line':
      shapeStyles = {
        borderRadius: '0.25rem',
        height: '0.75rem',
        width,
      };
      break;
    case 'rect':
    default:
      shapeStyles = {
        borderRadius,
        width,
        height,
      };
  }

  return (
    <div
      className={`animate-skeleton-shimmer bg-gradient-to-r from-muted via-muted-foreground/20 to-muted ${className}`}
      style={shapeStyles}
      role="status"
      aria-busy="true"
      aria-label={ariaLabel}
    />
  );
};

export interface SkeletonLoaderProps {
  /**
   * Number of skeleton items to display
   */
  count?: number;
  /**
   * Shape of skeletons: 'line', 'circle', or 'rect'
   */
  shape?: SkeletonShape;
  /**
   * Width of each skeleton (CSS value)
   */
  width?: string | number;
  /**
   * Height of each skeleton (CSS value)
   */
  height?: string | number;
  /**
   * Gap between skeleton items (CSS value)
   */
  gap?: string | number;
  /**
   * Container layout: 'vertical', 'horizontal', or 'grid'
   */
  layout?: 'vertical' | 'horizontal' | 'grid';
  /**
   * Grid columns (only for grid layout)
   */
  gridCols?: number;
  /**
   * Additional CSS classes
   */
  className?: string;
  /**
   * Aria label for accessibility
   */
  ariaLabel?: string;
}

/**
 * Compound skeleton loader component with staggered animation
 * Each skeleton starts 100ms after the previous one
 */
export const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  count = 3,
  shape = 'rect',
  width = '100%',
  height = '1rem',
  gap = '1rem',
  layout = 'vertical',
  gridCols = 3,
  className = '',
  ariaLabel = 'Loading content',
}) => {
  const containerStyle: CSSProperties = {
    display: layout === 'grid' ? 'grid' : 'flex',
    flexDirection: layout === 'vertical' ? 'column' : undefined,
    gridTemplateColumns: layout === 'grid' ? `repeat(${gridCols}, 1fr)` : undefined,
    gap: gap,
  };

  return (
    <div
      className={className}
      style={containerStyle}
      role="status"
      aria-busy="true"
      aria-label={ariaLabel}
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          style={{
            animationDelay: `${index * 100}ms`,
          }}
          className="animate-skeleton-shimmer-staggered"
        >
          <SkeletonScreen
            shape={shape}
            width={width}
            height={height}
            ariaLabel={`${ariaLabel} - item ${index + 1}`}
          />
        </div>
      ))}
    </div>
  );
};

