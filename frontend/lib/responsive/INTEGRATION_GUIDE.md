# Integration Guide — Responsive Design System

This guide helps developers integrate the responsive design system into existing components and pages.

## Overview

The responsive system provides:
- **5 Breakpoints**: xs (0px), sm (390px), md (650px), lg (1024px), xl (1280px)
- **8 Typography Levels**: H1–H4, Body, Small, Caption, Code
- **Fluid Scaling**: CSS `clamp()` for smooth font sizes
- **Zero Runtime Overhead**: All CSS, no JavaScript

## Step 1: Import Utilities

In any component, import what you need:

```tsx
import { 
  BREAKPOINTS, 
  getFluidTypography,
  FLUID_TYPOGRAPHY 
} from '@/lib/responsive';
```

Or use the simpler barrel import:

```tsx
import { 
  BREAKPOINTS, 
  getFluidTypography,
  FLUID_TYPOGRAPHY 
} from '@/lib/responsive';
```

## Step 2: Use Tailwind Classes

The easiest approach — just use class names:

```tsx
export function MyPage() {
  return (
    <div>
      <h1 className="prose-fluid-h1">Page Title</h1>
      <p className="prose-fluid-body">Content here</p>
    </div>
  );
}
```

## Step 3: Combine with Responsive Modifiers

Use Tailwind's responsive prefixes:

```tsx
<div className="text-sm md:text-base lg:text-lg">
  Responsive text
</div>

<div className="p-2 sm:p-4 md:p-8 lg:p-12">
  Responsive padding
</div>

<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
  Responsive grid
</div>
```

## Migration Examples

### Example 1: Typography Migration

**Before** (fixed sizes):
```tsx
<div>
  <h1 className="text-4xl font-bold">Title</h1>
  <p className="text-base text-gray-600">Subtitle</p>
  <p className="text-sm">Body text</p>
</div>
```

**After** (fluid sizes):
```tsx
<div>
  <h1 className="prose-fluid-h1">Title</h1>
  <p className="prose-fluid-small text-gray-600">Subtitle</p>
  <p className="prose-fluid-body">Body text</p>
</div>
```

### Example 2: Article/Blog Post

**Before**:
```tsx
<article>
  <div className="text-5xl font-bold mb-4">Article Title</div>
  <div className="text-gray-600 text-sm mb-6">By Author | Jan 1</div>
  <div className="max-w-3xl text-base leading-7">
    <p className="mb-4">First paragraph...</p>
    <h2 className="text-3xl font-bold my-4">Section</h2>
    <p className="mb-4">Section content...</p>
  </div>
</article>
```

**After**:
```tsx
<article className="max-w-3xl mx-auto">
  <h1 className="prose-fluid-h1 mb-4">Article Title</h1>
  <p className="prose-fluid-small text-gray-600 mb-6">By Author | Jan 1</p>
  <section className="prose-fluid-body space-y-4">
    <p>First paragraph...</p>
    <h2 className="prose-fluid-h2 my-4">Section</h2>
    <p>Section content...</p>
  </section>
</article>
```

### Example 3: Card Grid

**Before**:
```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {cards.map(card => (
    <div key={card.id} className="p-4 border rounded">
      <div className="text-xl font-semibold mb-2">{card.title}</div>
      <div className="text-sm text-gray-600">{card.desc}</div>
    </div>
  ))}
</div>
```

**After**:
```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {cards.map(card => (
    <div key={card.id} className="p-4 border rounded">
      <h3 className="prose-fluid-h3 mb-2">{card.title}</h3>
      <p className="prose-fluid-small text-gray-600">{card.desc}</p>
    </div>
  ))}
</div>
```

### Example 4: Header/Navigation

**Before**:
```tsx
<header className="bg-white shadow-sm">
  <div className="container px-4 py-4 flex justify-between items-center">
    <div className="text-2xl font-bold">Logo</div>
    <nav className="hidden md:flex gap-8 text-sm">
      {/* Nav items */}
    </nav>
  </div>
</header>
```

**After**:
```tsx
<header className="bg-white shadow-sm">
  <div className="container px-4 py-4 flex justify-between items-center">
    <div className="prose-fluid-h3">Logo</div>
    <nav className="hidden md:flex gap-8 prose-fluid-small">
      {/* Nav items */}
    </nav>
  </div>
</header>
```

### Example 5: Hero Section

**Before**:
```tsx
<div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-20 px-4">
  <div className="max-w-3xl mx-auto text-center">
    <h1 className="text-5xl font-bold mb-4">Welcome</h1>
    <p className="text-xl mb-6">Discover something amazing</p>
    <button className="bg-white text-blue-600 px-6 py-2 rounded-lg font-semibold">
      Get Started
    </button>
  </div>
</div>
```

**After**:
```tsx
<div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-20 px-4">
  <div className="max-w-3xl mx-auto text-center">
    <h1 className="prose-fluid-h1 mb-4">Welcome</h1>
    <p className="prose-fluid-body mb-6">Discover something amazing</p>
    <button className="bg-white text-blue-600 px-6 py-2 rounded-lg font-semibold">
      Get Started
    </button>
  </div>
</div>
```

## Responsive Breakpoint Usage

Use breakpoint prefixes to override at specific screen sizes:

```tsx
{/* Changes based on screen size */}
<div className="
  grid 
  grid-cols-1       /* xs: 1 column */
  sm:grid-cols-2    /* sm: 2 columns */
  md:grid-cols-3    /* md: 3 columns */
  lg:grid-cols-4    /* lg: 4 columns */
">
  {/* Grid items */}
</div>
```

