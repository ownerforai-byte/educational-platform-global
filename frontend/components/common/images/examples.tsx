/**
 * Example usage patterns for the ResponsiveImage component
 * These examples demonstrate different use cases and configurations
 */

import { ResponsiveImage } from './responsive-image';

/**
 * Example 1: Hero Banner
 * Large image above the fold, should use eager loading
 */
export function HeroBannerExample() {
  return (
    <ResponsiveImage
      src="/images/hero-banner.jpg"
      alt="Welcome to our platform"
      width={1920}
      height={600}
      lazy={false}
      className="w-full h-screen object-cover"
    />
  );
}

/**
 * Example 2: Feature Card Image
 * Medium-sized image with aspect ratio preservation
 */
export function FeatureCardExample() {
  return (
    <div className="rounded-lg overflow-hidden shadow-lg">
      <ResponsiveImage
        src="/images/feature-card.jpg"
        alt="Feature overview"
        width={600}
        height={400}
        widths={[300, 600, 900]}
        maxWidth={900}
        className="w-full h-auto"
      />
      <div className="p-4">
        <h3 className="text-lg font-semibold">Feature Title</h3>
        <p className="text-sm text-gray-600">Feature description</p>
      </div>
    </div>
  );
}

/**
 * Example 3: Product Grid Item
 * Small responsive images for grid layouts
 */
export function ProductGridItemExample() {
  return (
    <div className="rounded-md border border-gray-200">
      <ResponsiveImage
        src="/images/product.jpg"
        alt="Product name"
        width={400}
        height={300}
        widths={[200, 400, 600]}
        maxWidth={600}
        className="w-full h-auto rounded-t-md"
      />
      <div className="p-3">
        <h4 className="font-semibold text-sm">Product Name</h4>
        <p className="text-xs text-gray-600">$99.99</p>
      </div>
    </div>
  );
}

/**
 * Example 4: User Avatar
 * Small circular image for user profiles
 */
export function UserAvatarExample() {
  return (
    <ResponsiveImage
      src="/avatars/user.jpg"
      alt="John Doe"
      width={100}
      height={100}
      className="rounded-full w-24 h-24 object-cover border-2 border-blue-500"
    />
  );
}

/**
 * Example 5: Content Image (Blog/Article)
 * Large image in content with max width constraint
 */
export function ContentImageExample() {
  return (
    <figure className="my-8">
      <ResponsiveImage
        src="/images/blog-post-image.jpg"
        alt="Diagram showing data flow"
        width={1200}
        height={800}
        widths={[400, 800, 1200, 1600]}
        maxWidth={1600}
        className="w-full h-auto rounded-lg"
      />
      <figcaption className="text-sm text-gray-600 text-center mt-2">
        Data flow diagram
      </figcaption>
    </figure>
  );
}

/**
 * Example 6: Thumbnail Gallery
 * Small thumbnails with lazy loading
 */
export function ThumbnailGalleryExample() {
  const images = [
    { src: '/images/thumb-1.jpg', alt: 'Gallery image 1' },
    { src: '/images/thumb-2.jpg', alt: 'Gallery image 2' },
    { src: '/images/thumb-3.jpg', alt: 'Gallery image 3' },
    { src: '/images/thumb-4.jpg', alt: 'Gallery image 4' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
      {images.map((image) => (
        <div key={image.src} className="rounded-md overflow-hidden">
          <ResponsiveImage
            src={image.src}
            alt={image.alt}
            width={300}
            height={300}
            widths={[150, 300]}
            maxWidth={300}
            className="w-full h-auto aspect-square object-cover"
          />
        </div>
      ))}
    </div>
  );
}

/**
 * Example 7: Responsive Banner
 * Adapts height based on viewport width
 */
export function ResponsiveBannerExample() {
  return (
    <ResponsiveImage
      src="/images/responsive-banner.jpg"
      alt="Site banner"
      width={1200}
      height={300}
      widths={[400, 800, 1200, 1600]}
      maxWidth={1600}
      className="w-full h-auto sm:h-64 md:h-80 lg:h-96 object-cover"
    />
  );
}

/**
 * Example 8: Legacy Browser Support
 * Disable WebP for older browser compatibility
 */
export function LegacyBrowserExample() {
  return (
    <ResponsiveImage
      src="/images/legacy-image.jpg"
      alt="Supported on older browsers"
      width={800}
      height={400}
      supportWebP={false}
      className="w-full h-auto"
    />
  );
}

/**
 * Example 9: Home Page Rail Card
 * Optimized for home page image tiles
 */
export function HomeRailCardExample() {
  return (
    <div className="rounded-lg overflow-hidden bg-white shadow-sm">
      <ResponsiveImage
        src="/images/rail-card.jpg"
        alt="Learning module"
        width={360}
        height={180}
        widths={[180, 360, 540]}
        maxWidth={540}
        lazy={true}
        className="w-full h-auto"
      />
      <div className="p-4">
        <h3 className="font-semibold text-sm">Module Title</h3>
        <p className="text-xs text-gray-600">12 lessons</p>
      </div>
    </div>
  );
}

/**
 * Example 10: Topic Page Hero
 * Large hero image with text overlay
 */
export function TopicPageHeroExample() {
  return (
    <div className="relative overflow-hidden rounded-lg">
      <ResponsiveImage
        src="/images/topic-hero.jpg"
        alt="Photosynthesis topic"
        width={1200}
        height={500}
        widths={[400, 800, 1200, 1600]}
        maxWidth={1600}
        lazy={false}
        className="w-full h-auto"
      />
      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
        <h1 className="text-4xl font-bold text-white text-center">
          Photosynthesis
        </h1>
      </div>
    </div>
  );
}

/**
 * Example 11: Image with Link
 * Responsive image that's part of a link
 */
export function LinkedImageExample() {
  return (
    <a href="/class-11-notes/chemistry" className="block rounded-lg overflow-hidden">
      <ResponsiveImage
        src="/images/chemistry-link.jpg"
        alt="Chemistry course"
        width={500}
        height={300}
        widths={[250, 500, 750]}
        maxWidth={750}
        className="w-full h-auto hover:scale-105 transition-transform"
      />
    </a>
  );
}

/**
 * Example 12: Responsive Grid Layout
 * Multiple images in a responsive grid
 */
export function ResponsiveGridLayoutExample() {
  const items = Array.from({ length: 6 }, (_, i) => ({
    id: i + 1,
    src: `/images/grid-item-${i + 1}.jpg`,
    title: `Item ${i + 1}`,
  }));

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {items.map((item) => (
        <div key={item.id} className="rounded-lg overflow-hidden bg-gray-100">
          <ResponsiveImage
            src={item.src}
            alt={item.title}
            width={400}
            height={300}
            widths={[200, 400, 600]}
            maxWidth={600}
            className="w-full h-auto aspect-video object-cover"
          />
          <div className="p-3">
            <h3 className="font-semibold text-sm">{item.title}</h3>
          </div>
        </div>
      ))}
    </div>
  );
}

export default {
  HeroBannerExample,
  FeatureCardExample,
  ProductGridItemExample,
  UserAvatarExample,
  ContentImageExample,
  ThumbnailGalleryExample,
  ResponsiveBannerExample,
  LegacyBrowserExample,
  HomeRailCardExample,
  TopicPageHeroExample,
  LinkedImageExample,
  ResponsiveGridLayoutExample,
};
