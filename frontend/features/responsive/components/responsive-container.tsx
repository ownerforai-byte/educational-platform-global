'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export type LayoutVariant = 'single' | 'two' | 'three' | 'four';

interface ResponsiveContainerProps {
  children: React.ReactNode;
  layout?: LayoutVariant;
  className?: string;
  gap?: 'sm' | 'md' | 'lg';
}

/**
 * Responsive grid/layout component that adapts column count based on screen size
 * 
 * Layout variants:
 * - 'single': 1 column (all breakpoints)
 * - 'two': 1 col mobile, 2 col desktop (md+)
 * - 'three': 1 col mobile, 2 col tablet (md), 3 col desktop (lg+)
 * - 'four': 1 col mobile, 2 col tablet (md), 4 col desktop (lg+)
 * 
 * @example
 * ```tsx
 * <ResponsiveContainer layout="three" gap="md">
 *   <Card />
 *   <Card />
 *   <Card />
 * </ResponsiveContainer>
 * ```
 */
export function ResponsiveContainer({
  children,
  layout = 'three',
  className,
  gap = 'md',
}: ResponsiveContainerProps) {
  const layoutClasses = {
    single: 'grid-cols-1',
    two: 'grid-cols-1 md:grid-cols-2',
    three: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    four: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
  };

  const gapClasses = {
    sm: 'gap-3 md:gap-4',
    md: 'gap-4 md:gap-6',
    lg: 'gap-6 md:gap-8',
  };

  return (
    <div
      className={cn(
        'grid w-full',
        layoutClasses[layout],
        gapClasses[gap],
        className
      )}
    >
      {children}
    </div>
  );
}
