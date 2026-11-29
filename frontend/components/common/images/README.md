# Responsive Image Component

The `ResponsiveImage` component provides optimized image rendering with modern format support, responsive scaling, and performance features.

## Features

- **WebP Format with Fallback**: Automatically serves WebP format to modern browsers with JPEG/PNG fallback
- **Responsive Srcset**: Generates responsive images for different pixel densities (1x, 2x, 3x) and viewport widths
- **Lazy Loading**: Built-in lazy loading for images below the fold
- **Aspect Ratio Preservation**: Maintains aspect ratio to prevent layout shift
- **Async Decoding**: Improves rendering performance
- **TypeScript Support**: Full type safety with TypeScript

## Installation

The component is located at:
```
frontend/components/common/images/responsive-image.tsx
```

## Basic Usage

```tsx
import { ResponsiveImage } from '@/components/common/images';

export default function MyComponent() {
  return (
    <ResponsiveImage
      src="/images/feature.jpg"
      alt="Feature description"
      width={800}
      height={400}
      className="w-full h-auto"
    />
  );
}
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `src` | `string` | Required | Image source URL (jpg, png, gif, webp) |
| `alt` | `string` | Required | Alt text for accessibility |
| `width` | `number` | Optional | Natural image width in pixels |
| `height` | `number` | Optional | Natural image height in pixels |
| `className` | `string` | `''` | CSS classes to apply to the image |
| `supportWebP` | `boolean` | `true` | Generate WebP format with fallback |
| `widths` | `number[]` | `[320, 640, 1024, 1920]` | Responsive image widths |
| `maxWidth` | `number` | `1920` | Maximum width for responsive images |
| `lazy` | `boolean` | `true` | Enable lazy loading |
| `style` | `CSSProperties` | Optional | Inline styles |
| `...rest` | `HTMLImageElement` | - | Standard HTML img attributes |

## Examples

### Basic Responsive Image

```tsx
<ResponsiveImage
  src="/images/hero.jpg"
  alt="Hero banner"
  width={1920}
  height={1080}
  className="w-full h-auto"
/>
```

### Eager Loading (Above the Fold)

```tsx
<ResponsiveImage
  src="/images/logo.png"
  alt="Company logo"
  width={200}
  height={80}
  lazy={false}
  className="h-20 w-auto"
/>
```

### Custom Responsive Widths

```tsx
<ResponsiveImage
  src="/images/product.jpg"
  alt="Product image"
  width={600}
  height={600}
  widths={[200, 400, 600, 800]}
  maxWidth={800}
  className="rounded-lg shadow-lg"
/>
```

### Without WebP (Legacy Browser Support)

```tsx
<ResponsiveImage
  src="/images/background.png"
  alt="Background"
  width={1200}
  height={400}
  supportWebP={false}
  className="w-full h-64 object-cover"
/>
```

### With Custom Styles

```tsx
<ResponsiveImage
  src="/images/card.jpg"
  alt="Card image"
  width={400}
  height={300}
  className="rounded-md"
  style={{ border: '1px solid #ccc' }}
  title="Hover text"
/>
```

## How It Works

### 1. WebP Format Support

When `supportWebP` is enabled (default), the component uses a `<picture>` element:

```html
<picture>
  <source srcSet="/images/feature.webp 1x, /images/feature.webp 2x, ..." type="image/webp" />
  <img src="/images/feature.jpg" srcSet="/images/feature.jpg 1x, ..." />
