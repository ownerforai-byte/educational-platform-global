# ModalAnimated Component

A smooth, accessible modal component with staggered backdrop blur and content scaling animations.

## Features

- **Smooth Entrance Animation**: Backdrop fades in with blur effect (200ms), content scales and fades with 50ms stagger
- **Smooth Exit Animation**: Reverse animation on close (150ms)
- **Respects User Preferences**: Automatically disables animations for users with `prefers-reduced-motion: reduce`
- **Body Scroll Lock**: Prevents body scroll when modal is open
- **Keyboard Support**: 
  - ESC key to close
  - Focus management within modal
- **Click-Outside to Close**: Optional backdrop click to close
- **Accessible**: ARIA labels, semantic HTML, focus indicators
- **Customizable**: Theme colors, blur amount, z-index, animations

## Usage

### Basic Modal

```tsx
import { ModalAnimated } from "@/components/common";
import { useState } from "react";

export function MyComponent() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button onClick={() => setIsOpen(true)}>Open Modal</button>

      <ModalAnimated
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Hello World"
      >
        <p>Modal content goes here</p>
      </ModalAnimated>
    </>
  );
}
```

### Using the Hook

```tsx
import { ModalAnimated, useModalAnimated } from "@/components/common";

export function MyComponent() {
  const { isOpen, open, close, toggle } = useModalAnimated();

  return (
    <>
      <button onClick={open}>Open</button>
      <button onClick={close}>Close</button>
      <button onClick={toggle}>Toggle</button>

      <ModalAnimated isOpen={isOpen} onClose={close}>
        <p>Content</p>
      </ModalAnimated>
    </>
  );
}
```

## Props

### ModalAnimated

```typescript
interface ModalAnimatedProps {
  /**
   * Whether the modal is open
   */
  isOpen: boolean;

  /**
   * Callback when modal should close (ESC key or backdrop click)
   */
  onClose: () => void;

  /**
   * Modal content
   */
  children: ReactNode;

  /**
   * Optional title shown in header
   * @default undefined
   */
  title?: ReactNode;

  /**
   * Optional CSS class for the modal content
   * @default ""
   */
  className?: string;

  /**
   * Whether to close on backdrop click
   * @default true
   */
  closeOnBackdropClick?: boolean;

  /**
   * Whether to show close button
   * @default true
   */
  showCloseButton?: boolean;

  /**
   * Z-index of the modal
   * @default 50
   */
  zIndex?: number;

  /**
   * Backdrop blur amount in pixels
   * @default 8
   */
  backdropBlur?: number;
}
```

### useModalAnimated Hook

```typescript
function useModalAnimated(initialOpen = false) {
  return {
    isOpen: boolean;
    open: () => void;
    close: () => void;
    toggle: () => void;
  };
}
```

## Animation Timing

- **Backdrop Fade-In**: 200ms (ease-out)
- **Backdrop Blur**: 200ms (ease-out)
- **Content Fade-In**: 200ms (ease-out), starts 50ms after backdrop
- **Content Scale**: 0.95 → 1.0, 200ms (ease-out), starts 50ms after backdrop
- **Close Animation**: 150ms reverse
- **Reduced Motion**: All animations disabled (<10ms)

## Customization

### Custom Styling

```tsx
<ModalAnimated
  isOpen={isOpen}
  onClose={onClose}
  title="Custom Modal"
  className="max-w-2xl bg-gradient-to-br from-background to-muted"
  backdropBlur={12}
  zIndex={100}
>
  <p>Content</p>
</ModalAnimated>
```

### No Close Button

```tsx
<ModalAnimated
  isOpen={isOpen}
  onClose={onClose}
  showCloseButton={false}
  closeOnBackdropClick={false}
>
  <p>Content</p>
</ModalAnimated>
```

### Form Modal

```tsx
<ModalAnimated
  isOpen={isOpen}
  onClose={onClose}
  title="Settings"
  className="max-w-md"
>
  <form onSubmit={handleSubmit} className="space-y-4">
    <input type="text" placeholder="Name" />
    <input type="email" placeholder="Email" />
    <button type="submit">Save</button>
  </form>
</ModalAnimated>
```

## Accessibility

- ✓ Semantic HTML (`<div role="dialog" aria-modal="true">`)
- ✓ ARIA labels for close button
- ✓ Backdrop marked as `aria-hidden="true"`
- ✓ Focus management within modal
- ✓ ESC key to close
- ✓ Respects `prefers-reduced-motion` preference
- ✓ Color contrast meets WCAG AA standards
- ✓ Keyboard-only navigation supported

## Testing

The component includes comprehensive tests covering:

- Rendering and visibility
- Animation timing
- User interactions (click, keyboard)
- Body scroll lock
- Accessibility attributes
- Edge cases (rapid open/close cycles)

Run tests with:

```bash
npm run test:run -- tests/components/common/modals/modal-animated.test.tsx
```

## Examples

See `modal-animated.examples.tsx` for complete working examples including:

- Basic modal
- Confirmation dialogs
- Form modals
- Multiple modals
- Custom styling
- Alert modals
- Staggered list content

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- iOS Safari 14+

The component uses standard CSS and React APIs with no external animation dependencies (except optional use of Tailwind classes).

## Performance

- No re-renders of parent component on modal open/close
- CSS transitions for smooth 60fps animations
- Minimal JavaScript overhead
- Lazy unmounting with proper cleanup
- Memory efficient with automatic scroll lock restoration

## Related Components

- `ModalAnimated`: This component (animated modal dialog)
- `ButtonWithRipple`: Button component with ripple effect
- `FormFieldAnimated`: Form field with floating label animation

## Migration from Other Modals

If migrating from another modal library:

```tsx
// Before (using other library)
<Modal isOpen={isOpen} onClose={onClose}>
  <ModalHeader>Title</ModalHeader>
  <ModalBody>Content</ModalBody>
</Modal>

// After (using ModalAnimated)
<ModalAnimated isOpen={isOpen} onClose={onClose} title="Title">
  Content
</ModalAnimated>
```

## Known Limitations

- Z-index stacking: Modal and backdrop z-index are relative to default 50 (modal = 50, backdrop = 51 for content)
- Animation timings are fixed and cannot be customized per instance
- No imperative API (all state must be managed externally)
- Max height of modal content is 90vh

## Future Enhancements

- Configurable animation durations
- Staggered children animation helpers
- Scroll behavior options (snap, center)
- Size variants (sm, md, lg, xl)
- Animation presets (slide, zoom, fade-only)
