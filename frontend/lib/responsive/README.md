# Responsive Design System

Complete responsive design system with breakpoints and fluid typography using CSS `clamp()` for smooth font size interpolation.

## Files Overview

### Core Files

- **`typography.ts`** — Main typography system with breakpoints, fluid typography scales, and helper functions
- **`types.ts`** — TypeScript type definitions for the responsive system
- **`index.ts`** — Barrel export for clean imports
- **`BREAKPOINTS_STRATEGY.md`** — Detailed documentation and usage guide
- **`example.tsx`** — Example components demonstrating various usage patterns
- **`README.md`** — This file

## Quick Start

### 1. Using Prose Typography Classes (Recommended)

Prose classes include font size, line height, weight, and letter spacing:

```tsx
import React from 'react';

export function MyComponent() {
  return (
    <div>
      <h1 className="prose-fluid-h1">Main Title</h1>
      <h2 className="prose-fluid-h2">Section Heading</h2>
      <p className="prose-fluid-body">Body text here</p>
      <span className="prose-fluid-small">Small text</span>
    </div>
  );
}
```

### 2. Using Simple Font-Size Utilities

If you need just the font size:

```tsx
<h1 className="text-fluid-h1">Title</h1>
<p className="text-fluid-body">Body text</p>
```

### 3. Programmatic Access

Access typography values in TypeScript:

```tsx
import { getFluidTypography, BREAKPOINTS } from '@/lib/responsive';

const h1Styles = getFluidTypography('h1');
const breakpoints = BREAKPOINTS; // { xs: 0, sm: 390, md: 650, ... }
```

## Breakpoints

Five responsive breakpoints designed for real device dimensions:

| Name | Width | Device |
|------|-------|--------|
| `xs` | 0px | Mobile (small) |
| `sm` | 390px | Mobile (standard) |
| `md` | 650px | Tablet (portrait) |
| `lg` | 1024px | Desktop (small) |
| `xl` | 1280px | Desktop (large) |

Use in Tailwind:

```tsx
<div className="text-sm:flex md:grid lg:flex-row">
  Responsive layout
</div>
```

## Fluid Typography Scale

Typography scales from mobile to desktop without media query jumps.

| Level | Min | Preferred | Max | CSS |
|-------|-----|-----------|-----|-----|
| **H1** | 24px | 5vw | 48px | `clamp(24px, 5vw, 48px)` |
| **H2** | 20px | 4vw | 36px | `clamp(20px, 4vw, 36px)` |
| **H3** | 18px | 3vw | 28px | `clamp(18px, 3vw, 28px)` |
| **H4** | 16px | 2.5vw | 24px | `clamp(16px, 2.5vw, 24px)` |
| **Body** | 14px | 2vw | 18px | `clamp(14px, 2vw, 18px)` |
| **Small** | 12px | 1.5vw | 16px | `clamp(12px, 1.5vw, 16px)` |
| **Caption** | 11px | 1.2vw | 14px | `clamp(11px, 1.2vw, 14px)` |
| **Code** | 13px | 1.8vw | 15px | `clamp(13px, 1.8vw, 15px)` |

## How Clamp Works

`clamp(min, preferred, max)` returns the middle value of the three:

```
clamp(24px, 5vw, 48px)

On 320px mobile:   24px (minimum)
On 650px tablet:   32.5px (5% of 650px = preferred)
On 1280px desktop: 48px (maximum)
On 2560px large:   48px (maximum capped)
```

Font sizes scale **smoothly** across all viewport widths without media query jumps.

## Tailwind Configuration

The Tailwind config (`frontend/tailwind.config.ts`) includes:

1. **Breakpoints** — xs, sm, md, lg, xl
2. **Fluid font sizes** — text-fluid-h1 through text-fluid-code
3. **Fluid line heights** — Matching clamp values
4. **Custom plugin** — Generates prose-fluid-* base classes

## Examples

### Article Layout

```tsx
export function Article() {
  return (
    <article className="container">
      <h1 className="prose-fluid-h1 mb-4">Article Title</h1>
      <p className="prose-fluid-small text-gray-600 mb-6">By Author</p>
      
      <section className="prose-fluid-body space-y-4">
        <p>Introduction paragraph...</p>
        <h2 className="prose-fluid-h2 mt-6">Section</h2>
        <p>Section content...</p>
      </section>
    </article>
  );
}
```

### Responsive Grid

```tsx
export function CardGrid() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {items.map(item => (
        <div key={item.id} className="p-4 border rounded">
          <h3 className="prose-fluid-h3 mb-2">{item.title}</h3>
          <p className="prose-fluid-body">{item.description}</p>
        </div>
      ))}
    </div>
  );
}
```

