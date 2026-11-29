import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { ResponsiveContainer, type LayoutVariant } from '@/features/responsive/components/responsive-container';

describe('ResponsiveContainer', () => {
  describe('Component Rendering', () => {
    it('should render children correctly', () => {
      const { getByText } = render(
        <ResponsiveContainer>
          <div>Child 1</div>
          <div>Child 2</div>
        </ResponsiveContainer>
      );

      expect(getByText('Child 1')).toBeInTheDocument();
      expect(getByText('Child 2')).toBeInTheDocument();
    });

    it('should render as a grid container', () => {
      const { container } = render(
        <ResponsiveContainer>
          <div>Content</div>
        </ResponsiveContainer>
      );

      const grid = container.firstChild;
      expect(grid).toHaveClass('grid', 'w-full');
    });

    it('should accept custom className prop', () => {
      const { container } = render(
        <ResponsiveContainer className="custom-class">
          <div>Content</div>
        </ResponsiveContainer>
      );

      const grid = container.firstChild;
      expect(grid).toHaveClass('custom-class');
    });
  });

  describe('Layout Variants', () => {
    it('should apply single column layout', () => {
      const { container } = render(
        <ResponsiveContainer layout="single">
          <div>Content</div>
        </ResponsiveContainer>
      );

      const grid = container.firstChild;
      expect(grid).toHaveClass('grid-cols-1');
      expect(grid?.className).not.toMatch(/md:grid-cols|lg:grid-cols/);
    });

    it('should apply two column layout (1 col mobile, 2 col desktop)', () => {
      const { container } = render(
        <ResponsiveContainer layout="two">
          <div>Content</div>
        </ResponsiveContainer>
      );

      const grid = container.firstChild;
      expect(grid).toHaveClass('grid-cols-1', 'md:grid-cols-2');
      expect(grid?.className).not.toMatch(/lg:grid-cols/);
    });

    it('should apply three column layout (1 col mobile, 2 col tablet, 3 col desktop)', () => {
      const { container } = render(
        <ResponsiveContainer layout="three">
          <div>Content</div>
        </ResponsiveContainer>
      );

      const grid = container.firstChild;
      expect(grid).toHaveClass('grid-cols-1', 'md:grid-cols-2', 'lg:grid-cols-3');
    });

    it('should apply four column layout (1 col mobile, 2 col tablet, 4 col desktop)', () => {
      const { container } = render(
        <ResponsiveContainer layout="four">
          <div>Content</div>
        </ResponsiveContainer>
      );

      const grid = container.firstChild;
      expect(grid).toHaveClass('grid-cols-1', 'md:grid-cols-2', 'lg:grid-cols-4');
    });

    it('should use three layout as default', () => {
      const { container } = render(
        <ResponsiveContainer>
          <div>Content</div>
        </ResponsiveContainer>
      );

      const grid = container.firstChild;
      expect(grid).toHaveClass('grid-cols-1', 'md:grid-cols-2', 'lg:grid-cols-3');
    });
  });

  describe('Gap Variants', () => {
    it('should apply small gap spacing', () => {
      const { container } = render(
        <ResponsiveContainer gap="sm">
          <div>Content</div>
        </ResponsiveContainer>
      );

      const grid = container.firstChild;
      expect(grid).toHaveClass('gap-3', 'md:gap-4');
    });

    it('should apply medium gap spacing', () => {
      const { container } = render(
        <ResponsiveContainer gap="md">
          <div>Content</div>
        </ResponsiveContainer>
      );

      const grid = container.firstChild;
      expect(grid).toHaveClass('gap-4', 'md:gap-6');
    });

    it('should apply large gap spacing', () => {
      const { container } = render(
        <ResponsiveContainer gap="lg">
          <div>Content</div>
        </ResponsiveContainer>
      );

      const grid = container.firstChild;
      expect(grid).toHaveClass('gap-6', 'md:gap-8');
    });

    it('should use medium gap as default', () => {
      const { container } = render(
        <ResponsiveContainer>
          <div>Content</div>
        </ResponsiveContainer>
      );

      const grid = container.firstChild;
      expect(grid).toHaveClass('gap-4', 'md:gap-6');
    });
  });

  describe('Combined Props', () => {
    it('should combine layout and gap props correctly', () => {
      const { container } = render(
        <ResponsiveContainer layout="four" gap="lg">
          <div>Content</div>
        </ResponsiveContainer>
      );

      const grid = container.firstChild;
      expect(grid).toHaveClass(
        'grid-cols-1',
        'md:grid-cols-2',
        'lg:grid-cols-4',
        'gap-6',
        'md:gap-8'
      );
    });

    it('should merge custom className with layout and gap classes', () => {
      const { container } = render(
        <ResponsiveContainer layout="two" gap="sm" className="p-4">
          <div>Content</div>
        </ResponsiveContainer>
      );

      const grid = container.firstChild;
      expect(grid).toHaveClass(
        'grid',
        'w-full',
        'grid-cols-1',
        'md:grid-cols-2',
        'gap-3',
        'md:gap-4',
        'p-4'
      );
    });
  });

  describe('Multiple Children', () => {
    it('should render multiple children in grid', () => {
      const { container } = render(
        <ResponsiveContainer layout="three">
          <div>Item 1</div>
          <div>Item 2</div>
          <div>Item 3</div>
          <div>Item 4</div>
          <div>Item 5</div>
          <div>Item 6</div>
        </ResponsiveContainer>
      );

      const grid = container.firstChild;
      expect(grid?.children.length).toBe(6);
    });

    it('should handle different child types', () => {
      const { container } = render(
        <ResponsiveContainer>
          <div>Div Child</div>
          <section>Section Child</section>
          <article>Article Child</article>
        </ResponsiveContainer>
      );

      const grid = container.firstChild;
      expect(grid?.children.length).toBe(3);
      expect(grid?.querySelector('div')).toBeInTheDocument();
      expect(grid?.querySelector('section')).toBeInTheDocument();
      expect(grid?.querySelector('article')).toBeInTheDocument();
    });
  });

  describe('Responsive Behavior', () => {
    it('should have correct responsive classes for two layout', () => {
      const { container } = render(
        <ResponsiveContainer layout="two">
          <div>Content</div>
        </ResponsiveContainer>
      );

      const className = (container.firstChild as HTMLElement).className;
      
      // Verify mobile-first approach (1 col base, 2 col at md breakpoint)
      expect(className).toContain('grid-cols-1');
      expect(className).toContain('md:grid-cols-2');
    });

    it('should have correct responsive classes for three layout', () => {
      const { container } = render(
        <ResponsiveContainer layout="three">
          <div>Content</div>
        </ResponsiveContainer>
      );

      const className = (container.firstChild as HTMLElement).className;
      
      // Verify mobile-first: 1 col at xs, 2 col at md, 3 col at lg
      expect(className).toContain('grid-cols-1');
      expect(className).toContain('md:grid-cols-2');
      expect(className).toContain('lg:grid-cols-3');
    });

    it('should have correct responsive classes for four layout', () => {
      const { container } = render(
        <ResponsiveContainer layout="four">
          <div>Content</div>
        </ResponsiveContainer>
      );

      const className = (container.firstChild as HTMLElement).className;
      
      // Verify mobile-first: 1 col at xs, 2 col at md, 4 col at lg
      expect(className).toContain('grid-cols-1');
      expect(className).toContain('md:grid-cols-2');
      expect(className).toContain('lg:grid-cols-4');
    });

    it('should have responsive gap classes', () => {
      const { container } = render(
        <ResponsiveContainer gap="md">
          <div>Content</div>
        </ResponsiveContainer>
      );

      const className = (container.firstChild as HTMLElement).className;
      
      // Mobile gap-4, desktop gap-6
      expect(className).toContain('gap-4');
      expect(className).toContain('md:gap-6');
    });
  });

  describe('Type Safety', () => {
    it('should accept valid layout variants', () => {
      const layouts: LayoutVariant[] = ['single', 'two', 'three', 'four'];
      
      layouts.forEach((layout) => {
        const { container } = render(
          <ResponsiveContainer layout={layout}>
            <div>Content</div>
          </ResponsiveContainer>
        );
        expect(container.firstChild).toBeInTheDocument();
      });
    });
  });
});
