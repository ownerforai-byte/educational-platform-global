# Responsive Grid/Layout System

A flexible, mobile-first responsive grid/layout component system built with Tailwind CSS.

## Features

- **Mobile-first approach**: Defaults to single column on small screens
- **Responsive breakpoints**: Scales to 2, 3, or 4 columns based on screen size
- **Customizable gaps**: Adjustable spacing between grid items
- **Easy to use**: Simple API with sensible defaults
- **Type-safe**: Full TypeScript support with layout variants

## Components

### ResponsiveContainer

A grid container component that automatically adapts column count based on screen size.

#### Props

- `children`: React.ReactNode - Grid items to render
- `layout?`: `'single' | 'two' | 'three' | 'four'` - Layout variant (default: `'three'`)
- `gap?`: `'sm' | 'md' | 'lg'` - Gap size (default: `'md'`)
- `className?`: string - Additional CSS classes

#### Layout Variants

- **`single`**: 1 column on all breakpoints
  ```
  xs: 1 col | sm: 1 col | md: 1 col | lg: 1 col | xl: 1 col
  ```

- **`two`**: 1 column on mobile, 2 columns on desktop
  ```
  xs: 1 col | sm: 1 col | md: 2 cols | lg: 2 cols | xl: 2 cols
  ```

- **`three`** (default): 1 column on mobile, 2 on tablet, 3 on desktop
  ```
  xs: 1 col | sm: 1 col | md: 2 cols | lg: 3 cols | xl: 3 cols
  ```

- **`four`**: 1 column on mobile, 2 on tablet, 4 on desktop
  ```
  xs: 1 col | sm: 1 col | md: 2 cols | lg: 4 cols | xl: 4 cols
  ```

#### Gap Variants

- **`sm`**: Small spacing
  ```
  xs/sm/md: gap-3 | lg+: gap-4
  ```

- **`md`** (default): Medium spacing
  ```
  xs/sm/md: gap-4 | lg+: gap-6
  ```

- **`lg`**: Large spacing
  ```
  xs/sm/md: gap-6 | lg+: gap-8
  ```

## Usage Examples

### Basic Three-Column Grid

```tsx
import { ResponsiveContainer } from '@/features/responsive';

export function CardGrid() {
  return (
    <ResponsiveContainer layout="three">
      <Card title="Card 1" />
      <Card title="Card 2" />
      <Card title="Card 3" />
      <Card title="Card 4" />
      <Card title="Card 5" />
      <Card title="Card 6" />
    </ResponsiveContainer>
  );
}
```

### Two-Column Layout with Large Gap

```tsx
<ResponsiveContainer layout="two" gap="lg">
  <Article />
  <Article />
  <Article />
  <Article />
</ResponsiveContainer>
```

### Single Column (Full Width)

```tsx
<ResponsiveContainer layout="single">
  <FullWidthPanel />
  <FullWidthPanel />
</ResponsiveContainer>
```

### Four-Column Desktop Layout

```tsx
<ResponsiveContainer layout="four" gap="sm">
  {items.map((item) => (
    <ItemCard key={item.id} item={item} />
  ))}
</ResponsiveContainer>
```

### With Custom Styling

```tsx
<ResponsiveContainer 
  layout="three" 
  gap="md"
  className="p-4 bg-gray-50 rounded-lg"
>
  <div className="bg-white p-4 rounded">Item 1</div>
  <div className="bg-white p-4 rounded">Item 2</div>
  <div className="bg-white p-4 rounded">Item 3</div>
</ResponsiveContainer>
```

## Tailwind Breakpoints

The component uses standard Tailwind breakpoints:

- `xs` (default): 0px - 639px
- `sm`: 640px - 767px
- `md`: 768px - 1023px
- `lg`: 1024px - 1279px
- `xl`: 1280px+

## Testing

All components include comprehensive test coverage:

```bash
npm run test:frontend -- tests/features/responsive/responsive-container.test.tsx
```

Test coverage includes:
- Component rendering
- Layout variants (single, two, three, four)
- Gap variants (sm, md, lg)
- Combined props
- Multiple children handling
- Responsive class verification
- Type safety

## Implementation Notes

- Uses Tailwind's grid utilities (`grid-cols-*` and responsive prefixes)
- Mobile-first CSS approach for better performance
- Responsive gaps that increase on larger screens
- CSS class merging via `cn()` utility to handle custom classes
- No JavaScript interactivity required (pure CSS grid)
