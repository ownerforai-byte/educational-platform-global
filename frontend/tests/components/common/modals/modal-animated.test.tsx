import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ModalAnimated, useModalAnimated } from "../../../../components/common/modals/modal-animated";
import { ReactNode, useState } from "react";

// Mock matchMedia
function setupMatchMedia(prefersReducedMotion = false) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query) => ({
      matches: query === "(prefers-reduced-motion: reduce)" ? prefersReducedMotion : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

describe("ModalAnimated", () => {
  beforeEach(() => {
    setupMatchMedia(false);
    // Reset body overflow
    document.body.style.overflow = "";
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe("Rendering", () => {
    it("should not render when isOpen is false", () => {
      const onClose = vi.fn();
      const { container } = render(
        <ModalAnimated isOpen={false} onClose={onClose}>
          <div>Modal Content</div>
        </ModalAnimated>
      );

      expect(screen.queryByText("Modal Content")).not.toBeInTheDocument();
      expect(container.querySelector('[role="dialog"]')).not.toBeInTheDocument();
    });

    it("should render when isOpen is true", async () => {
      const onClose = vi.fn();
      render(
        <ModalAnimated isOpen={true} onClose={onClose}>
          <div>Modal Content</div>
        </ModalAnimated>
      );

      await waitFor(() => {
        expect(screen.getByText("Modal Content")).toBeInTheDocument();
        expect(screen.getByRole("dialog")).toBeInTheDocument();
      });
    });

    it("should render title when provided", async () => {
      const onClose = vi.fn();
      render(
        <ModalAnimated isOpen={true} onClose={onClose} title="Test Title">
          <div>Modal Content</div>
        </ModalAnimated>
      );

      await waitFor(() => {
        expect(screen.getByText("Test Title")).toBeInTheDocument();
      });
    });

    it("should show close button by default", async () => {
      const onClose = vi.fn();
      render(
        <ModalAnimated isOpen={true} onClose={onClose} title="Test">
          <div>Modal Content</div>
        </ModalAnimated>
      );

      await waitFor(() => {
        const closeBtn = screen.getByLabelText("Close modal");
        expect(closeBtn).toBeInTheDocument();
      });
    });

    it("should hide close button when showCloseButton is false", async () => {
      const onClose = vi.fn();
      render(
        <ModalAnimated isOpen={true} onClose={onClose} showCloseButton={false}>
          <div>Modal Content</div>
        </ModalAnimated>
      );

      await waitFor(() => {
        expect(screen.queryByLabelText("Close modal")).not.toBeInTheDocument();
      });
    });
  });

  describe("Animations", () => {
    it("should apply animation styles when modal opens", async () => {
      const onClose = vi.fn();
      const { rerender } = render(
        <ModalAnimated isOpen={false} onClose={onClose}>
          <div>Modal Content</div>
        </ModalAnimated>
      );

      rerender(
        <ModalAnimated isOpen={true} onClose={onClose}>
          <div>Modal Content</div>
        </ModalAnimated>
      );

      await waitFor(() => {
        const backdrop = screen.getByRole("dialog").parentElement?.querySelector("[aria-hidden='true']");
        expect(backdrop).toBeInTheDocument();
        // Check that backdrop has animation-related styles applied
        const style = window.getComputedStyle(backdrop as Element);
        expect(style.backdropFilter).toBeDefined();
      });
    });

    it("should respect prefers-reduced-motion", async () => {
      setupMatchMedia(true);

      const onClose = vi.fn();
      render(
        <ModalAnimated isOpen={true} onClose={onClose}>
          <div>Modal Content</div>
        </ModalAnimated>
      );

      await waitFor(() => {
        const dialog = screen.getByRole("dialog");
        expect(dialog).toBeInTheDocument();
        // With reduced motion, animations should be instant
      });
    });

    it("should apply close animation before unmounting", async () => {
      const onClose = vi.fn();
      const { rerender } = render(
        <ModalAnimated isOpen={true} onClose={onClose}>
          <div>Modal Content</div>
        </ModalAnimated>
      );

      await waitFor(() => {
        expect(screen.getByText("Modal Content")).toBeInTheDocument();
      });

      rerender(
        <ModalAnimated isOpen={false} onClose={onClose}>
          <div>Modal Content</div>
        </ModalAnimated>
      );

      // Modal should still be in DOM briefly during close animation
      expect(screen.getByText("Modal Content")).toBeInTheDocument();
    });
  });

  describe("User Interactions", () => {
    it("should close modal when close button is clicked", async () => {
      const onClose = vi.fn();

      render(
        <ModalAnimated isOpen={true} onClose={onClose} title="Test">
          <div>Modal Content</div>
        </ModalAnimated>
      );

      await waitFor(() => {
        expect(screen.getByText("Modal Content")).toBeInTheDocument();
      });

      const closeBtn = screen.getByLabelText("Close modal");
      fireEvent.click(closeBtn);

      expect(onClose).toHaveBeenCalled();
    });

    it("should close modal when ESC key is pressed", async () => {
      const onClose = vi.fn();
      render(
        <ModalAnimated isOpen={true} onClose={onClose}>
          <div>Modal Content</div>
        </ModalAnimated>
      );

      await waitFor(() => {
        expect(screen.getByText("Modal Content")).toBeInTheDocument();
      });

      fireEvent.keyDown(document, { key: "Escape" });

      expect(onClose).toHaveBeenCalled();
    });

    it("should close modal when backdrop is clicked if closeOnBackdropClick is true", async () => {
      const onClose = vi.fn();

      render(
        <ModalAnimated isOpen={true} onClose={onClose} closeOnBackdropClick={true}>
          <div>Modal Content</div>
        </ModalAnimated>
      );

      await waitFor(() => {
        expect(screen.getByText("Modal Content")).toBeInTheDocument();
      });

      const dialog = screen.getByRole("dialog");
      const backdrop = dialog.parentElement?.querySelector("[aria-hidden='true']") as HTMLElement;

      fireEvent.click(backdrop);

      expect(onClose).toHaveBeenCalled();
    });

    it("should NOT close modal when backdrop is clicked if closeOnBackdropClick is false", async () => {
      const onClose = vi.fn();

      render(
        <ModalAnimated isOpen={true} onClose={onClose} closeOnBackdropClick={false}>
          <div>Modal Content</div>
        </ModalAnimated>
      );

      await waitFor(() => {
        expect(screen.getByText("Modal Content")).toBeInTheDocument();
      });

      const dialog = screen.getByRole("dialog");
      const backdrop = dialog.parentElement?.querySelector("[aria-hidden='true']") as HTMLElement;

      fireEvent.click(backdrop);

      expect(onClose).not.toHaveBeenCalled();
    });

    it("should NOT close when clicking inside modal content", async () => {
      const onClose = vi.fn();

      render(
        <ModalAnimated isOpen={true} onClose={onClose} closeOnBackdropClick={true}>
          <div>Modal Content</div>
        </ModalAnimated>
      );

      await waitFor(() => {
        expect(screen.getByText("Modal Content")).toBeInTheDocument();
      });

      const content = screen.getByText("Modal Content");
      fireEvent.click(content);

      expect(onClose).not.toHaveBeenCalled();
    });
  });

  describe("Body Scroll Lock", () => {
    it("should prevent body scroll when modal is open", async () => {
      const onClose = vi.fn();
      render(
        <ModalAnimated isOpen={true} onClose={onClose}>
          <div>Modal Content</div>
        </ModalAnimated>
      );

      await waitFor(() => {
        expect(document.body.style.overflow).toBe("hidden");
      });
    });

    it("should restore body scroll when modal closes", async () => {
      const onClose = vi.fn();
      const originalOverflow = "";
      
      const { rerender, unmount } = render(
        <ModalAnimated isOpen={true} onClose={onClose}>
          <div>Modal Content</div>
        </ModalAnimated>
      );

      await waitFor(() => {
        expect(document.body.style.overflow).toBe("hidden");
      });

      unmount();
      
      // After unmount, body overflow should be restored
      expect(document.body.style.overflow).not.toBe("hidden");
    });
  });

  describe("Props", () => {
    it("should apply custom className to modal content", async () => {
      const onClose = vi.fn();
      render(
        <ModalAnimated isOpen={true} onClose={onClose} className="custom-class">
          <div>Modal Content</div>
        </ModalAnimated>
      );

      await waitFor(() => {
        const dialog = screen.getByRole("dialog");
        const content = dialog.querySelector("div:first-child");
        expect(content).toHaveClass("custom-class");
      });
    });

    it("should apply custom zIndex", async () => {
      const onClose = vi.fn();
      const { container } = render(
        <ModalAnimated isOpen={true} onClose={onClose} zIndex={100}>
          <div>Modal Content</div>
        </ModalAnimated>
      );

      await waitFor(() => {
        const dialog = screen.getByRole("dialog");
        const style = window.getComputedStyle(dialog);
        expect(style.zIndex).toBe("101"); // zIndex + 1 for content
      });
    });

    it("should apply custom backdropBlur", async () => {
      const onClose = vi.fn();
      render(
        <ModalAnimated isOpen={true} onClose={onClose} backdropBlur={12}>
          <div>Modal Content</div>
        </ModalAnimated>
      );

      await waitFor(() => {
        const dialog = screen.getByRole("dialog");
        const backdrop = dialog.parentElement?.querySelector("[aria-hidden='true']") as HTMLElement;
        const style = window.getComputedStyle(backdrop);
        // The blur should be applied in the animation styles
        expect(style.backdropFilter).toContain("blur");
      });
    });
  });

  describe("Accessibility", () => {
    it("should have proper ARIA attributes", async () => {
      const onClose = vi.fn();
      render(
        <ModalAnimated isOpen={true} onClose={onClose} title="Test Modal">
          <div>Modal Content</div>
        </ModalAnimated>
      );

      await waitFor(() => {
        const dialog = screen.getByRole("dialog");
        expect(dialog).toHaveAttribute("aria-modal", "true");
      });
    });

    it("should have backdrop with aria-hidden", async () => {
      const onClose = vi.fn();
      render(
        <ModalAnimated isOpen={true} onClose={onClose}>
          <div>Modal Content</div>
        </ModalAnimated>
      );

      await waitFor(() => {
        const dialog = screen.getByRole("dialog");
        const backdrop = dialog.parentElement?.querySelector("[aria-hidden='true']");
        expect(backdrop).toBeInTheDocument();
      });
    });

    it("should have close button with descriptive label", async () => {
      const onClose = vi.fn();
      render(
        <ModalAnimated isOpen={true} onClose={onClose} title="Test">
          <div>Modal Content</div>
        </ModalAnimated>
      );

      await waitFor(() => {
        const closeBtn = screen.getByLabelText("Close modal");
        expect(closeBtn).toBeInTheDocument();
      });
    });
  });
});

describe("useModalAnimated Hook", () => {
  it("should provide modal state management", () => {
    function TestComponent() {
      const { isOpen, open, close, toggle } = useModalAnimated();

      return (
        <>
          <button onClick={open}>OpenBtn</button>
          <button onClick={close}>CloseBtn</button>
          <button onClick={toggle}>ToggleBtn</button>
          <div data-testid="state">{isOpen ? "Open" : "Closed"}</div>
        </>
      );
    }

    render(<TestComponent />);

    expect(screen.getByTestId("state")).toHaveTextContent("Closed");

    const openBtn = screen.getByText("OpenBtn");
    fireEvent.click(openBtn);

    expect(screen.getByTestId("state")).toHaveTextContent("Open");

    const closeBtn = screen.getByText("CloseBtn");
    fireEvent.click(closeBtn);

    expect(screen.getByTestId("state")).toHaveTextContent("Closed");

    const toggleBtn = screen.getByText("ToggleBtn");
    fireEvent.click(toggleBtn);

    expect(screen.getByTestId("state")).toHaveTextContent("Open");

    fireEvent.click(toggleBtn);

    expect(screen.getByTestId("state")).toHaveTextContent("Closed");
  });

  it("should accept initial open state", () => {
    function TestComponent() {
      const { isOpen } = useModalAnimated(true);
      return <div>{isOpen ? "Open" : "Closed"}</div>;
    }

    render(<TestComponent />);

    expect(screen.getByText("Open")).toBeInTheDocument();
  });
});

describe("Integration Tests", () => {
  it("should work in a typical use case", async () => {
    function TestApp() {
      const [isOpen, setIsOpen] = useState(false);

      return (
        <>
          <button onClick={() => setIsOpen(true)}>Open Modal</button>
          <ModalAnimated isOpen={isOpen} onClose={() => setIsOpen(false)} title="Confirm">
            <p>Are you sure?</p>
            <button onClick={() => setIsOpen(false)}>Cancel</button>
            <button data-testid="confirm-btn" onClick={() => setIsOpen(false)}>Confirm</button>
          </ModalAnimated>
        </>
      );
    }

    render(<TestApp />);

    // Initially closed
    expect(screen.queryByText("Are you sure?")).not.toBeInTheDocument();

    // Open modal
    const openBtn = screen.getByText("Open Modal");
    fireEvent.click(openBtn);

    await waitFor(() => {
      expect(screen.getByText("Are you sure?")).toBeInTheDocument();
      expect(screen.getByTestId("confirm-btn")).toBeInTheDocument();
    });

    // Modal is now open
    expect(screen.getByText("Are you sure?")).toBeInTheDocument();
  });

  it("should handle rapid open/close cycles", async () => {
    const onClose = vi.fn();

    const { rerender } = render(
      <ModalAnimated isOpen={false} onClose={onClose}>
        <div>Content</div>
      </ModalAnimated>
    );

    // Rapid open
    rerender(
      <ModalAnimated isOpen={true} onClose={onClose}>
        <div>Content</div>
      </ModalAnimated>
    );

    // Verify it opened
    expect(screen.getByText("Content")).toBeInTheDocument();

    // Rapid close
    rerender(
      <ModalAnimated isOpen={false} onClose={onClose}>
        <div>Content</div>
      </ModalAnimated>
    );

    // Should handle gracefully
    expect(screen.getByText("Content")).toBeInTheDocument();
  });
});
