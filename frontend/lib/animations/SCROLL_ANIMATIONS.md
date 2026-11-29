# Scroll Animations Library

A comprehensive React hooks library for scroll-triggered animations using Intersection Observer for performance optimization. All animations respect the `prefers-reduced-motion` user preference.

## Features

- **Performance Optimized**: Uses Intersection Observer API for efficient viewport detection
- **Accessibility**: Respects `prefers-reduced-motion` CSS media query
- **Multiple Animation Types**: Fade-in, parallax, stagger, scroll progress tracking
- **TypeScript**: Full type safety
- **Framework Agnostic**: Works with any React app

## Installation

The library is included in `frontend/lib/animations/scroll-animations.ts`.

```tsx
import {
  useInView,
  useFadeIn,
  useParallax,
  useStaggerChildren,
  useScrollTrigger,
  useScrollProgress,
  getFadeInClass,
  getStaggerDelayStyle,
} from "@/lib/animations/scroll-animations";
```

## Hooks

### `useInView(options?)`

Detects when an element enters the viewport using Intersection Observer.

**Parameters:**
- `options` (IntersectionObserverInit, optional): Intersection Observer options
  - `threshold` (default: 0.1): Fraction of element visible to trigger
  - `rootMargin` (default: "0px"): Margin around observer's visible area
  - Other standard Intersection Observer options

**Returns:**
```typescript
{
  ref: React.RefObject<HTMLDivElement>;
  isInView: boolean;
}
```

**Usage:**
```tsx
function MyComponent() {
  const { ref, isInView } = useInView();
  
  return (
    <div ref={ref} className={isInView ? "visible" : "hidden"}>
      Content appears when in view
    </div>
  );
}
```

---

### `useFadeIn(duration?, options?)`

Fade-in animation when element scrolls into view.

**Parameters:**
- `duration` (number, default: 600): Animation duration in milliseconds
- `options` (IntersectionObserverInit, optional): Intersection Observer options

**Returns:**
```typescript
{
  ref: React.RefObject<HTMLDivElement>;
  className: string;
  isInView: boolean;
}
```

**Usage:**
```tsx
function FadeInComponent() {
  const { ref, className } = useFadeIn(600);
  
  return (
    <div ref={ref} className={className}>
      This fades in when scrolled into view
    </div>
  );
}
```

**Notes:**
- Returns Tailwind classes with dynamic duration: `transition-opacity duration-[600ms]`
- Respects `prefers-reduced-motion` (skips animation)

---

### `useParallax(speed?)`

Parallax background effect where background moves at a fraction of scroll speed.

**Parameters:**
- `speed` (number, default: 0.5): Scroll speed multiplier (0.5 = half scroll speed)

**Returns:**
```typescript
{
  ref: React.RefObject<HTMLDivElement>;
  style: React.CSSProperties;
  offset: number;
}
```

**Usage:**
```tsx
function ParallaxSection() {
  const { ref, style } = useParallax(0.5);
  
  return (
    <div ref={ref} style={style} className="bg-gradient-to-b from-blue-500 to-purple-500">
      Background moves slower than scroll
    </div>
  );
}
```

**Notes:**
- Returns `transform: translateY(offset)` in style
- Offset calculated relative to element's position in viewport
- Disabled when `prefers-reduced-motion` is set

---

### `useStaggerChildren(isVisible, itemCount, staggerDelay?, duration?)`

Stagger animations for list items (fade-in one-by-one).

**Parameters:**
- `isVisible` (boolean): Parent visibility state (from `useInView`)
- `itemCount` (number): Number of items to stagger
- `staggerDelay` (number, default: 50): Delay between items in milliseconds
- `duration` (number, default: 600): Animation duration in milliseconds

**Returns:**
```typescript
(index: number) => {
  className: string;
  style: React.CSSProperties;
}
```

**Usage:**
```tsx
function StaggeredList() {
  const { ref: containerRef, isInView } = useInView();
  const getItemAnimation = useStaggerChildren(isInView, items.length, 50, 600);
  
  return (
    <ul ref={containerRef}>
      {items.map((item, i) => {
        const { className, style } = getItemAnimation(i);
        return (
          <li key={i} className={className} style={style}>
            {item}
          </li>
        );
      })}
    </ul>
  );
}
```

**Notes:**
- Each item gets a `transitionDelay` based on index: `index * staggerDelay`
- Respects `prefers-reduced-motion` (no delays)

---

### `useScrollTrigger(callback, options?)`

Trigger a callback when element enters viewport (fires once).

**Parameters:**
- `callback` (function): Function to call when element enters view
- `options` (IntersectionObserverInit, optional): Intersection Observer options

**Returns:**
```typescript
React.RefObject<HTMLDivElement>
```

**Usage:**
```tsx
function TrackedSection() {
  const ref = useScrollTrigger(() => {
    console.log("User reached this section");
    // Send analytics, start animation, load data, etc.
  });
  
  return <section ref={ref}>Content</section>;
}
```

**Notes:**
- Callback fires only once when element first enters viewport
- Useful for analytics, lazy loading, or one-time animations

---

### `useScrollProgress()`

Track scroll progress (0-1) for an element as it scrolls through viewport.

**Returns:**
```typescript
{
  ref: React.RefObject<HTMLDivElement>;
  progress: number; // 0 to 1
}
```

**Usage:**
```tsx
function ScrollProgressBar() {
  const { ref, progress } = useScrollProgress();
  
  return (
    <div ref={ref}>
      <div
        className="h-1 bg-blue-500"
        style={{ width: `${progress * 100}%` }}
      />
      Progress: {Math.round(progress * 100)}%
    </div>
  );
}
```

---

## Utility Functions

### `getFadeInClass(isInView, duration?)`