### Combined with Responsive Modifiers

```tsx
<div className="p-2 sm:p-4 md:p-8 text-left sm:text-center md:text-right">
  <h1 className="prose-fluid-h1 mb-4">Responsive</h1>
  <p className="prose-fluid-body">Text scales and aligns responsively</p>
</div>
```

## Tailwind Classes

### Prose Typography (Recommended)

Complete typography with size, weight, spacing:

- `.prose-fluid-h1` — H1 with font-weight: 700
- `.prose-fluid-h2` — H2 with font-weight: 700
- `.prose-fluid-h3` — H3 with font-weight: 600
- `.prose-fluid-h4` — H4 with font-weight: 600
- `.prose-fluid-body` — Body with font-weight: 400
- `.prose-fluid-small` — Small with font-weight: 400
- `.prose-fluid-caption` — Caption with font-weight: 500
- `.prose-fluid-code` — Code with font-weight: 500

### Font Size Only

Just the font size, no line height or weight:

- `.text-fluid-h1` through `.text-fluid-code`

## Helper Functions

### `getFluidTypography(level)`

Get all CSS properties for a typography level:

```tsx
const styles = getFluidTypography('h1');
// Returns: { fontSize: "clamp(...)", lineHeight: "clamp(...)", ... }
```

### `getFluidFontSize(level)`

Get just the font-size clamp value:

```tsx
const size = getFluidFontSize('body');
// Returns: "clamp(14px, 2vw, 18px)"
```

### `getFluidLineHeight(level)`

Get just the line-height clamp value:

```tsx
const height = getFluidLineHeight('h1');
// Returns: "clamp(32px, 5.5vw, 56px)"
```

## Constants

### `BREAKPOINTS`

```tsx
{
  xs: 0,
  sm: 390,
  md: 650,
  lg: 1024,
  xl: 1280,
}
```

### `FLUID_TYPOGRAPHY`

Object with all typography levels and their CSS properties.

### `MEDIA_QUERIES`

Pre-built media query strings:

```tsx
MEDIA_QUERIES.md  // "@media (min-width: 650px)"
MEDIA_QUERIES.lg  // "@media (min-width: 1024px)"
```

### `FLUID_SPACING`

Responsive spacing scale using clamp:

```tsx
FLUID_SPACING.md  // "clamp(1rem, 2vw, 1.5rem)"
```

## Best Practices

✅ **Do:**
- Use `prose-fluid-*` classes for complete typography
- Build mobile-first, enhance for larger screens
- Test on actual devices (not just browser dev tools)
- Use `clamp()` for all responsive values
- Use `container` for page width constraints

❌ **Don't:**
- Create custom breakpoints outside the defined set
- Mix media queries with clamp unnecessarily
- Use fixed font sizes when fluid scaling is better
- Forget to test at breakpoint boundaries
- Set min > max in clamp values

## Browser Support

`clamp()` is supported in all modern browsers:
- Chrome/Edge: 79+
- Firefox: 75+
- Safari: 13.1+
- Global coverage: ~97%

## Performance

- **No JavaScript** — Native CSS, zero runtime overhead
- **No Layout Shift** — Smooth scaling, no FOUT
- **Minimal CSS** — Utilities compile to <1KB
- **Fast** — Clamp calculations are instant

## Accessibility

- **Minimum readability**: 12px on small devices
- **Maximum readability**: 48px on large screens
- **Proportional scaling**: Line heights adjust with font size
- **Zoom support**: Users can still zoom without breaking layouts
- **Contrast**: Maintain WCAG AA levels (4.5:1 for body text)

## Migration from Fixed Sizes

Replace fixed font sizes:

```tsx
// Before
<h1 className="text-4xl">Title</h1>

// After
<h1 className="prose-fluid-h1">Title</h1>
```

## Documentation Files

- **`BREAKPOINTS_STRATEGY.md`** — Complete strategy guide, usage patterns, examples
- **`example.tsx`** — 8 example components demonstrating various patterns
- **`README.md`** — This file

## Related Files

- `frontend/tailwind.config.ts` — Tailwind configuration with breakpoints and utilities
- `frontend/lib/responsive/` — This module directory

## Contributing

When adding new responsive features:

1. Update `typography.ts` with new scales
2. Add TypeScript types to `types.ts`
3. Update `BREAKPOINTS_STRATEGY.md` with examples
4. Add example components to `example.tsx`

---

**Last Updated**: 2024
**Version**: 1.0.0
