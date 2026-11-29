# Page Transition Animations

Smooth page navigation animations for Next.js App Router using CSS animations. All animations respect `prefers-reduced-motion` for accessibility.

## Features

- **5 pre-configured animation styles**: Fade, Scale, Slide, Scale Pop, Blur Reveal
- **300ms enter / 200ms exit** animations for smooth, responsive feel
- **Automatic reduced-motion detection** for accessibility
- **CSS-based** (no JavaScript libraries needed)
- **TypeScript** type support
- **Lightweight** exports

## Installation

The module is already integrated into `frontend/lib/animations/`. Just import it:

```typescript
import {
  AnimatedPageWrapper,
  fadeAndScaleConfig,
  usePageTransition,
} from "@/lib/animations";
```

## Basic Usage

### Wrapping a Page Component

The simplest way to add page transitions is to wrap your page content:

```typescript
// app/features/my-feature/page.tsx
import { AnimatedPageWrapper, fadeAndScaleConfig } from "@/lib/animations";

export default function MyFeaturePage() {
  return (
    <AnimatedPageWrapper config={fadeAndScaleConfig}>
      <h1>My Feature</h1>
      <p>Page content with smooth fade and scale animation on entry.</p>
    </AnimatedPageWrapper>
  );
}
```

### Using Different Animation Styles

Each pre-configured style has a unique feel:

```typescript
import {
  AnimatedPageWrapper,
  fadeAndScaleConfig,    // Fade in + scale from 0.95→1.0
  fadeConfig,            // Pure fade
  slideConfig,           // Slide in from right + fade
  scalePopConfig,        // Scale pop (0.9→1.0)
  blurRevealConfig,      // Blur reveal (blur→clear)
} from "@/lib/animations";

export default function Page() {
  return (
    <AnimatedPageWrapper config={slideConfig}>
      {/* Uses slide animation */}
    </AnimatedPageWrapper>
  );
}
```

### Using the Hook for Advanced Control

For custom implementations or conditional animations:

```typescript
"use client";

import { usePageTransition, fadeAndScaleConfig } from "@/lib/animations";

export default function CustomPage() {
  const { animationClass, shouldReduceMotion } = usePageTransition(fadeAndScaleConfig);

  return (
    <div className={animationClass}>
      {shouldReduceMotion ? (
        <p>Instant navigation (reduced motion enabled)</p>
      ) : (
        <p>Smooth animation (300ms)</p>
      )}
    </div>
  );
}
```

### Using Callbacks

Track animation lifecycle with callbacks:

```typescript
"use client";

import { useAnimatedPageWithCallbacks, fadeAndScaleConfig } from "@/lib/animations";

export default function TrackedPage() {
  const { ref, animationClass } = useAnimatedPageWithCallbacks(
    fadeAndScaleConfig,
    () => console.log("Page animation starting..."),
    () => console.log("Page animation complete!")
  );

  return (
    <div ref={ref} className={animationClass}>
      {/* Animation events are logged */}
    </div>
  );
}
```

## Animation Configurations

### Pre-configured Options

All animations are **300ms enter** / **200ms exit** by default.

| Config | Description | Use Case |
|--------|-------------|----------|
| `fadeAndScaleConfig` | Fade in + scale from 0.95→1.0 | Default, subtle polish |
| `fadeConfig` | Pure fade in/out | Minimal motion impact |
| `slideConfig` | Slide in from right + fade | Linear navigation feel |
| `scalePopConfig` | Scale from 0.9→1.0 + fade | More energetic, important pages |
| `blurRevealConfig` | Blur→clear + fade | Depth perception effect |

### Creating Custom Configurations

Create your own animation config:

```typescript
import type { PageTransitionConfig } from "@/lib/animations";
import { animationSpeeds, easingFunctions } from "@/lib/animations";

const customConfig: PageTransitionConfig = {
  name: "myCustom",
  enter: "animate-custom-in",
  exit: "animate-custom-out",
  duration: animationSpeeds.normal,     // 300ms
  exitDuration: animationSpeeds.fast,   // 150ms
  easing: easingFunctions.material,     // Material design easing
};

export default function Page() {
  return (
    <AnimatedPageWrapper config={customConfig}>
      {/* Your content */}
    </AnimatedPageWrapper>
  );
}
```

## Accessibility

### Automatic Reduced Motion Detection

The module automatically detects and respects `prefers-reduced-motion`:

```css
/* Users with prefers-reduced-motion: reduce will see instant navigation */
@media (prefers-reduced-motion: reduce) {
  /* All animations are disabled */
}
```

