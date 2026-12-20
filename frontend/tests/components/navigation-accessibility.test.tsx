import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MobileNav } from '@/components/layout/mobile-nav';
import { SidebarNavigation } from '@/components/layout/sidebar-navigation';
import { BottomTabBar } from '@/components/layout/bottom-tab-bar';
let pathname = '/home';
let overrides: Record<string, string> = {};
vi.mock('next/navigation', () => ({ usePathname: () => pathname }));
vi.mock('@/lib/hooks/use-section-tiers', () => ({ useSectionTierOverrides: () => overrides }));
vi.mock('next/link', () => ({ default: ({ children, href, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => <a href={href} {...rest}>{children}</a> }));
const sessionState: { user: unknown } = { user: null };
vi.mock('@/features/auth/hooks/use-session', () => ({ useSession: () => ({ user: sessionState.user, logoutUser: vi.fn(), refresh: vi.fn() }) }));
afterEach(() => {
  sessionState.user = null;
  pathname = "/home";
  overrides = {};
  cleanup();
});

describe('mobile navigation', () => {
  it('traps focus, closes with Escape, and restores focus/body scrolling', () => {
    const originalOverflow = document.body.style.overflow;
    render(<MobileNav />);
    const trigger = screen.getByRole('button', { name: 'Open navigation' });
    fireEvent.click(trigger);
    const drawer = screen.getByRole('dialog', { name: 'Navigation menu' });
    const links = within(drawer).getAllByRole('link');
    expect(document.body.style.overflow).toBe('hidden');
    expect(document.documentElement).toHaveClass('drawer-open');
    expect(document.body).toHaveClass('drawer-open');
    const last = links[links.length - 1];
    last.focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(links[0]).toHaveFocus();
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(last).toHaveFocus();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
    expect(document.body.style.overflow).toBe(originalOverflow);
    expect(document.documentElement).not.toHaveClass('drawer-open');
    expect(document.body).not.toHaveClass('drawer-open');
  });
  it('announces empty results and hides signed-in destinations for guests', () => {
    render(<MobileNav />);
    fireEvent.click(screen.getByRole('button', { name: 'Open navigation' }));
    expect(screen.queryByRole('link', { name: /Profile/ })).not.toBeInTheDocument();
    fireEvent.change(screen.getByRole('searchbox', { name: 'Filter navigation' }), { target: { value: 'no-match-xyz' } });
    expect(screen.getByRole('status')).toHaveTextContent('No destinations match');
    fireEvent.click(screen.getByRole('button', { name: 'Clear navigation filter' }));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});

describe('sidebar navigation', () => {
  it('keeps a section label available after collapsing it', () => {
    // Secondary groups start folded and retain their accessible headings.
    sessionState.user = { id: 'u1', email: 't@e.com', fullName: 'Test User', role: 'member' };
    render(<SidebarNavigation />);
    fireEvent.click(screen.getByRole('button', { name: 'Expand Curriculum' }));
    const toggle = screen.getByRole('button', { name: 'Collapse Curriculum' });
    const name = toggle.getAttribute('aria-label')!.replace('Collapse ', '');
    fireEvent.click(toggle);
    expect(screen.getByRole('button', { name: `Expand ${name}` })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('button', { name: `Expand ${name}` })).toHaveTextContent(name);
  });
});

describe('study navigation', () => {
  it('shows five ordered destinations and selects Learn for practice results', () => {
    sessionState.user = { role: 'plus' };
    pathname = '/practice/mistakes';
    render(<BottomTabBar />);
    const tabs = screen.getAllByRole('link');
    expect(tabs.map(tab => tab.textContent)).toEqual(['Home', 'Learn', 'AI Tools', 'Community', 'My Space']);
    expect(tabs.filter(tab => tab.getAttribute('aria-current'))).toEqual([tabs[1]]);
  });

  it('selects Community on a nested post without also activating AI Tools', () => {
    sessionState.user = { role: 'plus' };
    pathname = '/ai/community/posts/123';
    render(<SidebarNavigation collapsed />);
    expect(screen.getByRole('link', { name: 'Community' })).toHaveAttribute('aria-current', 'location');
    expect(screen.getByRole('link', { name: 'AI Tools' })).not.toHaveAttribute('aria-current');
  });

  it('searches folded groups and never reveals an owner destination to students', () => {
    sessionState.user = { role: 'plus' };
    render(<MobileNav />);
    fireEvent.click(screen.getByRole('button', { name: 'Open navigation' }));
    const filter = screen.getByRole('searchbox', { name: 'Filter navigation' });
    fireEvent.change(filter, { target: { value: 'mistake' } });
    expect(screen.getByRole('link', { name: /mistake bank/i })).toHaveAttribute('href', '/practice/mistakes');
    fireEvent.change(filter, { target: { value: '/owner' } });
    expect(screen.getByRole('status')).toHaveTextContent('No destinations match');
  });

  it('updates both hidden tabs and locked rows when the section minimum changes', () => {
    sessionState.user = { role: 'plus' };
    overrides = { 'veer-studio': 'pro', 'progress-profile': 'pro' };
    const { rerender } = render(<><BottomTabBar /><SidebarNavigation /></>);
    expect(screen.queryByRole('link', { name: 'AI Tools' })).toBeNull();
    expect(screen.getByLabelText('My Space · Requires Pro')).toHaveAttribute('aria-disabled', 'true');
    overrides = {};
    rerender(<><BottomTabBar /><SidebarNavigation /></>);
    expect(screen.getAllByRole('link', { name: 'AI Tools' })).toHaveLength(2);
    expect(screen.getAllByRole('link', { name: 'My Space' })).toHaveLength(2);
  });
});