```tsx
{/* Text alignment changes */}
<h1 className="
  text-center
  md:text-left
  prose-fluid-h1
">
  Responsive Title
</h1>
```

```tsx
{/* Spacing scales */}
<div className="
  p-4 space-y-2       /* xs */
  sm:p-6 sm:space-y-3 /* sm */
  md:p-8 md:space-y-4 /* md */
  lg:p-12 lg:space-y-6 /* lg */
">
  Content with responsive spacing
</div>
```

## Practical Patterns

### Full-Width Container

```tsx
<div className="w-full bg-gray-50">
  <div className="container max-w-6xl mx-auto px-4">
    <h1 className="prose-fluid-h1 py-8">Section Title</h1>
  </div>
</div>
```

### Two-Column Layout

```tsx
<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
  <main className="md:col-span-2">
    <article className="prose-fluid-body">
      <p>Main content...</p>
    </article>
  </main>
  <aside className="prose-fluid-small">
    <p>Sidebar content...</p>
  </aside>
</div>
```

### Flexible Card Grid

```tsx
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
  {items.map(item => (
    <div key={item.id} className="border rounded p-4 hover:shadow-lg transition">
      <h3 className="prose-fluid-h3 mb-2">{item.title}</h3>
      <p className="prose-fluid-body text-gray-600 mb-4">{item.description}</p>
      <button className="prose-fluid-small bg-blue-600 text-white px-3 py-1 rounded">
        Learn More
      </button>
    </div>
  ))}
</div>
```

### Feature List

```tsx
<div className="space-y-4">
  {features.map(feature => (
    <div key={feature.id} className="flex gap-4 p-4 border-l-4 border-blue-600">
      <div className="text-2xl">{feature.icon}</div>
      <div>
        <h4 className="prose-fluid-h4">{feature.title}</h4>
        <p className="prose-fluid-body text-gray-600">{feature.description}</p>
      </div>
    </div>
  ))}
</div>
```

## Common Pitfalls

### ❌ Mixing Fixed and Fluid

```tsx
/* Don't do this */
<p className="text-base prose-fluid-body">
  Conflicting sizes!
</p>
```

✅ **Fix**: Choose one approach:
```tsx
<p className="prose-fluid-body">Better</p>
```

### ❌ Forgetting to Test Responsiveness

Always test across actual breakpoints in browser DevTools or on real devices.

### ❌ Using Fixed Widths

```tsx
/* Avoid */
<div style={{ width: '500px' }}>
```

✅ **Use**:
```tsx
<div className="max-w-2xl">
```

### ❌ Over-nesting Responsive Modifiers

```tsx
/* Hard to read */
<div className="text-sm sm:text-base md:text-lg lg:text-xl xl:text-2xl">
```

✅ **Use prose classes instead**:
```tsx
<div className="prose-fluid-body">
```

## Testing Responsive Behavior

### Browser DevTools

1. Open Chrome DevTools (F12)
2. Click the mobile icon (Device Toggle)
3. Select different devices
4. Watch text scale smoothly as you resize
5. Test specific breakpoint widths (390px, 650px, 1024px, 1280px)

### Real Devices

Test on:
- **Mobile**: iPhone SE (375px), iPhone 14 (393px), Galaxy S23 (412px)
- **Tablet**: iPad (650px), iPad Pro (1024px)
- **Desktop**: 1366px, 1920px, 2560px

### Clamp Calculator

Verify clamp values: https://www.w3schools.com/css/func_clamp.asp

Example:
```
clamp(24px, 5vw, 48px)

At 390px:  = 24px (minimum)
At 650px:  = 32.5px (5% of 650)
At 1280px: = 48px (maximum)
```

## Programmatic Usage

### Getting Typography Styles

```tsx
import { getFluidTypography } from '@/lib/responsive';

const MyComponent = () => {
  const h1Styles = getFluidTypography('h1');
  
  return (
    <h1 style={h1Styles}>
      Using inline styles
    </h1>
  );
};
```

### Building Responsive Objects

```tsx
import { BREAKPOINTS } from '@/lib/responsive';

// Use breakpoints in your logic
if (windowWidth < BREAKPOINTS.md) {
  // Mobile layout
} else {
  // Desktop layout
}
```

## Performance Optimization

The responsive system is optimized for performance:

- **CSS-only** — No JavaScript calculations
- **Native** — `clamp()` is native CSS, 97%+ browser support
- **Fast** — Utilities compile to minimal CSS
- **Smooth** — No layout shifts or FOUT (Flash of Unstyled Text)

## Accessibility Considerations

- Minimum 12px readable on small devices
- Maximum 48px prevents eye strain on large screens
- Line heights scale proportionally with font sizes
- Users can still zoom without breaking layouts
- Ensure adequate color contrast (WCAG AA: 4.5:1)

## Next Steps

1. **Review examples** — See `example.tsx` for 8 practical examples
2. **Read strategy** — See `BREAKPOINTS_STRATEGY.md` for detailed reference
3. **Start using** — Begin with prose-fluid-* classes in your components
4. **Test responsiveness** — Verify on multiple devices and screen sizes
5. **Ask questions** — Refer to README.md for quick answers

## Support

For questions or issues:
1. Check `BREAKPOINTS_STRATEGY.md` for detailed docs
2. See `example.tsx` for working examples
3. Review this guide for common patterns
4. Test in browser DevTools device emulation
