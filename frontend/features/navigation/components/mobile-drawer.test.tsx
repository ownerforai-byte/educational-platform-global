import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MobileDrawer } from "./mobile-drawer";

/**
 * Task 8: Mobile Hamburger Menu + Drawer Tests
 * 
 * Tests for the MobileDrawer component:
 * - Hamburger icon visibility on mobile
 * - Drawer opens on hamburger click
 * - Drawer closes on close button click
 * - Drawer closes on backdrop click
 * - Drawer closes on escape key
 * - All 6 navigation items visible in drawer
 * - Smooth animations and transitions
 */

describe("MobileDrawer Component", () => {
  // Mock matchMedia for responsive breakpoint testing
  const mockMatchMedia = (matches: boolean) => {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query) => ({
        matches,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  };

  beforeEach(() => {
    // Reset body overflow
    document.body.style.overflow = "";
  });

  afterEach(() => {
    document.body.style.overflow = "";
  });

  it("renders hamburger icon", () => {
    render(<MobileDrawer />);
    const hamburger = screen.getByLabelText("Open navigation menu");
    expect(hamburger).toBeInTheDocument();
  });

  it("hamburger icon is hidden on desktop with md:hidden class", () => {
    render(<MobileDrawer />);
    const hamburger = screen.getByLabelText("Open navigation menu");
    expect(hamburger).toHaveClass("md:hidden");
  });

  it("opens drawer when hamburger is clicked", async () => {
    render(<MobileDrawer />);
    const hamburger = screen.getByLabelText("Open navigation menu");
    
    fireEvent.click(hamburger);
    
    await waitFor(() => {
      expect(screen.getByRole("navigation", { name: /mobile navigation/i })).toBeInTheDocument();
    });
  });

  it("displays all 6 navigation items in drawer", async () => {
    render(<MobileDrawer />);
    const hamburger = screen.getByLabelText("Open navigation menu");
    
    fireEvent.click(hamburger);
    
    await waitFor(() => {
      expect(screen.getByText("Home")).toBeInTheDocument();
      expect(screen.getByText("Learn")).toBeInTheDocument();
      expect(screen.getByText("Features")).toBeInTheDocument();
      expect(screen.getByText("Plans")).toBeInTheDocument();
      expect(screen.getByText("Contact")).toBeInTheDocument();
      expect(screen.getByText("Sign In")).toBeInTheDocument();
    });
  });

  it("closes drawer when close button is clicked", async () => {
    render(<MobileDrawer />);
    const hamburger = screen.getByLabelText("Open navigation menu");
    
    fireEvent.click(hamburger);
    
    await waitFor(() => {
      expect(screen.getByRole("navigation")).toBeInTheDocument();
    });
    
    const closeButton = screen.getByLabelText("Close navigation menu");
    fireEvent.click(closeButton);
    
    await waitFor(() => {
      expect(screen.queryByRole("navigation", { name: /mobile navigation/i })).not.toBeInTheDocument();
    });
  });

  it("closes drawer when backdrop is clicked", async () => {
    render(<MobileDrawer />);
    const hamburger = screen.getByLabelText("Open navigation menu");
    
    fireEvent.click(hamburger);
    
    await waitFor(() => {
      expect(screen.getByRole("navigation")).toBeInTheDocument();
    });
    
    const backdrop = document.querySelector("[aria-hidden='true']") as HTMLElement;
    if (backdrop) {
      fireEvent.click(backdrop);
      
      await waitFor(() => {
        expect(screen.queryByRole("navigation", { name: /mobile navigation/i })).not.toBeInTheDocument();
      });
    }
  });

  it("closes drawer when escape key is pressed", async () => {
    render(<MobileDrawer />);
    const hamburger = screen.getByLabelText("Open navigation menu");
    
    fireEvent.click(hamburger);
    
    await waitFor(() => {
      expect(screen.getByRole("navigation")).toBeInTheDocument();
    });
    
    fireEvent.keyDown(document, { key: "Escape" });
    
    await waitFor(() => {
      expect(screen.queryByRole("navigation", { name: /mobile navigation/i })).not.toBeInTheDocument();
    });
  });

  it("prevents body scroll when drawer is open", async () => {
    render(<MobileDrawer />);
    const hamburger = screen.getByLabelText("Open navigation menu");
    
    expect(document.body.style.overflow).toBe("");
    
    fireEvent.click(hamburger);
    
    await waitFor(() => {
      expect(document.body.style.overflow).toBe("hidden");
    });
  });

  it("restores body scroll when drawer closes", async () => {
    render(<MobileDrawer />);
    const hamburger = screen.getByLabelText("Open navigation menu");
    
    fireEvent.click(hamburger);
    
    await waitFor(() => {
      expect(document.body.style.overflow).toBe("hidden");
    });
    
    const closeButton = screen.getByLabelText("Close navigation menu");
    fireEvent.click(closeButton);
    
    await waitFor(() => {
      expect(document.body.style.overflow).toBe("");
    });
  });

  it("drawer has correct styling for slide animation from left", async () => {
    render(<MobileDrawer />);
    const hamburger = screen.getByLabelText("Open navigation menu");
    
    fireEvent.click(hamburger);
    
    await waitFor(() => {
      const drawer = screen.getByRole("navigation", { name: /mobile navigation/i });
      expect(drawer).toHaveClass("fixed");
      expect(drawer).toHaveClass("inset-y-0");
      expect(drawer).toHaveClass("left-0");
      expect(drawer).toHaveClass("z-50");
      expect(drawer).toHaveClass("translate-x-0");
    });
  });

  it("drawer has correct width constraints", async () => {
    render(<MobileDrawer />);
    const hamburger = screen.getByLabelText("Open navigation menu");
    
    fireEvent.click(hamburger);
    
    await waitFor(() => {
      const drawer = screen.getByRole("navigation");
      expect(drawer).toHaveClass("w-[80%]");
      expect(drawer).toHaveClass("max-w-xs");
    });
  });

  it("backdrop has fade animation", async () => {
    render(<MobileDrawer />);
    const hamburger = screen.getByLabelText("Open navigation menu");
    
    fireEvent.click(hamburger);
    
    await waitFor(() => {
      const backdrop = document.querySelector("[aria-hidden='true']");
      expect(backdrop).toHaveClass("animate-in");
      expect(backdrop).toHaveClass("fade-in");
      expect(backdrop).toHaveClass("duration-200");
    });
  });

  it("navigation items are links with proper hrefs", async () => {
    render(<MobileDrawer />);
    const hamburger = screen.getByLabelText("Open navigation menu");
    
    fireEvent.click(hamburger);
    
    await waitFor(() => {
      const homeLink = screen.getByRole("link", { name: /home/i });
      expect(homeLink).toHaveAttribute("href", "/home");
    });
  });
});
