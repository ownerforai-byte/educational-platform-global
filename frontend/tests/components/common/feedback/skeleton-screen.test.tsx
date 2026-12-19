import React from 'react';
import { render, screen } from '@testing-library/react';
import { SkeletonScreen, SkeletonLoader } from '@/components/common/feedback/skeleton-screen';

describe('SkeletonScreen', () => {
  it('renders a skeleton with default rect shape', () => {
    render(<SkeletonScreen />);
    const skeleton = screen.getByRole('status');
    expect(skeleton).toBeInTheDocument();
    expect(skeleton).toHaveAttribute('aria-busy', 'true');
  });

  it('renders with correct aria attributes', () => {
    const ariaLabel = 'Loading user data';
    render(<SkeletonScreen ariaLabel={ariaLabel} />);
    const skeleton = screen.getByRole('status');
    expect(skeleton).toHaveAttribute('aria-label', ariaLabel);
    expect(skeleton).toHaveAttribute('aria-busy', 'true');
  });

  it('applies shimmer animation class', () => {
    render(<SkeletonScreen />);
    const skeleton = screen.getByRole('status');
    expect(skeleton).toHaveClass('animate-skeleton-shimmer');
  });

  it('renders circle shape correctly', () => {
    const { container } = render(
      <SkeletonScreen shape="circle" width="40px" height="40px" />
    );
    const skeleton = container.querySelector('[role="status"]');
    const style = window.getComputedStyle(skeleton!);
    expect(skeleton).toHaveStyle('border-radius: 50%');
  });

  it('renders line shape correctly', () => {
    render(<SkeletonScreen shape="line" />);
    const skeleton = screen.getByRole('status');
    expect(skeleton).toHaveClass('animate-skeleton-shimmer');
  });

  it('renders with custom dimensions', () => {
    const { container } = render(
      <SkeletonScreen width="200px" height="100px" />
    );
    const skeleton = container.querySelector('[role="status"]');
    expect(skeleton).toHaveStyle('width: 200px');
    expect(skeleton).toHaveStyle('height: 100px');
  });

  it('applies custom className', () => {
    render(<SkeletonScreen className="custom-class" />);
    const skeleton = screen.getByRole('status');
    expect(skeleton).toHaveClass('custom-class');
    expect(skeleton).toHaveClass('animate-skeleton-shimmer');
  });

  it('renders with custom border radius', () => {
    const { container } = render(
      <SkeletonScreen borderRadius="8px" />
    );
    const skeleton = container.querySelector('[role="status"]');
    expect(skeleton).toHaveStyle('border-radius: 8px');
  });

  it('defaults to rect shape when shape is not specified', () => {
    render(<SkeletonScreen width="100%" height="20px" />);
    const skeleton = screen.getByRole('status');
    expect(skeleton).toBeInTheDocument();
  });
});

describe('SkeletonLoader', () => {
  it('renders correct number of skeleton items', () => {
    render(<SkeletonLoader count={5} />);
    const skeletons = screen.getAllByRole('status');
    expect(skeletons).toHaveLength(5);
  });

  it('renders with default count of 3', () => {
    render(<SkeletonLoader />);
    const skeletons = screen.getAllByRole('status');
    expect(skeletons).toHaveLength(3);
  });

  it('applies staggered animation to each item', () => {
    const { container } = render(<SkeletonLoader count={3} />);
    const items = container.querySelectorAll('[class*="animate-skeleton-shimmer-staggered"]');
    expect(items).toHaveLength(3);
  });

  it('applies correct animation delay to each item', () => {
    const { container } = render(<SkeletonLoader count={3} />);
    const items = container.querySelectorAll('[class*="animate-skeleton-shimmer-staggered"]');
    
    items.forEach((item, index) => {
      const style = item.getAttribute('style');
      const expectedDelay = `${index * 100}ms`;
      expect(style).toContain(`animation-delay: ${expectedDelay}`);
    });
  });

  it('renders in vertical layout by default', () => {
    const { container } = render(<SkeletonLoader />);
    const loader = container.firstChild as HTMLElement;
    expect(loader).toHaveStyle('display: flex');
    expect(loader).toHaveStyle('flex-direction: column');
  });

  it('renders in grid layout when specified', () => {
    const { container } = render(<SkeletonLoader layout="grid" gridCols={2} />);
    const loader = container.firstChild as HTMLElement;
    expect(loader).toHaveStyle('display: grid');
    expect(loader).toHaveStyle('grid-template-columns: repeat(2, 1fr)');
  });

  it('applies custom gap between items', () => {
    const { container } = render(<SkeletonLoader gap="2rem" />);
    const loader = container.firstChild as HTMLElement;
    expect(loader.style.gap).toBe('2rem');
  });

  it('applies custom className to container', () => {
    const { container } = render(<SkeletonLoader className="custom-loader" />);
    const loader = container.firstChild as HTMLElement;
    expect(loader).toHaveClass('custom-loader');
  });

  it('renders with custom shape', () => {
    render(<SkeletonLoader count={2} shape="circle" />);
    const skeletons = screen.getAllByRole('status');
    expect(skeletons).toHaveLength(2);
  });

  it('renders with custom dimensions', () => {
    const { container } = render(
      <SkeletonLoader count={2} width="150px" height="50px" />
    );
    const skeletons = container.querySelectorAll('[role="status"]');
    skeletons.forEach(skeleton => {
      expect(skeleton).toHaveStyle('width: 150px');
      expect(skeleton).toHaveStyle('height: 50px');
    });
  });

  it('has accessibility attributes on container', () => {
    const { container } = render(<SkeletonLoader />);
    const loader = container.firstChild as HTMLElement;
    expect(loader).toHaveAttribute('aria-busy', 'true');
    expect(loader).toHaveAttribute('aria-label', 'Loading content');
  });

  it('supports custom aria label', () => {
    const ariaLabel = 'Loading products list';
    const { container } = render(<SkeletonLoader ariaLabel={ariaLabel} />);
    const loader = container.firstChild as HTMLElement;
    expect(loader).toHaveAttribute('aria-label', ariaLabel);
  });

  it('generates unique aria labels for each item', () => {
    const { container } = render(<SkeletonLoader count={3} ariaLabel="Item" />);
    const skeletons = container.querySelectorAll('[role="status"]');
    skeletons.forEach((skeleton, index) => {
      expect(skeleton).toHaveAttribute('aria-label', `Item - item ${index + 1}`);
    });
  });
});
