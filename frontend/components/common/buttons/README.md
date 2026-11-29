# ButtonWithRipple Component

A Material Design-inspired button component with ripple effect, press animation, and hover effects. Built with React, TypeScript, and GSAP for smooth animations.

## Features

- **Ripple Effect**: Circular wave that expands from the click point, completing in 300ms
- **Press Animation**: Button scales down to 0.95 on click for tactile feedback
- **Hover Effects**: Desktop hover states with shadow lift (3-5px) and color transitions (100ms)
- **Disabled State**: Clear visual indication with 0.5 opacity and no pointer events
- **Motion Preferences**: Respects `prefers-reduced-motion` media query
- **Accessibility**: 
  - Focus-visible ring with proper styling
  - Full keyboard support
  - Semantic HTML button element
  - Proper ARIA attributes support
- **Performance**: GSAP-driven animations optimized for smooth 60fps performance
- **TypeScript**: Full type safety with proper interface exports

## Installation

The component is located at:
```
frontend/components/common/buttons/button-with-ripple.tsx
```

## Usage

### Basic Button
```tsx
import { ButtonWithRipple } from '@/components/common/buttons';

export function MyComponent() {
  return (
    <ButtonWithRipple>
      Click Me
    </ButtonWithRipple>
  );
}
```

### Button Variants
```tsx
<ButtonWithRipple variant="default">Default</ButtonWithRipple>
<ButtonWithRipple variant="outline">Outline</ButtonWithRipple>
<ButtonWithRipple variant="ghost">Ghost</ButtonWithRipple>
<ButtonWithRipple variant="destructive">Delete</ButtonWithRipple>
```

### Button Sizes
```tsx
<ButtonWithRipple size="default">Default Size</ButtonWithRipple>
<ButtonWithRipple size="sm">Small</ButtonWithRipple>
<ButtonWithRipple size="icon">+</ButtonWithRipple>
<ButtonWithRipple size="icon-sm">✓</ButtonWithRipple>
```

### Disabled State
```tsx
<ButtonWithRipple disabled>
  Disabled Button
</ButtonWithRipple>
```

### With Click Handler
```tsx
const handleClick = () => {
  console.log('Button clicked!');
};

<ButtonWithRipple onClick={handleClick}>
  Click Me
</ButtonWithRipple>
```

### Custom Styling
```tsx
<ButtonWithRipple className="w-full md:w-auto">
  Full Width Button
</ButtonWithRipple>
```

## Props

```typescript
interface ButtonWithRippleProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'ghost' | 'destructive';
  size?: 'default' | 'sm' | 'icon' | 'icon-sm';
  children?: React.ReactNode;
}
```

All standard HTML button attributes are supported, including:
- `onClick`: Click event handler
- `disabled`: Disable the button
- `className`: Additional CSS classes
- `type`: Button type (button, submit, reset)
- `aria-*`: ARIA attributes for accessibility

## Animation Details

### Ripple Effect
- **Duration**: 300ms
- **Animation**: Scales from 0 to 1, opacity fades from 0.6 to 0
- **Origin**: Click point coordinates
- **Shape**: Circular wave expanding outward
- **Color**: White with 40% opacity

### Press Animation
- **Duration**: 100ms (down) + 100ms (up, via yoyo)
- **Scale**: 0.95 on press, back to 1.0 on release
- **Easing**: power2.out for natural feel

### Hover Effect
- **Duration**: 100ms fade in, 150ms fade out
- **Transform**: Y-axis lift of 3px
- **Shadow**: Enhanced shadow `0 8px 16px rgba(0, 0, 0, 0.1)`
- **Desktop Only**: Hover effects only apply on devices with hover capability

## Accessibility

The component includes several accessibility features:

1. **Semantic HTML**: Uses native `<button>` element
2. **Focus Management**: 
   - Focus-visible ring with 2px primary color
   - Ring offset of 2px for spacing
   - Visible on keyboard navigation
3. **Reduced Motion**: Respects user's motion preferences
   - If `prefers-reduced-motion: reduce` is set, animations are skipped
   - Click handler still functions normally
4. **Disabled State**: 
   - Proper `disabled` attribute handling
   - Pointer events disabled
   - Visual opacity indication
5. **Ref Forwarding**: Can be used with `React.forwardRef`

## Testing

Tests are located at:
```
frontend/tests/components/common/button-with-ripple.test.tsx
```

Run tests with:
```bash
npm run test:run -- button-with-ripple.test.tsx
```

The test suite includes:
- Rendering tests
- Variant and size styling
- Click handler functionality
- Disabled state behavior
- Ripple element creation
- Hover effect triggers
- Reduced motion support
- Ref forwarding
- Custom className application
- Focus ring styles

## Browser Support

- **Chrome/Edge**: 90+
- **Firefox**: 88+
- **Safari**: 14+
- **Mobile browsers**: iOS Safari 14+, Chrome Mobile 90+

## Dependencies

- **React**: 19.2.8+
- **GSAP**: 3.15.1+ (for animations)
- **Tailwind CSS**: 4.3.4+ (for styling)

## Demo

A demo component is available at:
```
frontend/components/common/buttons/button-with-ripple.demo.tsx
```

Shows all variants, sizes, states, and features with descriptions.

## Performance Considerations

1. **GSAP Animation**: Uses GSAP's optimized animation engine for smooth 60fps performance
2. **No Layout Thrashing**: Animations use `transform` and `opacity` properties only
3. **Ref-Based State**: Uses refs for animation tracking to avoid unnecessary re-renders
4. **Ripple Cleanup**: Automatically removes ripple elements after animation completes
5. **Event Delegation**: Mouse events use standard React event handling

## Customization

### Changing Ripple Color
To modify ripple color, edit the className in the ripple div:
```tsx
className="absolute rounded-full bg-white/40"  // Change opacity or color here
```

### Adjusting Animation Duration
Modify the GSAP animation configuration:
```tsx
duration: 0.3,  // Change to desired duration in seconds
```

### Changing Scale Amount
Modify the scale in press animation:
```tsx
scale: 0.95,  // Change to desired scale (0.9, 0.98, etc.)
```

## Known Limitations

1. **Multiple Ripples**: Can have multiple ripple animations simultaneously, which is intentional for Material Design
2. **Touch Devices**: Hover effects don't apply on touch devices (by design)
3. **Shadow Restoration**: Initial shadow is calculated from inline styles, may need adjustment in complex themes

## Contributing

When modifying this component:

1. Keep animations smooth and performant
2. Maintain accessibility features
3. Update tests when adding new functionality
4. Test on multiple browsers and devices
5. Verify disabled state handling
6. Check reduced motion support

## Related Components

- `Button` (UI component): Standard button without ripple
- `ButtonGroup` (if available): For button grouping

## References

- [Material Design - Buttons](https://material.io/components/buttons)
- [GSAP Documentation](https://gsap.com/)
- [WAI-ARIA Button Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/)
