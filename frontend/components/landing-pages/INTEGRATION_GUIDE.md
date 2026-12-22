# Integration Guide: Home Public Pro Landing Page

## Quick Start

### 1. Import the Component

```typescript
// In your app or route file
import HomePublicPro from '@/components/landing-pages/home-public-pro';

export default function LandingPage() {
  return <HomePublicPro />;
}
```

### 2. Create a Route (Next.js App Router)

Create the file `frontend/app/(marketing)/landing/page.tsx`:

```typescript
import HomePublicPro from '@/components/landing-pages/home-public-pro';

export const metadata = {
  title: 'Master Your Curriculum | Ravikishan\'s Platform',
  description: 'AI-powered study platform for India\'s top students. Classes 6-12, all subjects, complete prep for board exams & entrance tests.',
  openGraph: {
    title: 'Master Your Curriculum | Ravikishan\'s Platform',
    description: 'Join 50,000+ students mastering their curriculum.',
    url: 'https://platform.example.com/landing',
    type: 'website',
  },
};

export default function LandingPage() {
  return <HomePublicPro />;
}
```

### 3. Link to the Landing Page

Add to your navigation:

```typescript
// frontend/lib/navigation.ts
export const NAV_SECTIONS = [
  // ... existing sections
  {
    id: 'landing',
    slug: 'landing',
    title: 'Pro Landing',
    href: '/landing',
    minLevel: 'visitor',
  },
];
```

## Customization

### A. Update All CTA Links

The component has the following CTAs with placeholder `#` hrefs:

1. **Hero Section** (2 buttons):
   ```tsx
   // Line ~87: "Start Free Trial"
   <button onClick={() => router.push('/signup')}>
   
   // Line ~92: "Watch Demo"
   <button onClick={() => window.open('https://youtube.com/...')}>
   ```

2. **Features Cards** (4 cards):
   ```tsx
   // Lines ~186-189: "Explore →" links
   href="/labs"           // Labs & Visualizations
   href="/practice"       // Practice & Progress
   href="/materials"      // Study Materials
   href="/community"      // Community & Support
   ```

3. **Final CTA**:
   ```tsx
   // Line ~460: "Sign Up Free"
   onClick={() => router.push('/auth/signup')}
   ```

4. **Footer Links**:
   ```tsx
   // Update all Link href="#" to actual routes
   href="/about"
   href="/blog"
   href="/contact"
   href="/privacy"
   href="/terms"
   ```

### B. Update Content

**Hero Section Headlines** (~Line 65):
```tsx
<h1>
  Master Your Curriculum.
  Transform Your Future.
</h1>

<p>
  AI-powered study platform for India's top students...
</p>
```

**Value Props** (~Line 118-130):
```tsx
const cards = [
  {
    title: 'Complete Curriculum',
    description: 'Every topic from Class 6 to 12...',
  },
  // Update descriptions for your platform
];
```

**Features** (~Line 183-193):
```tsx
const features = [
  {
    title: 'Labs & Visualizations',
    description: 'Interactive 3D labs...',
    href: '/your-route',
  },
  // Update with your actual features
];
```

**Testimonials** (~Line 262-285):
```tsx
// Update student names, achievements, and quotes
<p>"I improved my board exam score..."</p>
<p className="font-semibold text-slate-900">Student Name</p>
<p className="text-sm text-slate-600">Class 12, Subject Achievement</p>
```

**FAQ Items** (~Line 391-421):
```tsx
const faqs: FAQItem[] = [
  {
    question: 'What subjects are covered?',
    answer: 'We cover all six subjects...',
  },
  // Update answers for your platform
];
```

### C. Update Colors & Branding

If your brand colors differ from indigo/purple:

```tsx
// Search and replace color classes:
// from-indigo-600 → from-your-primary
// to-purple-600 → to-your-secondary
// bg-blue-50 → bg-your-light-primary
// text-indigo-600 → text-your-primary
```

**Example for different palette:**
```tsx
// If your brand is teal/emerald:
<div className="bg-gradient-to-br from-teal-600 to-emerald-600">
  {/* content */}
</div>
```

### D. Add Analytics Tracking

```typescript
'use client';

import { useCallback } from 'react';

function HeroSection() {
  const handleCTA = useCallback((buttonName: string) => {
    // Track with your analytics provider
    window.gtag?.event('cta_click', {
      location: 'hero',
      cta_name: buttonName,
    });
  }, []);

  return (
    <button onClick={() => {
      handleCTA('start_trial');
      router.push('/signup');
    }}>
      Start Free Trial
    </button>
  );
}
```

