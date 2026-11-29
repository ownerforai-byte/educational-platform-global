'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import gsap from 'gsap';

interface Ripple {
  id: number;
  x: number;
  y: number;
}

export interface ButtonWithRippleProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'ghost' | 'destructive';
  size?: 'default' | 'sm' | 'icon' | 'icon-sm';
  children?: React.ReactNode;
}

const variantClasses = {
  default: 'bg-primary text-primary-foreground hover:brightness-110 shadow-sm',
  outline: 'border border-border bg-background hover:bg-muted/80 shadow-sm',
  ghost: 'hover:bg-muted/80 shadow-none',
  destructive: 'bg-destructive text-destructive-foreground hover:brightness-110 shadow-sm',
};

const sizeClasses = {
  default: 'h-12 px-4 py-3',
  sm: 'h-10 px-3 text-xs',
  icon: 'h-12 w-12',
  'icon-sm': 'h-10 w-10',
};

const ButtonWithRipple = React.forwardRef<HTMLButtonElement, ButtonWithRippleProps>(
  ({ 
    className, 
    variant = 'default', 
    size = 'default', 
    disabled,
    children,
    ...props 
  }, ref) => {
    const buttonRef = React.useRef<HTMLButtonElement>(null);
    const containerRef = React.useRef<HTMLDivElement>(null);
    const [ripples, setRipples] = React.useState<Ripple[]>([]);
    const rippleIdRef = React.useRef(0);
    const isReducedMotionRef = React.useRef(false);

    // Check for prefers-reduced-motion on mount
    React.useEffect(() => {
      if (typeof window === 'undefined') return;
      
      const mediaQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
      if (mediaQuery) {
        isReducedMotionRef.current = mediaQuery.matches;
        
        const handleChange = (e: MediaQueryListEvent) => {
          isReducedMotionRef.current = e.matches;
        };
        
        mediaQuery.addEventListener('change', handleChange);
        return () => mediaQuery.removeEventListener('change', handleChange);
      }
    }, []);

    // Handle ripple animation
    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (disabled || isReducedMotionRef.current) {
        props.onClick?.(e);
        return;
      }

      const button = buttonRef.current;
      const container = containerRef.current;
      
      if (!button || !container) {
        props.onClick?.(e);
        return;
      }

      // Get click coordinates relative to button
      const rect = button.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Create ripple
      const id = rippleIdRef.current++;
      setRipples((prev) => [...prev, { id, x, y }]);

      // Animate ripple
      const rippleEl = container.querySelector(`[data-ripple-id="${id}"]`) as HTMLDivElement;
      if (rippleEl) {
        gsap.fromTo(
          rippleEl,
          {
            scale: 0,
            opacity: 0.6,
          },
          {
            scale: 1,
            opacity: 0,
            duration: 0.3,
            ease: 'power2.out',
            onComplete: () => {
              setRipples((prev) => prev.filter((r) => r.id !== id));
            },
          }
        );
      }

      // Animate button press (scale down)
      gsap.to(button, {
        scale: 0.95,
        duration: 0.1,
        ease: 'power2.out',
        yoyo: true,
        repeat: 1,
      });

      props.onClick?.(e);
    };

    // Handle hover effect on desktop
    const handleMouseEnter = () => {
      if (disabled || isReducedMotionRef.current) return;
      
      const button = buttonRef.current;
      if (!button) return;

      gsap.to(button, {
        y: -3,
        boxShadow: '0 8px 16px rgba(0, 0, 0, 0.1)',
        duration: 0.1,
        ease: 'power2.out',
      });
    };

    const handleMouseLeave = () => {
      if (disabled || isReducedMotionRef.current) return;
      
      const button = buttonRef.current;
      if (!button) return;

      gsap.to(button, {
        y: 0,
        boxShadow: button.getAttribute('data-initial-shadow') || 'var(--tw-shadow, 0 0 #0000)',
        duration: 0.15,
        ease: 'power2.out',
      });
    };

    // Get the size for ripple radius calculation
    const getMaxRadius = () => {
      const button = buttonRef.current;
      if (!button) return 100;
      const rect = button.getBoundingClientRect();
      return Math.sqrt(rect.width * rect.width + rect.height * rect.height) / 2;
    };

    return (
      <div className="relative inline-block" ref={containerRef}>
        <button
          ref={(node) => {
            buttonRef.current = node;
            if (typeof ref === 'function') ref(node);
            else if (ref) ref.current = node;
          }}
          disabled={disabled}
          onClick={handleClick}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          className={cn(
            'relative inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-semibold',
            'transition-[color,background-color,border-color,opacity] duration-200 ease-out',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
            'disabled:pointer-events-none disabled:opacity-50',
            variantClasses[variant],
            sizeClasses[size],
            'overflow-hidden',
            className
          )}
          {...props}
        >
          {children}
        </button>

        {/* Ripples container */}
        <div className="absolute inset-0 pointer-events-none rounded-lg overflow-hidden">
          {ripples.map((ripple) => (
            <div
              key={ripple.id}
              data-ripple-id={ripple.id}
              className="absolute rounded-full bg-white/40"
              style={{
                left: ripple.x,
                top: ripple.y,
                width: 0,
                height: 0,
                transform: 'translate(-50%, -50%)',
                maxWidth: `${getMaxRadius() * 2}px`,
                maxHeight: `${getMaxRadius() * 2}px`,
              }}
            />
          ))}
        </div>
      </div>
    );
  }
);

ButtonWithRipple.displayName = 'ButtonWithRipple';

export { ButtonWithRipple };
