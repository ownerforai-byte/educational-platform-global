# Form Components

## FormFieldAnimated

An animated form field component with floating labels, real-time validation feedback, and smooth state transitions.

### Features

- **Floating Label Animation**: Label smoothly floats up when the field is focused or has content
- **Real-time Validation**: Shows inline error messages on blur with optional live validation
- **Success Feedback**: Displays a green checkmark icon and success message on valid input
- **Smooth Transitions**: All state changes use smooth CSS transitions (200ms, ease-in-out)
- **Error Icons**: Red alert icon appears next to invalid inputs
- **Responsive**: Works seamlessly on all screen sizes
- **Accessible**: Proper label associations and semantic HTML

### Installation

The component is part of the common components package:

```typescript
import { FormFieldAnimated, type ValidationRule } from '@/components/common/forms';
```

### Basic Usage

```typescript
import { FormFieldAnimated } from '@/components/common/forms';

export function MyForm() {
  return (
    <FormFieldAnimated
      label="Email"
      name="email"
      type="email"
      placeholder="Enter your email"
    />
  );
}
```

### With Validation Rules

```typescript
import { FormFieldAnimated, type ValidationRule } from '@/components/common/forms';

const emailRules: ValidationRule[] = [
  {
    validate: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
    message: 'Please enter a valid email address',
  },
];

export function EmailForm() {
  return (
    <FormFieldAnimated
      label="Email"
      name="email"
      type="email"
      placeholder="Enter your email"
      validationRules={emailRules}
    />
  );
}
```

### With Multiple Validation Rules

```typescript
const passwordRules: ValidationRule[] = [
  {
    validate: (value) => value.length >= 8,
    message: 'Password must be at least 8 characters',
  },
  {
    validate: (value) => /[A-Z]/.test(value),
    message: 'Password must contain an uppercase letter',
  },
  {
    validate: (value) => /[0-9]/.test(value),
    message: 'Password must contain a number',
  },
];

<FormFieldAnimated
  label="Password"
  name="password"
  type="password"
  placeholder="Enter a strong password"
  validationRules={passwordRules}
/>
```

### With Validation Callback

```typescript
const [isValid, setIsValid] = React.useState(false);

<FormFieldAnimated
  label="Username"
  name="username"
  type="text"
  validationRules={usernameRules}
  onValidationChange={(valid, errors) => {
    setIsValid(valid);
    console.log('Validation errors:', errors);
  }}
/>
```

### Props

#### FormFieldAnimatedProps

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `label` | `string` | Yes | Label text that floats above the input |
| `name` | `string` | Yes | Input field name attribute |
| `type` | `string` | No | Input type (default: "text") |
| `placeholder` | `string` | No | Placeholder text |
| `validationRules` | `ValidationRule[]` | No | Array of validation rules to apply |
| `onValidationChange` | `(isValid: boolean, errors: string[]) => void` | No | Callback when validation state changes |
| `className` | `string` | No | Additional CSS classes for the container |
| `value` | `string \| number \| readonly string[]` | No | Input value (for controlled component) |
| `onChange` | `(e: ChangeEvent<HTMLInputElement>) => void` | No | Change event handler |
| `onFocus` | `(e: FocusEvent<HTMLInputElement>) => void` | No | Focus event handler |
| `onBlur` | `(e: FocusEvent<HTMLInputElement>) => void` | No | Blur event handler |
| `disabled` | `boolean` | No | Whether the input is disabled |

All standard HTML input attributes are also supported (e.g., `autoComplete`, `required`, `aria-describedby`).

#### ValidationRule

```typescript
interface ValidationRule {
  validate: (value: string) => boolean;
  message: string;
}
```

- **validate**: Function that returns `true` if the value is valid
- **message**: Error message to display if validation fails

### Validation Behavior

#### Untouched State
- Validation rules are not enforced until the field is blurred
- Errors are not shown while typing
- This provides a better user experience by not showing errors prematurely

