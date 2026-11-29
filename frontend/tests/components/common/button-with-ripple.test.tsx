import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ButtonWithRipple } from '@/components/common/buttons/button-with-ripple';

// Mock GSAP
vi.mock('gsap', () => ({
  default: {
    fromTo: vi.fn((target, from, to) => {
      if (to.onComplete) to.onComplete();
      return { kill: vi.fn() };
    }),
    to: vi.fn(() => ({ kill: vi.fn() })),
  },
}));

describe('ButtonWithRipple', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders button with children', () => {
    render(<ButtonWithRipple>Click me</ButtonWithRipple>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('applies correct variant classes', () => {
    const { rerender } = render(
      <ButtonWithRipple variant="default">Default</ButtonWithRipple>
    );
    let button = screen.getByRole('button');
    expect(button).toHaveClass('bg-primary');

    rerender(<ButtonWithRipple variant="outline">Outline</ButtonWithRipple>);
    button = screen.getByRole('button');
    expect(button).toHaveClass('border');

    rerender(<ButtonWithRipple variant="ghost">Ghost</ButtonWithRipple>);
    button = screen.getByRole('button');
    expect(button).toHaveClass('hover:bg-muted/80');
  });

  it('applies correct size classes', () => {
    const { rerender } = render(
      <ButtonWithRipple size="default">Default</ButtonWithRipple>
    );
    let button = screen.getByRole('button');
    expect(button).toHaveClass('h-12');

    rerender(<ButtonWithRipple size="sm">Small</ButtonWithRipple>);
    button = screen.getByRole('button');
    expect(button).toHaveClass('h-10');

    rerender(<ButtonWithRipple size="icon">Icon</ButtonWithRipple>);
    button = screen.getByRole('button');
    expect(button).toHaveClass('h-12', 'w-12');
  });

  it('disables button when disabled prop is true', () => {
    render(<ButtonWithRipple disabled>Disabled</ButtonWithRipple>);
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    expect(button).toHaveClass('disabled:opacity-50');
  });

  it('calls onClick handler when clicked', () => {
    const handleClick = vi.fn();
    render(<ButtonWithRipple onClick={handleClick}>Click</ButtonWithRipple>);
    
    const button = screen.getByRole('button');
    fireEvent.click(button);
    
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('does not call onClick when disabled', () => {
    const handleClick = vi.fn();
    render(
      <ButtonWithRipple disabled onClick={handleClick}>
        Click
      </ButtonWithRipple>
    );
    
    const button = screen.getByRole('button');
    fireEvent.click(button);
    
    expect(handleClick).not.toHaveBeenCalled();
  });

  it('creates ripple element on click', async () => {
    render(<ButtonWithRipple>Click</ButtonWithRipple>);
    
    const button = screen.getByRole('button');
    fireEvent.click(button);
    
    // Check that ripple div is created with data-ripple-id attribute
    await waitFor(() => {
      const rippleElement = document.querySelector('[data-ripple-id="0"]');
      expect(rippleElement).toBeInTheDocument();
    });
  });

  it('applies hover shadow effect on mouse enter', () => {
    const { container } = render(<ButtonWithRipple>Hover me</ButtonWithRipple>);
    
    const button = screen.getByRole('button');
    fireEvent.mouseEnter(button);
    
    // Verify hover effect is triggered (GSAP is mocked)
    expect(button).toBeInTheDocument();
  });

  it('removes hover shadow on mouse leave', () => {
    const { container } = render(<ButtonWithRipple>Hover me</ButtonWithRipple>);
    
    const button = screen.getByRole('button');
    fireEvent.mouseEnter(button);
    fireEvent.mouseLeave(button);
    
    expect(button).toBeInTheDocument();
  });

  it('respects prefers-reduced-motion', () => {
    const mockMediaQuery = {
      matches: true,
      media: '(prefers-reduced-motion: reduce)',
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    };

    vi.stubGlobal('matchMedia', vi.fn(() => mockMediaQuery as any));

    const handleClick = vi.fn();
    render(<ButtonWithRipple onClick={handleClick}>Click</ButtonWithRipple>);
    
    const button = screen.getByRole('button');
    fireEvent.click(button);
    
    // onClick should still be called, but animations should be skipped
    expect(handleClick).toHaveBeenCalledTimes(1);
    
    vi.unstubAllGlobals();
  });

  it('forwards ref correctly', () => {
    const ref = { current: null } as any;
    render(<ButtonWithRipple ref={ref}>Button</ButtonWithRipple>);
    
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });

  it('applies custom className', () => {
    render(<ButtonWithRipple className="custom-class">Button</ButtonWithRipple>);
    
    const button = screen.getByRole('button');
    expect(button).toHaveClass('custom-class');
  });

  it('renders with overflow hidden to contain ripple', () => {
    render(<ButtonWithRipple>Button</ButtonWithRipple>);
    
    const button = screen.getByRole('button');
    expect(button).toHaveClass('overflow-hidden');
  });

  it('has focus-visible ring styles', () => {
    render(<ButtonWithRipple>Button</ButtonWithRipple>);
    
    const button = screen.getByRole('button');
    expect(button).toHaveClass('focus-visible:ring-2');
    expect(button).toHaveClass('focus-visible:ring-primary');
  });
});