No manual intervention needed — animations are automatically disabled for users who prefer reduced motion.

### Testing Reduced Motion

**On macOS:**
1. System Preferences → Accessibility → Display
2. Enable "Reduce motion"

**On Windows:**
1. Settings → Ease of Access → Display
2. Enable "Show animations"

**In Browser DevTools:**
- Chrome: DevTools → Rendering → Scroll down to "Emulate CSS media feature prefers-reduced-motion"

## Styling and Tailwind Classes

Page transition animations use Tailwind classes configured in `tailwind.config.ts`:

```typescript
// Available Tailwind animation utilities
"animate-fade-scale-in"
"animate-fade-scale-out"
"animate-fade-in"
"animate-fade-out"
"animate-slide-in"
"animate-slide-out"
"animate-scale-pop-in"
"animate-blur-reveal-in"
```

You can use these directly in your CSS or Tailwind classes:

```html
<div className="animate-fade-in">
  This div fades in on mount
</div>
```

## CSS Custom Properties

Access animation timing via CSS custom properties:

```typescript
import { getAnimationStyles } from "@/lib/animations";

export default function Page() {
  const style = getAnimationStyles(300, "cubic-bezier(0.16, 1, 0.3, 1)");
  
  return <div style={style}>Animated with custom timing</div>;
}
```

Available properties:
- `--animation-duration`: Duration in milliseconds
- `--animation-easing`: Easing function string

## Performance Tips

1. **Use wrapper component** for most pages:
   ```typescript
   <AnimatedPageWrapper config={fadeAndScaleConfig}>
     {/* Page content */}
   </AnimatedPageWrapper>
   ```

2. **Avoid nested animations** to prevent timing conflicts

3. **Use CSS animations** (not JavaScript) for 60fps performance

4. **Respect reduced motion** automatically — no extra code needed

## Examples

### Blog Post Page

```typescript
import { AnimatedPageWrapper, slideConfig } from "@/lib/animations";

export default function BlogPost() {
  return (
    <AnimatedPageWrapper config={slideConfig}>
      <article>
        <h1>Blog Title</h1>
        <p>Blog content...</p>
      </article>
    </AnimatedPageWrapper>
  );
}
```

### Dashboard with Multiple Sections

```typescript
import { AnimatedPageWrapper, fadeAndScaleConfig } from "@/lib/animations";

export default function Dashboard() {
  return (
    <AnimatedPageWrapper config={fadeAndScaleConfig}>
      <div className="grid gap-4">
        <section>Dashboard content</section>
      </div>
    </AnimatedPageWrapper>
  );
}
```

### Form Page with Custom Animation

```typescript
"use client";

import { usePageTransition, fadeConfig } from "@/lib/animations";

export default function FormPage() {
  const { animationClass } = usePageTransition(fadeConfig);

  return (
    <div className={animationClass}>
      <form>
        {/* Form fields */}
      </form>
    </div>
  );
}
```

## Browser Support

- **Chrome/Edge:** Full support
- **Firefox:** Full support
- **Safari:** Full support (iOS 15.4+)
- **Mobile browsers:** Full support

All animations use CSS keyframes for maximum compatibility and performance.

## Integration with App Router

The page transitions work seamlessly with Next.js App Router:

1. Each page component can have its own animation config
2. Exit animations trigger automatically on route change
3. Enter animations trigger on page mount
4. `prefers-reduced-motion` is respected automatically

No special configuration needed — just wrap your pages with `AnimatedPageWrapper`.

## Troubleshooting

### Animations not playing

1. Check `prefers-reduced-motion` in browser settings
2. Verify Tailwind config has page transition keyframes
3. Ensure component is marked with `"use client"` if using hooks
4. Check browser DevTools for CSS errors

### Animation timing feels off

Adjust `config.duration` and `config.exitDuration`:

```typescript
const customConfig: PageTransitionConfig = {
  ...fadeAndScaleConfig,
  duration: 500,        // Slower entrance
  exitDuration: 300,    // Faster exit
};
```

### Conflicts with other animations

- Avoid multiple `AnimatedPageWrapper` components on the same page
- Use CSS `animation-delay` for sequential animations
- Check for conflicting Tailwind animation utilities

## Related Files

- **Implementation:** `frontend/lib/animations/page-transitions.ts`
- **Tailwind Config:** `frontend/tailwind.config.ts` (keyframes and animations)
- **Global Styles:** `frontend/app/globals.css` (prefers-reduced-motion rules)
- **Scroll Animations:** `frontend/lib/animations/scroll-animations.ts`
- **Index/Exports:** `frontend/lib/animations/index.ts`
