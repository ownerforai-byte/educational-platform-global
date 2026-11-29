'use client';

import { CSSProperties, forwardRef, ImgHTMLAttributes } from 'react';

interface ResponsiveImageProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet'> {
  /** Original image source (jpg, png, etc.) */
  src: string;
  /** Alt text for accessibility */
  alt: string;
  /** Natural image width in pixels */
  width?: number;
  /** Natural image height in pixels */
  height?: number;
  /** Additional CSS classes */
  className?: string;
  /** Whether to generate WebP format with fallback */
  supportWebP?: boolean;
  /** Responsive image widths to generate srcset */
  widths?: number[];
  /** Max width for responsive images */
  maxWidth?: number;
  /** Enable lazy loading */
  lazy?: boolean;
}

/**
 * ResponsiveImage Component
 *
 * Generates responsive images with:
 * - WebP format support with JPEG/PNG fallback
 * - Responsive srcset (1x, 2x, 3x pixel densities)
 * - Multiple responsive widths (320, 640, 1024, 1920)
 * - Lazy loading for performance
 *
 * Usage:
 * ```tsx
 * <ResponsiveImage
 *   src="/images/feature.jpg"
 *   alt="Feature description"
 *   width={800}
 *   height={400}
 *   className="w-full h-auto"
 * />
 * ```
 *
 * Supports responsive images using picture element with WebP and
 * image srcset for optimal performance on all devices.
 */
const ResponsiveImage = forwardRef<
  HTMLImageElement,
  ResponsiveImageProps
>(
  (
    {
      src,
      alt,
      width,
      height,
      className = '',
      supportWebP = true,
      widths = [320, 640, 1024, 1920],
      maxWidth = 1920,
      lazy = true,
      style,
      ...rest
    },
    ref
  ) => {
    // Ensure src is provided
    if (!src) {
      console.warn('ResponsiveImage: src prop is required');
      return null;
    }

    // Extract file extension and base path
    const fileExtension = src.substring(src.lastIndexOf('.') + 1).toLowerCase();
    const basePath = src.substring(0, src.lastIndexOf('.'));

    // Validate supported formats
    const supportedFormats = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
    if (!supportedFormats.includes(fileExtension)) {
      console.warn(`ResponsiveImage: Format .${fileExtension} may not be optimized`);
    }

    // Generate srcset for different pixel densities (1x, 2x, 3x)
    const densities = [1, 2, 3];
    const densitySrcSet = densities
      .map((density) => {
        // For 2x and 3x, we reference larger image files
        // In production, these would be generated/served by an image CDN
        // For now, we reference the original which browsers will downscale if needed
        const densityDescriptor = `${density}x`;
        return `${src} ${densityDescriptor}`;
      })
      .join(', ');

    // Generate responsive widths srcset (w descriptor)
    const filteredWidths = widths.filter((w) => w <= maxWidth);
    const widthSrcSet = filteredWidths
      .map((w) => {
        // Reference image at different widths
        // In production, an image CDN would serve optimized versions
        return `${src} ${w}w`;
      })
      .join(', ');

    // Generate WebP srcset if supported
    const webpDensitySrcSet = supportWebP
      ? densities
          .map((density) => {
            const webpPath = `${basePath}.webp`;
            const densityDescriptor = `${density}x`;
            return `${webpPath} ${densityDescriptor}`;
          })
          .join(', ')
      : '';

    const webpWidthSrcSet = supportWebP
      ? filteredWidths
          .map((w) => {
            const webpPath = `${basePath}.webp`;
            return `${webpPath} ${w}w`;
          })
          .join(', ')
      : '';

    // Build sizes attribute for responsive images
    // This tells the browser which image size to load based on viewport width
    const sizes = filteredWidths.length > 0
      ? `(max-width: 390px) ${Math.min(390, maxWidth)}px, ` +
        `(max-width: 650px) ${Math.min(650, maxWidth)}px, ` +
        `(max-width: 1024px) ${Math.min(1024, maxWidth)}px, ` +
        `${Math.min(1920, maxWidth)}px`
      : `${Math.min(1920, maxWidth)}px`;

    // Calculate aspect ratio if both dimensions provided
    // Use the HTML format: "width / height"
    const aspectRatio = width && height ? `${width} / ${height}` : undefined;

    // Build inline style with aspect ratio for better layout stability
    const inlineStyle: CSSProperties = {
      aspectRatio: aspectRatio as any,
      objectFit: 'cover',
      ...style,
    };

    // Determine loading strategy
    const loading = lazy ? 'lazy' : 'eager';

    // If WebP is supported and we have WebP versions, use picture element
    if (supportWebP && webpDensitySrcSet) {
      return (
        <picture>
          {/* WebP format for modern browsers */}
          <source
            srcSet={webpWidthSrcSet || webpDensitySrcSet}
            sizes={sizes}
            type="image/webp"
          />
          {/* Fallback to original format */}
          <img
            ref={ref}
            src={src}
            srcSet={widthSrcSet || densitySrcSet}
            sizes={sizes}
            alt={alt}
            width={width}
            height={height}
            className={className}
            loading={loading}
            decoding="async"
            style={inlineStyle}
            {...rest}
          />
        </picture>
      );
    }

    // Fallback: simple responsive image without WebP
    return (
      <img
        ref={ref}
        src={src}
        srcSet={widthSrcSet || densitySrcSet}
        sizes={sizes}
        alt={alt}
        width={width}
        height={height}
        className={className}
        loading={loading}
        decoding="async"
        style={inlineStyle}
        {...rest}
      />
    );
  }
);

ResponsiveImage.displayName = 'ResponsiveImage';

export { ResponsiveImage };
export type { ResponsiveImageProps };