Get Tailwind classes for fade-in without using the hook.

**Parameters:**
- `isInView` (boolean): Whether element is in view
- `duration` (number, default: 600): Duration in milliseconds

**Returns:** `string` - Tailwind class string

**Usage:**
```tsx
const className = `${getFadeInClass(isInView, 600)} p-4 bg-blue-500`;
```

---

### `getStaggerDelayStyle(index, staggerDelay?)`

Get inline style object for stagger delay.

**Parameters:**
- `index` (number): Item index
- `staggerDelay` (number, default: 50): Delay between items in milliseconds

**Returns:** `React.CSSProperties` - Style object with `transitionDelay`

**Usage:**
```tsx
{items.map((item, i) => (
  <div
    key={i}
    className="transition-opacity"
    style={getStaggerDelayStyle(i, 50)}
  >
    {item}
  </div>
))}
```

---

## Accessibility & Performance

### Respecting `prefers-reduced-motion`

All hooks automatically disable animations when user has set `prefers-reduced-motion: reduce`:

```css
@media (prefers-reduced-motion: reduce) {
  /* Animations disabled */
}
```

This is handled internally - no additional code needed.

### Performance Optimization

- **Intersection Observer**: Efficient viewport detection without scroll listeners
- **RequestAnimationFrame**: Scroll animations use RAF for smooth performance
- **Passive Event Listeners**: Scroll events are passive for better performance
- **Memory Management**: Proper cleanup of observers and event listeners

---

## Examples

### Simple Fade-In

```tsx
function CardList({ items }) {
  return (
    <div className="space-y-4">
      {items.map((item) => (
        <FadeInCard key={item.id} item={item} />
      ))}
    </div>
  );
}

function FadeInCard({ item }) {
  const { ref, className } = useFadeIn(600);
  
  return (
    <div ref={ref} className={`${className} p-4 bg-card rounded-lg`}>
      {item.title}
    </div>
  );
}
```

### Parallax Hero Section

```tsx
function HeroSection() {
  const { ref, style } = useParallax(0.5);
  
  return (
    <div ref={ref} style={style} className="relative h-96 bg-gradient-to-b from-blue-500 to-purple-500">
      <h1 className="relative z-10 text-4xl font-bold">Hero Title</h1>
    </div>
  );
}
```

### Staggered Feature List

```tsx
function FeatureList({ features }) {
  const { ref: containerRef, isInView } = useInView({ threshold: 0.3 });
  const getItemAnimation = useStaggerChildren(isInView, features.length, 60, 700);
  
  return (
    <ul ref={containerRef} className="space-y-4">
      {features.map((feature, i) => {
        const { className, style } = getItemAnimation(i);
        return (
          <li key={i} className={`${className} p-4 bg-card rounded-lg`} style={style}>
            <h3 className="font-semibold">{feature.title}</h3>
            <p className="text-sm text-muted-foreground">{feature.description}</p>
          </li>
        );
      })}
    </ul>
  );
}
```

### Progress Indicator

```tsx
function ScrollProgressSection() {
  const { ref, progress } = useScrollProgress();
  
  return (
    <div ref={ref} className="relative">
      <div
        className="absolute top-0 left-0 h-1 bg-gradient-to-r from-blue-500 to-purple-500"
        style={{ width: `${progress * 100}%` }}
      />
      <div className="p-8">
        <h2>Section Progress: {Math.round(progress * 100)}%</h2>
      </div>
    </div>
  );
}
```

---

## Customization

### Tailwind Configuration

The library uses dynamic Tailwind classes. Ensure these utilities are available:

```tsx
// In tailwind.config.ts
{
  theme: {
    extend: {
      animation: {
        "fade-in": "fadeIn 0.6s ease-out",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
    },
  },
}
```

### Custom Durations

Adjust animation duration per-component:

```tsx
// 300ms fade-in
const { ref, className } = useFadeIn(300);

// 1000ms fade-in
const { ref, className } = useFadeIn(1000);
```

### Custom Stagger Delays

Control spacing between staggered items:

```tsx
// 25ms between items (fast)
const getItemAnimation = useStaggerChildren(isInView, items.length, 25);

// 100ms between items (slow)
const getItemAnimation = useStaggerChildren(isInView, items.length, 100);
```

---

## Browser Support

- Modern browsers with Intersection Observer support (Chrome, Firefox, Safari, Edge)
- Fallback for older browsers: animations disabled gracefully
- Mobile browsers: full support with touch-optimized detection

---

## Testing

Unit tests are included in `scroll-animations.test.ts`. Run with:

```bash
npm run test -- scroll-animations
```

Tests cover:
- Hook initialization and state changes
- `prefers-reduced-motion` behavior
- Intersection Observer callbacks
- Stagger delay calculations
- Edge cases and error handling

---

## Troubleshooting

### Animations Not Playing

1. **Check `prefers-reduced-motion`**: Browser may have accessibility setting enabled
2. **Verify element is on page**: Element must be in DOM to observe
3. **Check z-index**: Element may be behind other content
4. **Console errors**: Check browser console for JavaScript errors

### Parallax Jittery

- Reduce parallax speed (use 0.3 instead of 0.5)
- Ensure scroll event listeners are optimized
- Check CPU/GPU rendering in DevTools

### Performance Issues

- Reduce number of parallax elements on page
- Increase `threshold` to 0.5 (trigger later when more visible)
- Use `lazy="true"` for images in staggered lists

---

## Contributing

To extend this library:

1. Add new hook to `scroll-animations.ts`
2. Add tests to `scroll-animations.test.ts`
3. Add example to `scroll-animations-examples.tsx`
4. Update this documentation

---

## See Also

- [Intersection Observer API](https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API)
- [prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)
- [Web Animations Best Practices](https://web.dev/animations/)
