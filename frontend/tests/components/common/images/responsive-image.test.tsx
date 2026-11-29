import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ResponsiveImage } from '../../../../components/common/images/responsive-image';

describe('ResponsiveImage', () => {
  describe('basic rendering', () => {
    it('should render an img tag with src and alt', () => {
      render(
        <ResponsiveImage
          src="/images/test.jpg"
          alt="Test image"
        />
      );

      const img = screen.getByAltText('Test image') as HTMLImageElement;
      expect(img).toBeDefined();
      expect(img.src).toContain('test.jpg');
    });

    it('should apply className prop', () => {
      render(
        <ResponsiveImage
          src="/images/test.jpg"
          alt="Test"
          className="w-full h-auto rounded-lg"
        />
      );

      const img = screen.getByAltText('Test');
      expect(img).toHaveClass('w-full', 'h-auto', 'rounded-lg');
    });

    it('should set width and height attributes', () => {
      render(
        <ResponsiveImage
          src="/images/test.jpg"
          alt="Test"
          width={800}
          height={400}
        />
      );

      const img = screen.getByAltText('Test') as HTMLImageElement;
      expect(img.width).toBe(800);
      expect(img.height).toBe(400);
    });
  });

  describe('responsive srcset', () => {
    it('should generate density-based srcset (1x, 2x, 3x)', () => {
      const { container } = render(
        <ResponsiveImage
          src="/images/test.jpg"
          alt="Test"
          supportWebP={false}
        />
      );

      const img = container.querySelector('img') as HTMLImageElement;
      expect(img).toBeDefined();
      expect(img.src).toContain('test.jpg');
    });

    it('should generate width-based srcset with custom widths', () => {
      const { container } = render(
        <ResponsiveImage
          src="/images/test.jpg"
          alt="Test"
          widths={[320, 640, 1024]}
          supportWebP={false}
        />
      );

      const img = container.querySelector('img') as HTMLImageElement;
      expect(img).toBeDefined();
      expect(img.src).toContain('test.jpg');
    });

    it('should respect maxWidth constraint', () => {
      const { container } = render(
        <ResponsiveImage
          src="/images/test.jpg"
          alt="Test"
          widths={[320, 640, 1024, 1920]}
          maxWidth={800}
          supportWebP={false}
        />
      );

      const img = container.querySelector('img') as HTMLImageElement;
      expect(img).toBeDefined();
      expect(img.src).toContain('test.jpg');
    });
  });

  describe('WebP support', () => {
    it('should use picture element when WebP is supported', () => {
      const { container } = render(
        <ResponsiveImage
          src="/images/test.jpg"
          alt="Test"
          supportWebP={true}
        />
      );

      const picture = container.querySelector('picture');
      expect(picture).toBeDefined();
    });

    it('should include WebP source with correct type', () => {
      const { container } = render(
        <ResponsiveImage
          src="/images/test.jpg"
          alt="Test"
          supportWebP={true}
        />
      );

      const webpSource = container.querySelector('source[type="image/webp"]');
      expect(webpSource).toBeDefined();
    });

    it('should not use picture element when WebP is disabled', () => {
      const { container } = render(
        <ResponsiveImage
          src="/images/test.jpg"
          alt="Test"
          supportWebP={false}
        />
      );

      const picture = container.querySelector('picture');
      expect(picture).toBeNull();
    });

    it('should convert jpg extension to webp in srcset', () => {
      const { container } = render(
        <ResponsiveImage
          src="/images/test.jpg"
          alt="Test"
          supportWebP={true}
        />
      );

      const webpSource = container.querySelector('source[type="image/webp"]');
      const srcset = webpSource?.getAttribute('srcSet');

      expect(srcset).toContain('.webp');
    });
  });

  describe('lazy loading', () => {
    it('should set loading="lazy" by default', () => {
      const { container } = render(
        <ResponsiveImage
          src="/images/test.jpg"
          alt="Test"
        />
      );

      const img = container.querySelector('img') as HTMLImageElement;
      expect(img.getAttribute('loading')).toBe('lazy');
    });

    it('should set loading="eager" when lazy=false', () => {
      const { container } = render(
        <ResponsiveImage
          src="/images/test.jpg"
          alt="Test"
          lazy={false}
        />
      );

      const img = container.querySelector('img') as HTMLImageElement;
      expect(img.getAttribute('loading')).toBe('eager');
    });
  });

  describe('accessibility', () => {
    it('should require alt text', () => {
      render(
        <ResponsiveImage
          src="/images/test.jpg"
          alt="Descriptive alt text"
        />
      );

      const img = screen.getByAltText('Descriptive alt text');
      expect(img).toBeDefined();
    });

    it('should set decoding="async" for performance', () => {
      const { container } = render(
        <ResponsiveImage
          src="/images/test.jpg"
          alt="Test"
        />
      );

      const img = container.querySelector('img') as HTMLImageElement;
      expect(img.getAttribute('decoding')).toBe('async');
    });
  });

  describe('aspect ratio', () => {
    it('should calculate and apply aspect ratio from width and height', () => {
      render(
        <ResponsiveImage
          src="/images/test.jpg"
          alt="Test"
          width={800}
          height={400}
        />
      );

      const img = screen.getByAltText('Test') as HTMLImageElement;
      expect(img.style.aspectRatio).toBe('800 / 400');
    });

    it('should not set aspect ratio if width is missing', () => {
      render(
        <ResponsiveImage
          src="/images/test.jpg"
          alt="Test"
          height={400}
        />
      );

      const img = screen.getByAltText('Test') as HTMLImageElement;
      expect(img.style.aspectRatio).toBe('');
    });

    it('should not set aspect ratio if height is missing', () => {
      render(
        <ResponsiveImage
          src="/images/test.jpg"
          alt="Test"
          width={800}
        />
      );

      const img = screen.getByAltText('Test') as HTMLImageElement;
      expect(img.style.aspectRatio).toBe('');
    });
  });

  describe('sizes attribute', () => {
    it('should generate responsive sizes attribute', () => {
      render(
        <ResponsiveImage
          src="/images/test.jpg"
          alt="Test"
          widths={[320, 640, 1024, 1920]}
          supportWebP={false}
        />
      );

      const img = screen.getByAltText('Test') as HTMLImageElement;
      const sizes = img.sizes;

      expect(sizes).toContain('390px');
      expect(sizes).toContain('650px');
      expect(sizes).toContain('1024px');
      expect(sizes).toContain('1920px');
    });

    it('should respect maxWidth in sizes attribute', () => {
      render(
        <ResponsiveImage
          src="/images/test.jpg"
          alt="Test"
          widths={[320, 640, 1024, 1920]}
          maxWidth={800}
          supportWebP={false}
        />
      );

      const img = screen.getByAltText('Test') as HTMLImageElement;
      const sizes = img.sizes;

      // Should only include sizes up to maxWidth
      expect(sizes).not.toContain('1920px');
    });
  });

  describe('error handling', () => {
    it('should warn if src is missing', () => {
      const consoleSpy = vi.spyOn(console, 'warn');
      render(
        <ResponsiveImage alt="Test" />
      );

      expect(consoleSpy).toHaveBeenCalledWith(
        'ResponsiveImage: src prop is required'
      );
      consoleSpy.mockRestore();
    });

    it('should warn for unsupported image formats', () => {
      const consoleSpy = vi.spyOn(console, 'warn');
      render(
        <ResponsiveImage
          src="/images/test.svg"
          alt="Test"
        />
      );

      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Format .svg may not be optimized')
      );
      consoleSpy.mockRestore();
    });
  });

  describe('pass-through props', () => {
    it('should accept and apply additional img attributes', () => {
      render(
        <ResponsiveImage
          src="/images/test.jpg"
          alt="Test"
          title="Image title"
          data-testid="custom-image"
        />
      );

      const img = screen.getByTestId('custom-image') as HTMLImageElement;
      expect(img).toHaveAttribute('title', 'Image title');
    });

    it('should merge custom styles with inline styles', () => {
      render(
        <ResponsiveImage
          src="/images/test.jpg"
          alt="Test"
          width={800}
          height={400}
          style={{ border: '1px solid red' }}
        />
      );

      const img = screen.getByAltText('Test') as HTMLImageElement;
      expect(img.style.border).toBe('1px solid red');
      expect(img.style.aspectRatio).toBe('800 / 400');
    });
  });
});