</picture>
```

This allows modern browsers to load the smaller WebP format while older browsers fall back to JPEG/PNG.

### 2. Responsive Srcset

The component generates two types of srcset:

**Density-based** (1x, 2x, 3x):
- Serves high-density images for Retina/high-DPI displays
- Browsers choose based on device pixel ratio

**Width-based** (responsive widths):
- Serves different image sizes based on viewport width
- Combined with `sizes` attribute for optimal loading

### 3. Lazy Loading

By default, `loading="lazy"` is set, which:
- Defers image loading until they're near the viewport
- Improves initial page load performance
- Browsers handle the actual loading

For above-the-fold images, set `lazy={false}` to use `loading="eager"`.

### 4. Aspect Ratio

The component calculates aspect ratio from width/height props:
- Prevents layout shift while image loads
- Uses CSS `aspect-ratio` property
- Maintains visual stability

## Performance Optimization

### Image Delivery

For production, images should be optimized:

1. **Use an Image CDN** (Cloudinary, Imgix, AWS CloudFront, etc.):
   ```
   Original: /images/feature.jpg
   WebP 1x:  /images/feature.webp
   WebP 2x:  /images/feature-2x.webp
   JPEG 1x:  /images/feature.jpg
   JPEG 2x:  /images/feature-2x.jpg
   JPEG 320w: /images/feature-320w.jpg
   JPEG 640w: /images/feature-640w.jpg
   ```

2. **Use Next.js Image Optimization** (if available):
   - Automatic format conversion
   - Responsive image generation
   - On-demand optimization

3. **Pre-process Images**:
   - Compress with TinyPNG or ImageOptim
   - Convert to WebP format
   - Generate responsive sizes

### Core Web Vitals

The component helps achieve Core Web Vitals:

- **LCP (Largest Contentful Paint)**: Lazy loading defers non-critical images
- **CLS (Cumulative Layout Shift)**: Aspect ratio prevents layout shift
- **FID (First Input Delay)**: Async decoding prevents main thread blocking

## Accessibility

The component is fully accessible:

- **Alt Text**: Required `alt` prop ensures screen reader support
- **Semantic HTML**: Uses standard `<img>` and `<picture>` elements
- **Performance**: Async decoding prevents jank for screen readers

## Browser Support

| Feature | Support |
|---------|---------|
| WebP Format | Chrome 23+, Firefox 65+, Safari 16+ |
| Responsive Images (srcset) | All modern browsers |
| Lazy Loading | All modern browsers (graceful fallback) |
| Aspect Ratio | Chrome 89+, Firefox 89+, Safari 15+ |

## Common Patterns

### Hero Image

```tsx
<ResponsiveImage
  src="/images/hero.jpg"
  alt="Hero banner"
  width={1920}
  height={600}
  lazy={false}
  className="w-full h-screen object-cover"
/>
```

### Card Thumbnail

```tsx
<ResponsiveImage
  src="/images/card.jpg"
  alt="Card thumbnail"
  width={400}
  height={300}
  widths={[200, 400]}
  maxWidth={400}
  className="rounded-lg w-full h-auto"
/>
```

### Avatar

```tsx
<ResponsiveImage
  src="/avatars/user.jpg"
  alt="User avatar"
  width={100}
  height={100}
  className="rounded-full w-24 h-24 object-cover"
/>
```

### Background Image (with CSS)

```tsx
<div
  style={{
    backgroundImage: `url(/images/bg.jpg)`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  }}
>
  {/* Content */}
</div>
```

## Troubleshooting

### Images Not Loading

1. Check image URL is correct
2. Ensure CORS is configured for external images
3. Verify WebP files exist if `supportWebP={true}`

### Layout Shift

1. Always provide `width` and `height` props
2. Component calculates aspect ratio automatically
3. If shift occurs, check CSS is not constraining container

### Performance Issues

1. Use image CDN for optimization
2. Set `lazy={false}` only for above-the-fold images
3. Use smaller `widths` array for faster srcset generation
4. Compress images before uploading

### Browser Compatibility

1. Remove `supportWebP={true}` for IE11 support
2. Use `webp-detect` library to check support dynamically
3. Provide JPEG fallback for all WebP images

## Testing

The component includes comprehensive unit tests:

```bash
npm run test -- tests/components/common/images/responsive-image.test.tsx --run
```

Test coverage includes:
- Basic rendering and props
- Responsive srcset generation
- WebP format support
- Lazy loading
- Accessibility
- Aspect ratio calculation
- Error handling

## Future Improvements

Potential enhancements:
- Dynamic aspect ratio calculation from image URL
- Image CDN integration (Cloudinary SDK)
- AVIF format support (newer than WebP)
- Blur-up placeholder effect
- Intersection Observer API integration
- Image optimization pipeline
