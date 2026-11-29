# Navigation Feature

This feature contains all navigation-related components for the Ravikisan's Platform.

## Components

### Header (`components/header.tsx`)

A professional fixed header component that stays at the top of the page while scrolling.

**Features:**
- Fixed position at top of viewport (`fixed top-0 left-0 right-0`)
- High z-index (`z-50`) to stay above page content
- Full-width responsive layout
- Logo and brand name on the left (responsive: brand name hidden on mobile)
- Navigation area placeholder on the right (shown on desktop with `md:flex`, hidden on mobile)
- Professional styling with:
  - Subtle border bottom
  - Backdrop blur effect for glass-morphism
  - Smooth hover transitions
  - Gradient logo background
  - Proper spacing and typography

**Responsive Behavior:**
- **Mobile** (`< md`): Shows only logo icon, hides brand name and navigation area
- **Small screens** (`sm+`): Shows logo icon + brand name, still hides navigation
- **Desktop** (`md+`): Shows full header with logo, brand name, and navigation area

**Navigation Area Placeholder:**
The right-side navigation area is currently empty and ready for navigation items to be added in Task 7. It has proper styling and structure to accommodate:
- Navigation links
- Action buttons
- Utility controls

**Usage:**
```tsx
import { Header } from "@/features/navigation";

export default function Layout() {
  return (
    <>
      <Header />
      {/* Page content */}
    </>
  );
}
```

## Directory Structure

```
frontend/features/navigation/
├── components/
│   ├── header.tsx          # Main header component
│   └── header.test.tsx     # Component tests
├── index.ts                # Public exports
└── README.md               # This file
```

## Styling System

The component uses Tailwind CSS classes aligned with the platform's design system:

- **Colors**: Uses CSS variables from the design system (primary, background, border, etc.)
- **Spacing**: Consistent padding and gaps using Tailwind spacing scale
- **Shadows**: Custom elevation shadows from the platform theme
- **Responsive Prefixes**: `sm:`, `md:`, `lg:` for responsive behavior
- **Dark Mode**: Fully supported through CSS variables

## Notes for Future Development

- Task 7 will add navigation items to the right-side navigation area
- The component maintains semantic HTML with proper ARIA labels
- Logo uses Atom icon from lucide-react (consistent with existing platform design)
- Border and backdrop blur classes create the modern glass-morphism effect seen in the existing app-shell