### E. Add Form Integration

Replace buttons with form submission:

```typescript
import { useState } from 'react';

function FinalCTASection() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      
      // Handle success
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSignup}>
      <input 
        type="email" 
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="your@email.com"
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Signing up...' : 'Sign Up Free'}
      </button>
    </form>
  );
}
```

### F. Add Newsletter Signup to Footer

```typescript
// In Footer component
<div className="lg:col-span-1">
  <h4 className="text-white font-bold mb-4">Newsletter</h4>
  <input 
    type="email"
    placeholder="Enter your email"
    className="w-full px-3 py-2 rounded bg-slate-800 text-white"
  />
  <button className="mt-2 w-full bg-indigo-600 hover:bg-indigo-700">
    Subscribe
  </button>
</div>
```

## Deployment

### 1. Build & Test Locally

```bash
cd frontend
npm run build
npm run start
```

Navigate to your landing page route and test:
- ✅ All sections render
- ✅ Animations play smoothly
- ✅ Dark mode works
- ✅ Responsive on mobile
- ✅ All links work (update if still `#`)

### 2. Test on Different Devices

- Desktop (1920px)
- Tablet (768px)
- Mobile (375px)

### 3. Performance Check

Run Lighthouse audit:
```bash
npm run audit:lighthouse
```

Target metrics:
- Performance: > 90
- Accessibility: > 95
- Best Practices: > 90
- SEO: > 95

### 4. Deploy

```bash
# Build for production
npm run build

# Deploy using your provider
vercel deploy
# or
npm run deploy
```

## Common Issues & Solutions

### Issue: Tailwind classes not applying

**Solution**: Ensure `frontend/tailwind.config.ts` includes the landing-pages path:
```typescript
content: [
  "./app/**/*.{ts,tsx}",
  "./components/**/*.{ts,tsx}",  // ✅ Includes landing-pages
  "./features/**/*.{ts,tsx}",
  "./lib/**/*.{ts,tsx}"
],
```

### Issue: Icons not showing

**Solution**: Ensure `lucide-react` is installed:
```bash
npm install lucide-react
```

### Issue: Animations not working

**Solution**: Check if animations are disabled in browser DevTools. The component uses standard CSS animations that should work in all modern browsers.

### Issue: Dark mode not toggling

**Solution**: Ensure your app layout includes the dark mode provider:
```tsx
<html className={dark ? 'dark' : ''}>
  {/* content */}
</html>
```

### Issue: Links to undefined routes

**Solution**: Update all navigation links to match your actual routes. Search for `href="#"` and replace with real paths.

## Performance Optimization

### 1. Lazy Load Non-Critical Sections

```typescript
import dynamic from 'next/dynamic';

const PricingSection = dynamic(() => 
  import('./pricing-section'), 
  { loading: () => <div>Loading...</div> }
);

export default function HomePublicPro() {
  return (
    <>
      <HeroSection />
      <ValuePropositionSection />
      <PricingSection />
    </>
  );
}
```

### 2. Add Image Optimization (if adding images)

```typescript
import Image from 'next/image';

<Image
  src="/testimonial-avatar.jpg"
  alt="Student Name"
  width={48}
  height={48}
  className="rounded-full"
/>
```

### 3. Enable Preload for Critical Resources

```typescript
// In your page metadata
<link rel="preload" as="font" href="/font.woff2" />
```

## SEO Optimization

### Add Structured Data

```typescript
export const metadata = {
  // ... existing metadata
  
  structuredData: {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: "Ravikishan's Platform",
    description: 'AI-powered study platform for India\'s top students',
    url: 'https://platform.example.com',
    logo: 'https://platform.example.com/logo.png',
    sameAs: [
      'https://facebook.com/...',
      'https://twitter.com/...',
    ],
  },
};
```

### Add Meta Tags

```typescript
export const metadata = {
  title: 'Master Your Curriculum | Ravikishan\'s Platform',
  description: 'AI-powered study platform for Classes 6-12. Learn with Verner AI, track your progress, ace board exams & entrance tests.',
  keywords: ['study platform', 'board exams', 'AI tutor', 'NEB syllabus'],
  robots: 'index, follow',
  canonical: 'https://platform.example.com/landing',
};
```

## Support & Troubleshooting

For issues or questions:

1. Check the README.md in this directory
2. Review the DESIGN_BRIEF.md for original requirements
3. Test with browser DevTools (responsive mode, dark mode toggle)
4. Verify all Tailwind classes are in your config
5. Check console for JavaScript errors

---

**Last Updated**: 2024
**Integration Version**: 1.0.0