#### Touched State
- After the first blur, the field enters "touched" state
- Validation runs both on change and blur
- Errors appear immediately as the user types
- Success message shows when all validations pass

#### Success State
- Shows a green checkmark icon when the field is valid
- Displays "Looks good!" message below the input
- Only appears after the field has been touched and contains content

### Visual States

#### Default State
- Label is positioned inside the input (placeholder style)
- Border is in neutral color

#### Focused State
- Label floats up and scales to smaller size
- Border color changes to primary
- Ring color is primary

#### Invalid State (After Blur)
- Label remains floating
- Border color changes to destructive (red)
- Error messages appear below the input
- Alert icon shows next to the input

#### Valid State (After Blur)
- Label remains floating
- Border color remains primary
- Green checkmark icon appears
- Success message shows "Looks good!"

### Styling

The component uses Tailwind CSS for styling and respects the design system:

- **Colors**: Uses design tokens from `tailwind.config.ts`
- **Transitions**: 200ms with ease-in-out timing
- **Spacing**: Consistent with the design system
- **Typography**: Uses system font stack

### Accessibility

The component is fully accessible:

- Proper label association with `htmlFor` attribute
- Semantic HTML structure
- ARIA attributes support
- Clear error messages
- Visual feedback for validation states
- Respects disabled state

### Examples

See `form-field-animated.example.tsx` for comprehensive examples including:

- Email validation
- Password strength validation
- Username validation
- Phone number validation
- Form submission with validation

### Testing

The component includes comprehensive tests covering:

- Floating label animations
- Real-time validation
- Success state display
- Border color transitions
- Accessibility features
- Smooth transitions
- Form integration

Run tests with:

```bash
npm run test:run -- tests/components/common/forms/form-field-animated.test.tsx
```

### Browser Support

The component works in all modern browsers that support:

- CSS Transitions
- CSS Flexbox
- ES6+ JavaScript
- React 19+

### Performance

- Uses React hooks for minimal re-renders
- CSS transitions for smooth animations (no JavaScript animations)
- Memoized validation callbacks
- Efficient state management

### Common Patterns

#### Email Input
```typescript
const emailRules: ValidationRule[] = [
  {
    validate: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
    message: 'Invalid email address',
  },
];
```

#### Required Field
```typescript
const requiredRule: ValidationRule[] = [
  {
    validate: (v) => v.trim().length > 0,
    message: 'This field is required',
  },
];
```

#### Length Validation
```typescript
const lengthRule: ValidationRule[] = [
  {
    validate: (v) => v.length >= 10 && v.length <= 50,
    message: 'Must be between 10 and 50 characters',
  },
];
```

#### Regex Pattern
```typescript
const alphanumericRule: ValidationRule[] = [
  {
    validate: (v) => /^[a-zA-Z0-9]+$/.test(v),
    message: 'Only alphanumeric characters allowed',
  },
];
```

### Troubleshooting

#### Label doesn't float
Make sure the input has focus or content. The label only floats when the field is focused or has a value.

#### Validation doesn't show
- Check that validation rules are provided
- Remember that validation only shows after blur in untouched state
- After touching the field, validation shows on change

#### Styling issues
Ensure Tailwind CSS is properly configured and the component is wrapped in proper dark mode context if needed.

### Migration from Standard Input

If migrating from the standard `Input` component:

```typescript
// Before
<Input 
  placeholder="Email" 
  type="email"
/>

// After
<FormFieldAnimated 
  label="Email" 
  name="email"
  type="email"
  validationRules={emailRules}
/>
```

### Best Practices

1. **Always provide a label** - The floating label is a key feature of this component
2. **Use meaningful validation messages** - Help users understand what's wrong
3. **Keep validation rules focused** - One rule per validation concern
4. **Handle the onValidationChange callback** - Use it to manage form-level validation state
5. **Test thoroughly** - Especially validation edge cases
6. **Provide helpful placeholders** - Use placeholders as format hints (e.g., "user@example.com")
